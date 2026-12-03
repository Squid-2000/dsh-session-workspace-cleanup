/**
 * Host half of session-workspace-cleanup.
 *
 * Reads the live `dsh-workspace-changes` records for every top-level Session and
 * exposes a small same-origin JSON endpoint used by the Client panel. The
 * endpoint never accepts a path that is not present in the Session's current
 * change records, so a compromised renderer cannot turn it into an arbitrary
 * file deletion service.
 */
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';

export const name = 'session-workspace-cleanup';
export const inject = ['sessions', 'workspaceChanges', 'webServer'];

const ROUTE = '/api/dsh-session-cleanup';
const TRUST_HEADER = 'x-dsh-session-cleanup';
const BODY_LIMIT = 64 * 1024;
const MAX_SELECTION = 500;
const DIFF_TIMEOUT_MS = 20_000;
const ACTIONS = new Set(['quarantine', 'delete']);

class ApiError extends Error {
  constructor(code, message, status = 400) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export function apply(ctx, config) {
  const quarantineDir = resolveQuarantineDir(config && config.quarantineDir);
  ctx.effect(
    () => ctx.webServer.register({
      kind: 'exact',
      path: ROUTE,
      handler: (req, res) => handleRequest(ctx, quarantineDir, req, res).catch((error) => {
        sendJson(res, 500, {
          ok: false,
          error: 'internal',
          message: error instanceof Error ? error.message : String(error),
        });
      }),
    }),
    'session-workspace-cleanup: http route',
  );
}

async function handleRequest(ctx, quarantineDir, req, res) {
  try {
    assertTrusted(req);
    if (req.method !== 'POST') {
      throw new ApiError('method-not-allowed', 'POST is required', 405);
    }
    const body = await readJsonBody(req);
    const result = await dispatch(ctx, quarantineDir, body);
    sendJson(res, 200, result);
  } catch (error) {
    if (error instanceof ApiError) {
      sendJson(res, error.status, { ok: false, error: error.code, message: error.message });
      return;
    }
    sendJson(res, 500, {
      ok: false,
      error: 'internal',
      message: error instanceof Error ? error.message : String(error),
    });
  }
}

async function dispatch(ctx, quarantineDir, body) {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError('bad-request', 'A JSON object is required');
  }
  switch (body.op) {
    case 'sessions':
      return listSessions(ctx, quarantineDir);
    case 'files':
      return listFiles(ctx, quarantineDir, body.sessionId);
    case 'diff':
      return readDiff(ctx, body);
    case 'apply':
      return applySelection(ctx, quarantineDir, body);
    default:
      throw new ApiError('unknown-op', 'Unknown operation');
  }
}

function listSessions(ctx, quarantineDir) {
  const sessions = [];
  for (const session of ctx.sessions.list()) {
    const info = inspectSession(ctx, session);
    if (info === null) continue;
    sessions.push(info.brief);
  }
  sessions.sort((a, b) => {
    const byTime = b.updatedAt.localeCompare(a.updatedAt);
    return byTime !== 0 ? byTime : a.id.localeCompare(b.id);
  });
  return {
    ok: true,
    sessions,
    quarantineDir,
    now: new Date().toISOString(),
  };
}

async function listFiles(ctx, quarantineDir, sessionId) {
  const session = requireLiveSession(ctx, sessionId);
  const info = inspectSession(ctx, session);
  if (info === null) {
    throw new ApiError('no-records', 'This Session has no workspace change records', 404);
  }
  const files = await Promise.all(info.files.map(async (file) => {
    const abs = resolveRecordPath(info.cwd, file.path);
    const refusal = validateTarget(abs, info.cwd, quarantineDir);
    let stat = null;
    try {
      stat = await fsp.lstat(abs);
    } catch {
      stat = null;
    }
    return {
      ...file,
      abs,
      exists: stat !== null,
      isFile: stat !== null && stat.isFile(),
      isSymlink: stat !== null && stat.isSymbolicLink(),
      outsideCwd: typeof info.cwd === 'string' && info.cwd.length > 0 && !isInside(info.cwd, abs),
      protectedReason: refusal ? refusal.message : null,
      size: stat !== null ? stat.size : null,
      mtime: stat !== null ? stat.mtime.toISOString() : null,
      cleanupable: refusal === null && stat !== null && (stat.isFile() || stat.isSymbolicLink()),
    };
  }));
  const brief = { ...info.brief };
  return {
    ok: true,
    session: brief,
    files,
    quarantineDir,
  };
}

async function readDiff(ctx, body) {
  const session = requireLiveSession(ctx, body.sessionId);
  if (!Number.isInteger(body.seq) || body.seq < 0) {
    throw new ApiError('bad-request', 'A valid change record seq is required');
  }
  if (!Number.isInteger(body.index) || body.index < 0) {
    throw new ApiError('bad-request', 'A valid file index is required');
  }
  const summary = ctx.workspaceChanges.summary(session.id, body.seq);
  if (!summary || !Array.isArray(summary.files) || body.index >= summary.files.length) {
    throw new ApiError('record-unavailable', 'This change record is no longer available', 404);
  }
  let diff;
  try {
    diff = await ctx.workspaceChanges.diff(
      session.id,
      body.seq,
      body.index,
      AbortSignal.timeout(DIFF_TIMEOUT_MS),
    );
  } catch (error) {
    if (error && (error.name === 'AbortError' || error.name === 'TimeoutError')) {
      throw new ApiError('diff-timeout', 'Reading the diff timed out', 504);
    }
    throw new ApiError('diff-failed', error instanceof Error ? error.message : String(error), 502);
  }
  if (!diff) {
    throw new ApiError('record-unavailable', 'This file comparison is no longer available', 404);
  }
  return { ok: true, diff };
}

async function applySelection(ctx, quarantineDir, body) {
  const action = body.action;
  if (!ACTIONS.has(action)) {
    throw new ApiError('bad-request', 'action must be quarantine or delete');
  }
  const session = requireLiveSession(ctx, body.sessionId);
  if (!Array.isArray(body.paths) || body.paths.length === 0) {
    throw new ApiError('bad-request', 'Select at least one file');
  }
  if (body.paths.length > MAX_SELECTION) {
    throw new ApiError('bad-request', 'Too many files in one action');
  }
  if (body.paths.some((item) => typeof item !== 'string' || item.length === 0)) {
    throw new ApiError('bad-request', 'paths must be non-empty strings');
  }
  const requested = [...new Set(body.paths)];
  const info = inspectSession(ctx, session);
  if (info === null) {
    throw new ApiError('no-records', 'This Session has no workspace change records', 404);
  }
  const byPath = new Map(info.files.map((file) => [file.path, file]));
  const unknown = requested.filter((item) => !byPath.has(item));
  if (unknown.length > 0) {
    throw new ApiError('unknown-path', 'A selected file is no longer in this Session\'s change records', 409);
  }

  const moved = [];
  const deleted = [];
  const failed = [];
  let batchDir = null;
  let manifestError = null;

  if (action === 'quarantine') {
    batchDir = path.join(
      quarantineDir,
      `session-${safeSegment(session.id, 80)}`,
      `batch-${timestampSlug()}`,
    );
    try {
      await fsp.mkdir(path.join(batchDir, 'files'), { recursive: true });
    } catch (error) {
      throw new ApiError('quarantine-failed', `Cannot create the quarantine folder: ${messageOf(error)}`, 500);
    }
  }

  for (const recordPath of requested) {
    const file = byPath.get(recordPath);
    const abs = resolveRecordPath(info.cwd, file.path);
    const refusal = validateTarget(abs, info.cwd, quarantineDir);
    if (refusal !== null) {
      failed.push({ path: recordPath, code: refusal.code, message: refusal.message });
      continue;
    }

    let stat;
    try {
      stat = await fsp.lstat(abs);
    } catch (error) {
      failed.push({ path: recordPath, code: 'not-found', message: messageOf(error) });
      continue;
    }
    if (stat.isDirectory()) {
      failed.push({ path: recordPath, code: 'is-directory', message: 'Refusing to remove a directory' });
      continue;
    }
    if (!stat.isFile() && !stat.isSymbolicLink()) {
      failed.push({ path: recordPath, code: 'unsupported-type', message: 'Not a regular file or symlink' });
      continue;
    }

    if (action === 'delete') {
      try {
        await fsp.unlink(abs);
        deleted.push({ path: recordPath, abs });
      } catch (error) {
        failed.push({ path: recordPath, code: 'delete-failed', message: messageOf(error) });
      }
      continue;
    }

    try {
      const relative = quarantineRelative(info.cwd, abs);
      const destination = await uniqueDestination(path.join(batchDir, 'files', relative));
      await moveFile(abs, destination, stat);
      moved.push({
        path: recordPath,
        abs,
        to: destination,
        size: stat.size,
        mtime: stat.mtime.toISOString(),
      });
    } catch (error) {
      failed.push({ path: recordPath, code: 'quarantine-failed', message: messageOf(error) });
    }
  }

  if (action === 'quarantine' && moved.length > 0) {
    try {
      const manifest = {
        version: 1,
        kind: 'quarantine',
        createdAt: new Date().toISOString(),
        sessionId: session.id,
        sessionTitle: info.brief.title,
        cwd: info.cwd,
        files: moved.map((item) => ({
          path: item.path,
          from: item.abs,
          to: item.to,
          size: item.size,
          mtime: item.mtime,
        })),
        failures: failed,
      };
      await fsp.writeFile(
        path.join(batchDir, 'manifest.json'),
        JSON.stringify(manifest, null, 2),
        'utf8',
      );
    } catch (error) {
      manifestError = messageOf(error);
    }
  }

  if (action === 'quarantine' && moved.length === 0) {
    try {
      await fsp.rmdir(path.join(batchDir, 'files'));
      await fsp.rmdir(batchDir);
      batchDir = null;
    } catch {
      // Best effort only; an empty batch folder is harmless.
    }
  }

  return {
    ok: true,
    action,
    sessionId: session.id,
    batchDir,
    moved,
    deleted,
    failed,
    manifestError,
  };
}

function inspectSession(ctx, session) {
  const header = session.header || {};
  if (header.origin === 'subagent' || (header.delegationDepth || 0) > 0) return null;

  let events;
  try {
    events = session.snapshotEvents();
  } catch {
    return null;
  }

  let title = '';
  let latestTime = 0;
  const changes = [];
  for (const event of events) {
    if (!event || typeof event.type !== 'string') continue;
    if (event.type === 'session/title') {
      const candidate = event.data && event.data.title;
      if (typeof candidate === 'string' && candidate.trim().length > 0) {
        title = candidate.trim();
      }
      continue;
    }
    if (event.type !== 'workspace/changes') continue;
    let summary;
    try {
      summary = ctx.workspaceChanges.summary(session.id, event.seq);
    } catch {
      summary = undefined;
    }
    if (!summary || !Array.isArray(summary.files)) continue;
    const time = toMillis(event.time);
    if (time > latestTime) latestTime = time;
    changes.push({ seq: event.seq, summary, time });
  }

  if (changes.length === 0) return null;
  changes.sort((a, b) => a.seq - b.seq);
  const files = aggregateChanges(changes);
  if (files.length === 0) return null;

  const last = changes[changes.length - 1].summary;
  const cwd = typeof last.cwd === 'string' && last.cwd.length > 0
    ? last.cwd
    : (typeof header.cwd === 'string' ? header.cwd : '');
  const added = files.reduce((sum, file) => sum + file.added, 0);
  const deleted = files.reduce((sum, file) => sum + file.deleted, 0);
  const brief = {
    id: session.id,
    title: title || fallbackTitle(cwd, session.id),
    cwd,
    turns: changes.length,
    fileCount: files.length,
    added,
    deleted,
    updatedAt: new Date(latestTime || Date.now()).toISOString(),
  };
  return { session, cwd, title, brief, changes, files };
}

function aggregateChanges(changes) {
  const byPath = new Map();
  for (const change of changes) {
    const list = change.summary.files;
    for (let index = 0; index < list.length; index += 1) {
      const file = list[index];
      if (!file || typeof file.path !== 'string') continue;
      const previous = byPath.get(file.path);
      byPath.set(file.path, {
        path: file.path,
        display: typeof file.display === 'string' && file.display.length > 0
          ? file.display
          : file.path,
        added: Number.isFinite(file.added) ? file.added : 0,
        deleted: Number.isFinite(file.deleted) ? file.deleted : 0,
        binary: file.binary === true,
        oversized: file.oversized === true,
        seq: change.seq,
        index,
        turn: change.summary.turn,
        turns: (previous ? previous.turns : 0) + 1,
        cwd: typeof change.summary.cwd === 'string' ? change.summary.cwd : '',
        changedAt: new Date(change.time).toISOString(),
      });
    }
  }
  return [...byPath.values()].sort((a, b) => {
    if (a.display < b.display) return -1;
    if (a.display > b.display) return 1;
    return 0;
  });
}

function requireLiveSession(ctx, sessionId) {
  if (typeof sessionId !== 'string' || sessionId.length === 0) {
    throw new ApiError('bad-request', 'A Session id is required');
  }
  let session;
  try {
    session = ctx.sessions.get(sessionId);
  } catch {
    session = undefined;
  }
  if (!session) {
    throw new ApiError('session-unavailable', 'This Session is no longer live', 404);
  }
  return session;
}

function resolveRecordPath(cwd, recordPath) {
  if (path.isAbsolute(recordPath)) return path.normalize(recordPath);
  if (typeof cwd !== 'string' || cwd.length === 0) {
    throw new ApiError('bad-record', 'The change record has no working directory', 500);
  }
  return path.resolve(cwd, recordPath);
}

function validateTarget(abs, cwd, quarantineDir) {
  if (!path.isAbsolute(abs)) {
    return { code: 'invalid-path', message: 'The resolved path is not absolute' };
  }
  if (path.dirname(abs) === abs) {
    return { code: 'invalid-path', message: 'Refusing to touch a filesystem root' };
  }
  if (isInside(quarantineDir, abs)) {
    return { code: 'protected', message: 'This file is already inside the quarantine folder' };
  }
  const root = path.parse(abs).root;
  const rootRelative = path.relative(root, abs);
  if (rootRelative.split(path.sep).some((segment) => segment.toLowerCase() === '.git')) {
    return { code: 'protected', message: 'Refusing to touch .git metadata' };
  }
  if (typeof cwd === 'string' && cwd.length > 0 && isInside(cwd, abs)) {
    const relative = path.relative(cwd, abs);
    if (relative.length === 0) {
      return { code: 'protected', message: 'Refusing to touch the working directory itself' };
    }
  }
  return null;
}

function quarantineRelative(cwd, abs) {
  if (typeof cwd === 'string' && cwd.length > 0) {
    const relative = path.relative(cwd, abs);
    if (relative.length > 0 && !relative.startsWith('..') && !path.isAbsolute(relative)) {
      return relative
        .split(path.sep)
        .filter((segment) => segment.length > 0)
        .map((segment) => safeSegment(segment, 120))
        .join(path.sep);
    }
  }
  const digest = crypto.createHash('sha1').update(abs).digest('hex').slice(0, 12);
  return path.join('_external', digest, safeSegment(path.basename(abs) || 'file', 120));
}

async function uniqueDestination(candidate) {
  let current = candidate;
  let counter = 1;
  while (await pathExists(current)) {
    const directory = path.dirname(candidate);
    const extension = path.extname(candidate);
    const base = path.basename(candidate, extension);
    current = path.join(directory, `${base}-${counter}${extension}`);
    counter += 1;
    if (counter > 999) throw new Error('Cannot find a free file name in the quarantine folder');
  }
  return current;
}

async function moveFile(from, to, stat) {
  await fsp.mkdir(path.dirname(to), { recursive: true });
  try {
    await fsp.rename(from, to);
    return;
  } catch (error) {
    if (!error || error.code !== 'EXDEV') throw error;
  }
  if (stat.isSymbolicLink()) {
    const link = await fsp.readlink(from);
    await fsp.symlink(link, to, process.platform === 'win32' ? 'file' : undefined);
    await fsp.unlink(from);
    return;
  }
  await fsp.copyFile(from, to, fs.constants.COPYFILE_EXCL);
  await fsp.unlink(from);
}

async function pathExists(target) {
  try {
    await fsp.lstat(target);
    return true;
  } catch {
    return false;
  }
}

function isInside(parent, child) {
  const relative = path.relative(parent, child);
  return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative));
}

function safeSegment(value, maxLength) {
  const cleaned = String(value)
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_')
    .replace(/[. ]+$/g, '')
    .slice(0, maxLength);
  if (cleaned.length === 0 || cleaned === '.' || cleaned === '..') return '_';
  if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(cleaned)) return `_${cleaned}`;
  return cleaned;
}

function resolveQuarantineDir(value) {
  const fallback = path.join(
    process.env.DSH_HOME || path.join(os.homedir(), '.dsh'),
    'quarantine',
    'session-workspace-cleanup',
  );
  if (typeof value !== 'string' || value.trim().length === 0) return path.resolve(fallback);
  let candidate = value.trim();
  if (candidate === '~') candidate = os.homedir();
  else if (candidate.startsWith('~/') || candidate.startsWith('~\\')) {
    candidate = path.join(os.homedir(), candidate.slice(2));
  }
  return path.resolve(candidate);
}

function fallbackTitle(cwd, sessionId) {
  const base = typeof cwd === 'string' ? path.basename(cwd) : '';
  const shortId = String(sessionId).slice(-8);
  return base.length > 0 ? `${base} · ${shortId}` : `Session ${shortId}`;
}

function toMillis(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (value instanceof Date) return value.getTime();
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return Date.now();
}

function timestampSlug() {
  return new Date().toISOString().replace(/[:.]/g, '-');
}

function messageOf(error) {
  return error instanceof Error ? error.message : String(error);
}

function assertTrusted(req) {
  if (req.headers[TRUST_HEADER] !== '1') {
    throw new ApiError('forbidden', 'Missing request header', 403);
  }
  const remote = req.socket && req.socket.remoteAddress ? req.socket.remoteAddress : '';
  if (!isLoopbackAddress(remote)) {
    throw new ApiError('forbidden', 'Only loopback clients may use this endpoint', 403);
  }
  const site = req.headers['sec-fetch-site'];
  if (typeof site === 'string' && site.length > 0 && site !== 'same-origin') {
    throw new ApiError('forbidden', 'Cross-site requests are not allowed', 403);
  }
  const host = req.headers.host;
  if (typeof host !== 'string' || host.length === 0) {
    throw new ApiError('forbidden', 'Missing Host header', 403);
  }
  const origin = req.headers.origin;
  if (typeof origin === 'string' && origin.length > 0) {
    let parsed;
    try {
      parsed = new URL(origin);
    } catch {
      throw new ApiError('forbidden', 'Invalid Origin header', 403);
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw new ApiError('forbidden', 'Invalid Origin protocol', 403);
    }
    if (!isLoopbackHost(parsed.hostname)) {
      throw new ApiError('forbidden', 'Non-loopback Origin', 403);
    }
    if (parsed.host !== host) {
      throw new ApiError('forbidden', 'Origin does not match Host', 403);
    }
  }
}

function isLoopbackAddress(value) {
  if (value === '::1' || value === 'localhost') return true;
  if (value.startsWith('127.')) return true;
  if (value.startsWith('::ffff:127.')) return true;
  return false;
}

function isLoopbackHost(value) {
  const host = value.startsWith('[') && value.endsWith(']') ? value.slice(1, -1) : value;
  return host === 'localhost' || host === '::1' || host.startsWith('127.');
}

async function readJsonBody(req) {
  const contentType = String(req.headers['content-type'] || '').toLowerCase();
  if (!contentType.includes('application/json')) {
    throw new ApiError('unsupported-media-type', 'application/json is required', 415);
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > BODY_LIMIT) {
      throw new ApiError('body-too-large', 'Request body is too large', 413);
    }
    chunks.push(chunk);
  }
  if (size === 0) throw new ApiError('bad-request', 'Request body is required');
  let parsed;
  try {
    parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new ApiError('bad-json', 'Request body is not valid JSON');
  }
  return parsed;
}

function sendJson(res, status, payload) {
  if (res.headersSent || res.writableEnded) return;
  let body;
  try {
    body = JSON.stringify(payload);
  } catch (error) {
    body = JSON.stringify({
      ok: false,
      error: 'serialization-failed',
      message: messageOf(error),
    });
    status = 500;
  }
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    'content-length': Buffer.byteLength(body),
  });
  res.end(body);
}
