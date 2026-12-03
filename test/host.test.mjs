import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';
import { apply } from '../index.js';

const root = await fs.mkdtemp(path.join(os.tmpdir(), 'dswc-'));
const cwd = path.join(root, 'workspace');
const outside = path.join(root, 'outside.txt');
const quarantineDir = path.join(root, 'quarantine');
const sessionId = 'session-test';
await fs.mkdir(path.join(cwd, 'src'), { recursive: true });
await fs.mkdir(path.join(cwd, 'dir'), { recursive: true });
await fs.mkdir(path.join(cwd, '.git'), { recursive: true });
await fs.writeFile(path.join(cwd, 'src', 'a.txt'), 'alpha\n');
await fs.writeFile(path.join(cwd, 'b.txt'), 'beta\n');
await fs.writeFile(path.join(cwd, 'dir', 'nested.txt'), 'nested\n');
await fs.writeFile(path.join(cwd, '.git', 'config'), '[core]\n');
await fs.writeFile(outside, 'outside\n');

const events = [
  { type: 'session/title', seq: 1, time: 1_700_000_000_000, data: { title: 'Fix the thing' } },
  { type: 'workspace/changes', seq: 11, time: 1_700_000_100_000, data: { turn: 1 } },
  { type: 'workspace/changes', seq: 22, time: 1_700_000_200_000, data: { turn: 2 } },
];
const summaries = {
  11: {
    turn: 1,
    cwd,
    added: 3,
    deleted: 1,
    total: 3,
    files: [
      { path: 'src/a.txt', display: 'src/a.txt', added: 2, deleted: 1 },
      { path: 'b.txt', display: 'b.txt', added: 1, deleted: 0 },
      { path: 'gone.txt', display: 'gone.txt', added: 1, deleted: 0 },
    ],
  },
  22: {
    turn: 2,
    cwd,
    added: 12,
    deleted: 0,
    total: 5,
    files: [
      { path: 'src/a.txt', display: 'src/a.txt', added: 3, deleted: 0 },
      { path: outside, display: 'outside.txt', added: 5, deleted: 0 },
      { path: 'dir/nested.txt', display: 'dir/nested.txt', added: 2, deleted: 0 },
      { path: '.git/config', display: '.git/config', added: 1, deleted: 0 },
      { path: 'dir', display: 'dir/', added: 1, deleted: 0 },
    ],
  },
};

const session = {
  id: sessionId,
  header: { cwd, origin: 'root', delegationDepth: 0 },
  seq: 23,
  snapshotEvents() {
    return events;
  },
};

const ctx = {
  effect(fn) {
    const disposer = fn();
    return () => {
      if (typeof disposer === 'function') disposer();
    };
  },
  sessions: {
    list() {
      return [session];
    },
    get(id) {
      return id === sessionId ? session : undefined;
    },
  },
  workspaceChanges: {
    summary(id, seq) {
      return id === sessionId ? summaries[seq] : undefined;
    },
    async diff(id, seq, index) {
      if (id !== sessionId) return undefined;
      const summary = summaries[seq];
      const file = summary && summary.files[index];
      if (!file) return undefined;
      if (file.path === 'b.txt') return { kind: 'binary', path: file.path, display: file.display };
      return {
        kind: 'text',
        path: file.path,
        display: file.display,
        before: file.path !== 'gone.txt',
        after: true,
        coarse: false,
        hunks: [{ oldStart: 1, oldLines: 1, newStart: 1, newLines: 2, lines: ['-old', '+new', ' context'] }],
      };
    },
  },
  webServer: {
    register(route) {
      assert.equal(route.path, '/api/dsh-session-cleanup');
      registered = route.handler;
      return () => {};
    },
  },
};

let registered;
apply(ctx, { quarantineDir });
assert.equal(typeof registered, 'function');

function makeRequest(body, options = {}) {
  const chunks = body === undefined ? [] : [Buffer.from(JSON.stringify(body))];
  const req = Readable.from(chunks);
  req.method = options.method || 'POST';
  req.headers = Object.assign({
    host: '127.0.0.1:4519',
    'content-type': 'application/json',
    'x-dsh-session-cleanup': '1',
  }, options.headers || {});
  req.socket = { remoteAddress: options.remoteAddress || '127.0.0.1' };
  return req;
}

function makeResponse() {
  let resolve;
  const done = new Promise((settle) => {
    resolve = settle;
  });
  const res = {
    headersSent: false,
    writableEnded: false,
    writeHead(status, headers) {
      this.statusCode = status;
      this.headers = headers;
      this.headersSent = true;
    },
    end(chunk) {
      this.writableEnded = true;
      this.raw = chunk ? chunk.toString() : '';
      try {
        this.body = this.raw ? JSON.parse(this.raw) : null;
      } catch {
        this.body = null;
      }
      resolve(this);
    },
  };
  return { res, done };
}

async function call(body, options) {
  const req = makeRequest(body, options);
  const { res, done } = makeResponse();
  await registered(req, res);
  return done;
}

const list = await call({ op: 'sessions' });
assert.equal(list.statusCode, 200);
assert.equal(list.body.ok, true);
assert.equal(list.body.sessions.length, 1);
assert.equal(list.body.sessions[0].title, 'Fix the thing');
assert.equal(list.body.sessions[0].fileCount, 7);
assert.equal(list.body.sessions[0].turns, 2);
assert.equal(list.body.quarantineDir, quarantineDir);

const files = await call({ op: 'files', sessionId });
assert.equal(files.statusCode, 200);
const byPath = new Map(files.body.files.map((file) => [file.path, file]));
assert.equal(byPath.get('src/a.txt').seq, 22);
assert.equal(byPath.get('src/a.txt').turns, 2);
assert.equal(byPath.get('src/a.txt').exists, true);
assert.equal(byPath.get('gone.txt').exists, false);
assert.equal(byPath.get('gone.txt').cleanupable, false);
assert.equal(byPath.get('dir').cleanupable, false);
assert.equal(byPath.get('.git/config').cleanupable, false);
assert.match(byPath.get('.git/config').protectedReason, /\.git/);
assert.equal(byPath.get(outside).outsideCwd, true);
assert.equal(byPath.get('b.txt').cleanupable, true);

const diff = await call({ op: 'diff', sessionId, seq: 22, index: 0 });
assert.equal(diff.statusCode, 200);
assert.equal(diff.body.diff.kind, 'text');
assert.equal(diff.body.diff.hunks[0].lines[1], '+new');

const unknown = await call({ op: 'apply', sessionId, action: 'delete', paths: ['not-recorded.txt'] });
assert.equal(unknown.statusCode, 409);
assert.equal(unknown.body.error, 'unknown-path');

const protectedPath = await call({ op: 'apply', sessionId, action: 'delete', paths: ['.git/config'] });
assert.equal(protectedPath.statusCode, 200);
assert.equal(protectedPath.body.deleted.length, 0);
assert.equal(protectedPath.body.failed[0].code, 'protected');
assert.equal(await fs.readFile(path.join(cwd, '.git', 'config'), 'utf8'), '[core]\n');

const directory = await call({ op: 'apply', sessionId, action: 'quarantine', paths: ['dir'] });
assert.equal(directory.statusCode, 200);
assert.equal(directory.body.failed[0].code, 'is-directory');

const quarantine = await call({ op: 'apply', sessionId, action: 'quarantine', paths: ['src/a.txt'] });
assert.equal(quarantine.statusCode, 200);
assert.equal(quarantine.body.moved.length, 1);
assert.equal(quarantine.body.moved[0].path, 'src/a.txt');
assert.equal(quarantine.body.failed.length, 0);
await assert.rejects(fs.access(path.join(cwd, 'src', 'a.txt')));
const movedPath = quarantine.body.moved[0].to;
assert.equal(await fs.readFile(movedPath, 'utf8'), 'alpha\n');
const manifest = JSON.parse(await fs.readFile(path.join(quarantine.body.batchDir, 'manifest.json'), 'utf8'));
assert.equal(manifest.sessionId, sessionId);
assert.equal(manifest.files.length, 1);
assert.equal(manifest.files[0].from, path.join(cwd, 'src', 'a.txt'));

const deleted = await call({ op: 'apply', sessionId, action: 'delete', paths: ['b.txt'] });
assert.equal(deleted.statusCode, 200);
assert.equal(deleted.body.deleted.length, 1);
await assert.rejects(fs.access(path.join(cwd, 'b.txt')));

const forged = await call({ op: 'sessions' }, { headers: { 'x-dsh-session-cleanup': '' } });
assert.equal(forged.statusCode, 403);

const remote = await call({ op: 'sessions' }, { remoteAddress: '10.0.0.8' });
assert.equal(remote.statusCode, 403);

const get = await call(undefined, { method: 'GET' });
assert.equal(get.statusCode, 405);

const wrongOrigin = await call({ op: 'sessions' }, { headers: { origin: 'http://evil.example:4519' } });
assert.equal(wrongOrigin.statusCode, 403);

const sameOrigin = await call({ op: 'sessions' }, { headers: { origin: 'http://127.0.0.1:4519', 'sec-fetch-site': 'same-origin' } });
assert.equal(sameOrigin.statusCode, 200);

console.log('host tests passed');
await fs.rm(root, { recursive: true, force: true });
