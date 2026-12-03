window.__ModuleLoader__.load({
  id: 'session-workspace-cleanup',
  factory: function (require) {
    const React = require('react');
    const h = React.createElement;
    const NS = 'session-workspace-cleanup';
    const PANEL_ID = 'session-workspace-cleanup';
    const ROUTE = '/api/dsh-session-cleanup';

    const zh = {
      nav: '会话文件清理',
      eyebrow: '工作区清理',
      title: '会话文件清理',
      subtitle: '按会话查看新增或修改的文件，预览差异后删除或移入隔离区。',
      refresh: '刷新记录',
      liveNote: '记录来自 dsh-workspace-changes，仅在 DSH 进程存活期间可用。',
      sessions: '会话',
      sessionsEmpty: '没有可清理的会话',
      sessionsEmptyHint: '当前 DSH 进程里还没有记录到顶层会话的文件变更。',
      noSessionsTitle: '暂无可清理记录',
      noSessionsBody: '在任意会话中让 Agent 写入文件后，这里会按会话列出变更。记录只在 DSH 运行期间保留。',
      selectSession: '选择左侧会话查看文件',
      changedTurns: '个变更回合',
      files: '个文件',
      selectAll: '全选',
      clearSelection: '清空',
      selected: '已选',
      preview: '预览',
      file: '文件',
      changes: '增删行',
      status: '状态',
      size: '大小',
      actions: '操作',
      exists: '存在',
      missing: '已不存在',
      symlink: '符号链接',
      binary: '二进制',
      oversized: '超大文件',
      unavailable: '不可清理',
      quarantine: '移入隔离区',
      delete: '永久删除',
      quarantineTitle: '移入隔离区',
      deleteTitle: '永久删除',
      quarantineBody: '以下文件将被移动到隔离区，原位置会立即消失。系统会写入 manifest.json 记录原路径，便于手动恢复。',
      deleteBody: '以下文件将从磁盘永久删除，无法撤销。dsh-workspace-changes 内存中的变更记录仍会保留到 DSH 退出。',
      confirmDeleteCheck: '我了解这些文件无法恢复',
      cancel: '取消',
      confirm: '确认',
      quarantineDone: '已移入隔离区',
      deleteDone: '已从磁盘删除',
      partial: '部分文件未处理',
      failed: '失败',
      previewTitle: '文件差异',
      loading: '读取中…',
      previewUnavailable: '当前记录无法预览',
      binaryDiff: '二进制文件，不展示逐行差异。',
      oversizedDiff: '文件过大，未生成逐行差异。',
      noHunks: '没有可显示的差异行。',
      diffTruncated: '差异过长，仅显示前 6000 行。',
      close: '关闭',
      requestFailed: '请求失败',
      routeMissing: '无法连接清理服务，请确认 Host 插件已加载。',
      quarantineDir: '隔离区',
      lastAction: '上次操作',
      moved: '已移动',
      deleted: '已删除',
      scanHint: '只统计顶层会话；子 Agent 会话的写入归属父会话或忽略。',
      noneSelected: '尚未选择文件',
      selectedSummary: '已选 {n} 个文件',
      allSelected: '已全选',
    };

    const en = {
      nav: 'Session cleanup',
      eyebrow: '工作区清理',
      title: 'Session workspace cleanup',
      subtitle: 'Review files added or changed by each session, inspect the diff, then delete or quarantine.',
      refresh: 'Refresh',
      liveNote: 'Records come from dsh-workspace-changes and live only as long as this DSH process.',
      sessions: 'Sessions',
      sessionsEmpty: 'No sessions to clean',
      sessionsEmptyHint: 'No top-level session file changes have been recorded in this DSH process yet.',
      noSessionsTitle: 'Nothing recorded yet',
      noSessionsBody: 'Ask an agent to write a file in any session and its changes will appear here, grouped by session. Records live only while DSH is running.',
      selectSession: 'Pick a session on the left',
      changedTurns: 'change turns',
      files: 'files',
      selectAll: 'Select all',
      clearSelection: 'Clear',
      selected: 'selected',
      preview: 'Preview',
      file: 'File',
      changes: 'Lines',
      status: 'Status',
      size: 'Size',
      actions: 'Actions',
      exists: 'On disk',
      missing: 'Missing',
      symlink: 'Symlink',
      binary: 'Binary',
      oversized: 'Oversized',
      unavailable: 'Not removable',
      quarantine: 'Quarantine',
      delete: 'Delete permanently',
      quarantineTitle: 'Move to quarantine',
      deleteTitle: 'Delete permanently',
      quarantineBody: 'These files will be moved to the quarantine folder and disappear from their original location. A manifest.json preserves the original paths for manual restore.',
      deleteBody: 'These files will be permanently removed from disk. The in-memory change records remain until DSH exits.',
      confirmDeleteCheck: 'I understand these files cannot be recovered',
      cancel: 'Cancel',
      confirm: 'Confirm',
      quarantineDone: 'Moved to quarantine',
      deleteDone: 'Deleted from disk',
      partial: 'Some files were not processed',
      failed: 'Failed',
      previewTitle: 'File diff',
      loading: 'Loading…',
      previewUnavailable: 'This record cannot be previewed',
      binaryDiff: 'Binary file; line diff is not shown.',
      oversizedDiff: 'File is too large for a line diff.',
      noHunks: 'No diff lines to show.',
      diffTruncated: 'Diff is long; showing the first 6000 lines.',
      close: 'Close',
      requestFailed: 'Request failed',
      routeMissing: 'Cannot reach the cleanup service. Check that the Host plugin is loaded.',
      quarantineDir: 'Quarantine',
      lastAction: 'Last action',
      moved: 'Moved',
      deleted: 'Deleted',
      scanHint: 'Top-level sessions only; subagent sessions are excluded.',
      noneSelected: 'No files selected',
      selectedSummary: '{n} files selected',
      allSelected: 'All selected',
    };

    function interpolate(template, vars) {
      return String(template).replace(/\{(\w+)\}/g, (match, key) =>
        Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : match,
      );
    }

    async function callApi(body, signal) {
      const response = await fetch(ROUTE, {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        headers: {
          'content-type': 'application/json',
          'x-dsh-session-cleanup': '1',
        },
        body: JSON.stringify(body),
        signal,
      });
      let payload = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }
      if (!response.ok || !payload || payload.ok === false) {
        const message = payload && payload.message
          ? payload.message
          : response.status === 404
            ? 'Host route not found (404)'
            : 'HTTP ' + response.status;
        const error = new Error(message);
        error.status = response.status;
        error.code = payload && payload.error ? payload.error : '';
        throw error;
      }
      return payload;
    }

    const ERROR_TEXT = {
      'session-unavailable': '这个会话已经结束，记录不再可用。',
      'no-records': '这个会话暂时没有可清理的变更记录。',
      'record-unavailable': '这条变更记录已经不可用，请刷新后重试。',
      'diff-timeout': '读取差异超时，文件可能过大或磁盘响应较慢。',
      'unknown-path': '所选文件已不在当前记录中，请刷新后重新选择。',
      'protected': '这个路径受保护，不能清理。',
      'bad-request': '请求参数不完整。',
      'forbidden': '本地请求校验失败。',
      'body-too-large': '一次选择的文件太多。',
    };

    function errorText(cause) {
      if (!cause) return '未知错误';
      if (cause.code && ERROR_TEXT[cause.code]) return ERROR_TEXT[cause.code];
      return cause.message || String(cause);
    }

    function formatBytes(value) {
      if (!Number.isFinite(value) || value < 0) return '—';
      if (value < 1024) return value + ' B';
      const units = ['KB', 'MB', 'GB'];
      let size = value / 1024;
      let unit = 0;
      while (size >= 1024 && unit < units.length - 1) {
        size /= 1024;
        unit += 1;
      }
      return (size >= 10 ? size.toFixed(0) : size.toFixed(1)) + ' ' + units[unit];
    }

    function formatTime(value) {
      if (!value) return '';
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return '';
      return date.toLocaleString('zh-CN', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    }

    function basename(value) {
      if (!value) return '';
      const normalized = String(value).replace(/[\\/]+$/, '');
      const index = Math.max(normalized.lastIndexOf('/'), normalized.lastIndexOf('\\'));
      return index >= 0 ? normalized.slice(index + 1) || normalized : normalized;
    }

    function statusOf(file) {
      if (!file.exists) return { key: 'missing', tone: 'muted' };
      if (file.cleanupable !== true) return { key: 'unavailable', tone: 'warn' };
      if (file.isSymlink) return { key: 'symlink', tone: 'warn' };
      if (file.binary) return { key: 'binary', tone: 'muted' };
      if (file.oversized) return { key: 'oversized', tone: 'warn' };
      return { key: 'exists', tone: 'ok' };
    }

    function Icon(props) {
      const size = props.size || 16;
      const common = {
        width: size,
        height: size,
        viewBox: '0 0 16 16',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.4,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
        focusable: false,
      };
      switch (props.name) {
        case 'tray':
          return h('svg', common,
            h('path', { d: 'M2.5 9.5h3l1 1.5h3l1-1.5h3' }),
            h('path', { d: 'M3.2 4.2h9.6l1.2 5.3v2.1a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V9.5l1.2-5.3Z' }),
          );
        case 'refresh':
          return h('svg', common,
            h('path', { d: 'M13.4 6.6A5.5 5.5 0 1 0 13 10' }),
            h('path', { d: 'M13.6 3.3v3.5h-3.5' }),
          );
        case 'trash':
          return h('svg', common,
            h('path', { d: 'M2.8 4.3h10.4' }),
            h('path', { d: 'M6.2 4.3V2.9h3.6v1.4' }),
            h('path', { d: 'M4.2 4.3l.6 8.2a1 1 0 0 0 1 .9h4.4a1 1 0 0 0 1-.9l.6-8.2' }),
            h('path', { d: 'M6.5 7v3.7M9.5 7v3.7' }),
          );
        case 'archive':
          return h('svg', common,
            h('path', { d: 'M2.4 5.2h11.2v8.1a1 1 0 0 1-1 1H3.4a1 1 0 0 1-1-1V5.2Z' }),
            h('path', { d: 'M2.1 2.4h11.8v2.8H2.1z' }),
            h('path', { d: 'M6.4 8.3h3.2' }),
          );
        case 'chevron':
          return h('svg', common, h('path', { d: 'M6 3.5 10.5 8 6 12.5' }));
        case 'close':
          return h('svg', common, h('path', { d: 'M3.5 3.5l9 9M12.5 3.5l-9 9' }));
        case 'diff':
          return h('svg', common,
            h('path', { d: 'M4.2 2.4h7.6v11.2H4.2z' }),
            h('path', { d: 'M6.2 5.6h3.6M6.2 8h3.6M6.2 10.4h2.2' }),
          );
        case 'search':
          return h('svg', common,
            h('circle', { cx: 7, cy: 7, r: 3.8 }),
            h('path', { d: 'M10 10l2.7 2.7' }),
          );
        default:
          return null;
      }
    }

    function Spinner(props) {
      return h('span', { className: 'dswc-spinner', 'aria-label': props.label || 'loading' });
    }

    const styleText = `
.dswc-root {
  --dswc-bg: var(--dsw-alias-bg-layer-1, #ffffff);
  --dswc-bg-2: var(--dsw-alias-bg-layer-2, #f6f7f9);
  --dswc-bg-3: var(--dsw-alias-bg-layer-3, #eef0f3);
  --dswc-text: var(--dsw-alias-label-primary, #1b1d21);
  --dswc-muted: var(--dsw-alias-label-secondary, #5f636b);
  --dswc-faint: var(--dsw-alias-label-secondary, #5f636b);
  --dswc-border: var(--dsw-alias-border-l2, #e2e4e8);
  --dswc-border-strong: var(--dsw-alias-border-l3, #cfd3d9);
  --dswc-business: var(--dsw-alias-state-business-primary, #4c6fff);
  --dswc-primary-fill: var(--dsw-alias-button-primary-fill, var(--dswc-business));
  --dswc-primary-fill-hover: var(--dsw-alias-button-primary-fill-hover, var(--dswc-primary-fill));
  --dswc-on-accent: var(--dsw-alias-label-primary-foreground, #fff);
  --dswc-danger: var(--dsw-alias-state-error-primary, #d93025);
  --dswc-danger-fill: var(--dsw-alias-button-danger-fill, var(--dswc-danger));
  --dswc-danger-text: color-mix(in srgb, var(--dswc-danger) 66%, var(--dswc-text));
  --dswc-ok: var(--dsw-alias-state-success-primary, #1a7f4b);
  --dswc-ok-text: color-mix(in srgb, var(--dswc-ok) 58%, var(--dswc-text));
  --dswc-warn: var(--dsw-alias-state-warn-primary, #b26a00);
  --dswc-warn-text: color-mix(in srgb, var(--dswc-warn) 62%, var(--dswc-text));
  --dswc-hover: var(--dsw-alias-interactive-bg-hover, rgba(38,49,72,.06));
  --dswc-radius: var(--dsw-radius-md, 8px);
  --dswc-radius-lg: var(--dsw-radius-lg, 12px);
  height: 100%;
  min-height: 0;
  overflow: auto;
  background: var(--dswc-bg-2);
  color: var(--dswc-text);
  font-family: inherit;
  font-size: 13px;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}
.dswc-page { max-width: 1180px; margin: 0 auto; padding: 28px 28px 56px; }
.dswc-eyebrow { color: var(--dswc-business); font-size: 11px; font-weight: 650; letter-spacing: .12em; text-transform: uppercase; }
.dswc-title { margin: 6px 0 4px; font-size: 22px; line-height: 1.3; font-weight: 680; letter-spacing: -.01em; }
.dswc-subtitle { margin: 0; color: var(--dswc-muted); max-width: 720px; }
.dswc-head { display: flex; align-items: flex-start; gap: 16px; justify-content: space-between; }
.dswc-head-actions { display: flex; align-items: center; gap: 8px; flex: none; padding-top: 18px; }
.dswc-live { display: flex; align-items: center; gap: 7px; margin-top: 12px; color: var(--dswc-faint); font-size: 12px; }
.dswc-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--dswc-ok); box-shadow: 0 0 0 3px rgba(26,127,75,.12); }
.dswc-stats { display: flex; gap: 10px; flex-wrap: wrap; margin: 18px 0 16px; }
.dswc-stat { flex: 1 1 120px; min-width: 110px; padding: 11px 13px; border: 1px solid var(--dswc-border); border-radius: var(--dswc-radius); background: var(--dswc-bg); }
.dswc-stat-label { color: var(--dswc-faint); font-size: 11px; text-transform: uppercase; letter-spacing: .06em; }
.dswc-stat-value { margin-top: 2px; font-size: 19px; font-weight: 650; font-variant-numeric: tabular-nums; }
.dswc-stat-value small { color: var(--dswc-faint); font-size: 12px; font-weight: 400; }
.dswc-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 30px; padding: 0 11px; border: 1px solid var(--dswc-border-strong); border-radius: 7px; background: var(--dswc-bg); color: var(--dswc-text); font: inherit; cursor: pointer; white-space: nowrap; transition: background .12s ease, border-color .12s ease, color .12s ease; }
.dswc-btn:hover:not(:disabled) { background: var(--dswc-hover); }
.dswc-btn:focus-visible { outline: 2px solid var(--dswc-business); outline-offset: 2px; }
.dswc-btn:disabled { opacity: .45; cursor: not-allowed; }
.dswc-btn-primary { background: var(--dswc-primary-fill); border-color: var(--dswc-primary-fill); color: var(--dswc-on-accent); }
.dswc-btn-primary:hover:not(:disabled) { background: var(--dswc-primary-fill-hover); border-color: var(--dswc-primary-fill-hover); }
.dswc-btn-danger { border-color: var(--dswc-danger); color: var(--dswc-danger); background: transparent; }
.dswc-btn-danger:hover:not(:disabled) { background: var(--dswc-danger); color: var(--dswc-on-accent); }
.dswc-btn-ghost { border-color: transparent; background: transparent; color: var(--dswc-muted); }
.dswc-btn-ghost:hover:not(:disabled) { background: var(--dswc-hover); color: var(--dswc-text); }
.dswc-btn-solid-danger { background: var(--dswc-danger-fill); border-color: var(--dswc-danger-fill); color: var(--dswc-on-accent); }
.dswc-btn-solid-danger:hover:not(:disabled) { filter: brightness(1.05); background: var(--dswc-danger-fill); }
.dswc-layout { display: flex; gap: 14px; align-items: stretch; min-height: 430px; }
.dswc-sessions { width: 268px; flex: none; display: flex; flex-direction: column; border: 1px solid var(--dswc-border); border-radius: var(--dswc-radius-lg); background: var(--dswc-bg); overflow: hidden; }
.dswc-pane-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 11px 13px; border-bottom: 1px solid var(--dswc-border); }
.dswc-pane-title { font-size: 12px; font-weight: 650; letter-spacing: .02em; }
.dswc-pane-count { color: var(--dswc-faint); font-size: 11px; font-variant-numeric: tabular-nums; }
.dswc-session-list { overflow: auto; padding: 5px; flex: 1; }
.dswc-session { width: 100%; display: block; text-align: left; padding: 9px 10px; border: 1px solid transparent; border-radius: 8px; background: transparent; color: var(--dswc-text); font: inherit; cursor: pointer; }
.dswc-session:hover { background: var(--dswc-hover); }
.dswc-session[data-active="true"] { background: var(--dswc-bg-3); border-color: var(--dswc-border); }
.dswc-session:focus-visible { outline: 2px solid var(--dswc-business); outline-offset: -2px; }
.dswc-session-title { display: block; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dswc-session-meta { display: flex; align-items: center; justify-content: space-between; gap: 6px; margin-top: 4px; color: var(--dswc-faint); font-size: 11px; }
.dswc-session-cwd { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dswc-chips { display: flex; gap: 4px; flex-wrap: wrap; margin-top: 6px; }
.dswc-chip { display: inline-flex; align-items: center; gap: 3px; padding: 1px 6px; border-radius: 999px; background: var(--dswc-bg-2); color: var(--dswc-muted); font-size: 10.5px; font-variant-numeric: tabular-nums; white-space: nowrap; }
.dswc-chip-add { color: var(--dswc-ok-text); background: rgba(26,127,75,.10); }
.dswc-chip-del { color: var(--dswc-danger-text); background: rgba(217,48,37,.09); }
.dswc-detail { flex: 1; min-width: 0; display: flex; flex-direction: column; border: 1px solid var(--dswc-border); border-radius: var(--dswc-radius-lg); background: var(--dswc-bg); overflow: hidden; }
.dswc-detail-head { padding: 13px 14px 11px; border-bottom: 1px solid var(--dswc-border); }
.dswc-detail-title { margin: 0; font-size: 15px; font-weight: 650; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dswc-detail-cwd { margin-top: 3px; color: var(--dswc-faint); font-size: 11.5px; font-family: ui-monospace, SFMono-Regular, Consolas, monospace; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dswc-detail-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-top: 7px; color: var(--dswc-muted); font-size: 11.5px; }
.dswc-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 9px 12px; border-bottom: 1px solid var(--dswc-border); background: var(--dswc-bg-2); }
.dswc-toolbar-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
.dswc-toolbar-right { display: flex; align-items: center; gap: 7px; flex: none; }
.dswc-check { display: inline-flex; align-items: center; gap: 6px; color: var(--dswc-muted); cursor: pointer; user-select: none; font-size: 12px; }
.dswc-check input { accent-color: var(--dswc-business); width: 14px; height: 14px; margin: 0; cursor: pointer; }
.dswc-check input:disabled { cursor: not-allowed; }
.dswc-select-count { color: var(--dswc-muted); font-size: 12px; white-space: nowrap; }
.dswc-table-wrap { flex: 1; overflow: auto; min-height: 0; }
.dswc-table { width: 100%; border-collapse: collapse; table-layout: fixed; }
.dswc-table th { position: sticky; top: 0; z-index: 1; padding: 8px 10px; background: var(--dswc-bg); border-bottom: 1px solid var(--dswc-border); color: var(--dswc-faint); font-size: 10.5px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; text-align: left; }
.dswc-table td { padding: 7px 10px; border-bottom: 1px solid var(--dswc-border); vertical-align: middle; }
.dswc-table tr:last-child td { border-bottom: 0; }
.dswc-row { cursor: pointer; }
.dswc-row:hover td { background: var(--dswc-hover); }
.dswc-row[data-selected="true"] td { background: rgba(76,111,255,.055); }
.dswc-file-cell { min-width: 0; }
.dswc-file-path { font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 11.8px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dswc-file-badges { display: flex; gap: 4px; margin-top: 3px; flex-wrap: wrap; }
.dswc-badge { padding: 0 5px; border-radius: 4px; background: var(--dswc-bg-3); color: var(--dswc-muted); font-size: 10px; }
.dswc-lines { white-space: nowrap; font-variant-numeric: tabular-nums; font-size: 11.5px; }
.dswc-add { color: var(--dswc-ok-text); }
.dswc-del { color: var(--dswc-danger-text); }
.dswc-status { display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; font-size: 11.5px; }
.dswc-status[data-tone="ok"] { color: var(--dswc-ok-text); }
.dswc-status[data-tone="warn"] { color: var(--dswc-warn-text); }
.dswc-status[data-tone="muted"] { color: var(--dswc-faint); }
.dswc-status-dot { width: 5px; height: 5px; border-radius: 50%; background: currentColor; }
.dswc-size { color: var(--dswc-muted); font-size: 11.5px; font-variant-numeric: tabular-nums; white-space: nowrap; }
.dswc-link { border: 0; background: none; padding: 0; color: var(--dswc-business); font: inherit; font-size: 11.5px; cursor: pointer; }
.dswc-link:hover { text-decoration: underline; }
.dswc-link:focus-visible { outline: 2px solid var(--dswc-business); outline-offset: 2px; border-radius: 3px; }
.dswc-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 44px 24px; min-height: 260px; color: var(--dswc-muted); }
.dswc-empty-icon { width: 42px; height: 42px; color: var(--dswc-faint); }
.dswc-empty-title { margin: 12px 0 4px; color: var(--dswc-text); font-size: 14px; font-weight: 600; }
.dswc-empty-body { max-width: 430px; color: var(--dswc-faint); font-size: 12px; }
.dswc-loading { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 40px; color: var(--dswc-muted); }
.dswc-spinner { width: 13px; height: 13px; border: 1.5px solid var(--dswc-border-strong); border-top-color: var(--dswc-business); border-radius: 50%; animation: dswc-spin .7s linear infinite; display: inline-block; }
@keyframes dswc-spin { to { transform: rotate(360deg); } }
.dswc-footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-top: 12px; color: var(--dswc-faint); font-size: 11.5px; }
.dswc-footer code { color: var(--dswc-muted); font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 11px; }
.dswc-toast { position: sticky; bottom: 14px; z-index: 20; margin: 12px auto 0; max-width: 720px; padding: 10px 13px; border: 1px solid var(--dswc-border); border-radius: 8px; background: var(--dswc-bg); box-shadow: 0 6px 24px rgba(0,0,0,.16); color: var(--dswc-text); font-size: 12px; display: flex; gap: 8px; align-items: flex-start; }
.dswc-toast[data-kind="error"] { border-color: var(--dswc-danger); }
.dswc-toast[data-kind="success"] { border-color: var(--dswc-ok); }
.dswc-toast-dot { flex: none; width: 7px; height: 7px; margin-top: 5px; border-radius: 50%; background: var(--dswc-business); }
.dswc-toast[data-kind="error"] .dswc-toast-dot { background: var(--dswc-danger); }
.dswc-toast[data-kind="success"] .dswc-toast-dot { background: var(--dswc-ok); }
.dswc-result { margin-top: 10px; padding: 9px 12px; border: 1px solid var(--dswc-border); border-left: 3px solid var(--dswc-ok); border-radius: 7px; background: var(--dswc-bg); color: var(--dswc-text); font-size: 12px; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.dswc-result[data-kind="warn"] { border-left-color: var(--dswc-warn); }
.dswc-result-path { min-width: 0; max-width: 460px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dswc-muted); font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 11px; }
.dswc-result .dswc-link { margin-left: auto; }
.dswc-overlay { position: fixed; inset: 0; z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 24px; background: rgba(15,18,24,.48); backdrop-filter: blur(2px); }
.dswc-modal { width: 100%; max-width: 460px; max-height: 86vh; display: flex; flex-direction: column; border: 1px solid var(--dswc-border); border-radius: var(--dswc-radius-lg); background: var(--dswc-bg); box-shadow: 0 18px 60px rgba(0,0,0,.28); overflow: hidden; }
.dswc-modal-wide { max-width: 920px; height: 78vh; }
.dswc-modal-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding: 14px 16px; border-bottom: 1px solid var(--dswc-border); }
.dswc-modal-title { margin: 0; font-size: 15px; font-weight: 650; }
.dswc-modal-sub { margin-top: 3px; color: var(--dswc-faint); font-size: 11.5px; font-family: ui-monospace, SFMono-Regular, Consolas, monospace; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dswc-icon-btn { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; border: 1px solid transparent; border-radius: 6px; background: transparent; color: var(--dswc-muted); cursor: pointer; flex: none; }
.dswc-icon-btn:hover { background: var(--dswc-hover); color: var(--dswc-text); }
.dswc-icon-btn:focus-visible { outline: 2px solid var(--dswc-business); outline-offset: 1px; }
.dswc-modal-body { padding: 15px 16px; overflow: auto; color: var(--dswc-muted); font-size: 12.5px; }
.dswc-modal-body p { margin: 0 0 10px; }
.dswc-file-list { margin: 0; padding: 0; list-style: none; border: 1px solid var(--dswc-border); border-radius: 7px; max-height: 230px; overflow: auto; }
.dswc-file-list li { display: flex; align-items: center; gap: 8px; padding: 7px 9px; border-bottom: 1px solid var(--dswc-border); background: var(--dswc-bg-2); font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 11.5px; color: var(--dswc-text); }
.dswc-file-list li:last-child { border-bottom: 0; }
.dswc-file-list-more { color: var(--dswc-faint); font-family: inherit; font-size: 11.5px; }
.dswc-ack { display: flex; align-items: flex-start; gap: 8px; margin-top: 13px; padding: 9px 10px; border: 1px solid var(--dswc-border); border-radius: 7px; color: var(--dswc-text); font-size: 12px; cursor: pointer; }
.dswc-ack input { margin-top: 2px; accent-color: var(--dswc-danger); }
.dswc-modal-foot { display: flex; align-items: center; justify-content: flex-end; gap: 8px; padding: 12px 16px; border-top: 1px solid var(--dswc-border); background: var(--dswc-bg-2); }
.dswc-target { margin-top: 10px; padding: 8px 9px; border: 1px dashed var(--dswc-border-strong); border-radius: 7px; color: var(--dswc-faint); font-size: 11px; word-break: break-all; }
.dswc-diff { margin: 0; padding: 8px 0; overflow: auto; flex: 1; min-height: 0; background: var(--dswc-bg-2); font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 11.5px; line-height: 1.55; color: var(--dswc-text); }
.dswc-diff-line { display: flex; min-width: max-content; padding: 0 12px; white-space: pre; }
.dswc-diff-line[data-kind="add"] { background: rgba(26,127,75,.10); color: var(--dswc-ok-text); }
.dswc-diff-line[data-kind="del"] { background: rgba(217,48,37,.09); color: var(--dswc-danger); }
.dswc-diff-line[data-kind="hunk"] { margin: 5px 0; padding-top: 4px; padding-bottom: 4px; border-top: 1px solid var(--dswc-border); border-bottom: 1px solid var(--dswc-border); color: var(--dswc-faint); background: var(--dswc-bg); }
.dswc-diff-line[data-kind="meta"] { color: var(--dswc-faint); }
.dswc-diff-note { padding: 8px 12px; color: var(--dswc-faint); font-size: 11.5px; border-bottom: 1px solid var(--dswc-border); }
.dswc-diff-empty { padding: 40px; text-align: center; color: var(--dswc-faint); }
.dswc-preview-loading { display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 200px; color: var(--dswc-muted); }
@media (max-width: 860px) {
  .dswc-page { padding: 20px 16px 40px; }
  .dswc-layout { flex-direction: column; }
  .dswc-sessions { width: auto; max-height: 230px; }
  .dswc-detail { min-height: 400px; }
  .dswc-head { flex-direction: column; }
  .dswc-head-actions { padding-top: 0; }
}
`;

    function Panel(props) {
      const [sessions, setSessions] = React.useState([]);
      const [quarantineDir, setQuarantineDir] = React.useState('');
      const [selectedSessionId, setSelectedSessionId] = React.useState(null);
      const [detail, setDetail] = React.useState(null);
      const [selectedPaths, setSelectedPaths] = React.useState(function () { return new Set(); });
      const [loadingSessions, setLoadingSessions] = React.useState(true);
      const [loadingFiles, setLoadingFiles] = React.useState(false);
      const [error, setError] = React.useState(null);
      const [filesError, setFilesError] = React.useState(null);
      const [refreshTick, setRefreshTick] = React.useState(0);
      const [preview, setPreview] = React.useState(null);
      const [confirm, setConfirm] = React.useState(null);
      const [busy, setBusy] = React.useState(false);
      const [toast, setToast] = React.useState(null);
      const [lastResult, setLastResult] = React.useState(null);
      const previousSessionRef = React.useRef(null);

      const loadSessions = React.useCallback(async function () {
        setLoadingSessions(true);
        try {
          const data = await callApi({ op: 'sessions' });
          setSessions(data.sessions || []);
          setQuarantineDir(data.quarantineDir || '');
          setError(null);
          setSelectedSessionId(function (previous) {
            if (previous && (data.sessions || []).some(function (item) { return item.id === previous; })) {
              return previous;
            }
            return (data.sessions || [])[0] ? data.sessions[0].id : null;
          });
        } catch (cause) {
          setError(errorText(cause));
        } finally {
          setLoadingSessions(false);
        }
      }, []);

      React.useEffect(function () {
        loadSessions();
      }, [loadSessions]);

      React.useEffect(function () {
        const switched = previousSessionRef.current !== selectedSessionId;
        previousSessionRef.current = selectedSessionId;
        if (!selectedSessionId) {
          setDetail(null);
          setFilesError(null);
          setSelectedPaths(new Set());
          return undefined;
        }
        const controller = new AbortController();
        setLoadingFiles(true);
        setFilesError(null);
        setDetail(null);
        if (switched) setSelectedPaths(new Set());
        callApi({ op: 'files', sessionId: selectedSessionId }, controller.signal)
          .then(function (data) {
            setDetail(data);
            setFilesError(null);
            setSelectedPaths(function (previous) {
              if (switched || previous.size === 0) return previous;
              const allowed = new Set();
              (data.files || []).forEach(function (file) {
                if (file.cleanupable === true) allowed.add(file.path);
              });
              const next = new Set();
              previous.forEach(function (path) { if (allowed.has(path)) next.add(path); });
              return next;
            });
          })
          .catch(function (cause) {
            if (cause && cause.name === 'AbortError') return;
            setDetail(null);
            setFilesError(errorText(cause));
          })
          .finally(function () {
            if (!controller.signal.aborted) setLoadingFiles(false);
          });
        return function () {
          controller.abort();
        };
      }, [selectedSessionId, refreshTick]);

      React.useEffect(function () {
        if (!toast) return undefined;
        const timer = window.setTimeout(function () { setToast(null); }, 5200);
        return function () { window.clearTimeout(timer); };
      }, [toast]);

      const files = detail && Array.isArray(detail.files) ? detail.files : [];
      const selectableFiles = files.filter(function (file) { return file.cleanupable === true; });
      const selectedCount = selectedPaths.size;
      const allSelected = selectableFiles.length > 0 && selectableFiles.every(function (file) {
        return selectedPaths.has(file.path);
      });
      const someSelected = selectedCount > 0 && !allSelected;
      const selectedFiles = files.filter(function (file) { return selectedPaths.has(file.path); });
      const totalAdded = sessions.reduce(function (sum, item) { return sum + (item.added || 0); }, 0);
      const totalDeleted = sessions.reduce(function (sum, item) { return sum + (item.deleted || 0); }, 0);
      const totalFiles = sessions.reduce(function (sum, item) { return sum + (item.fileCount || 0); }, 0);
      const allBoxRef = React.useRef(null);

      React.useEffect(function () {
        if (allBoxRef.current) allBoxRef.current.indeterminate = someSelected;
      }, [someSelected, selectedCount, allSelected]);

      function togglePath(file) {
        if (!file.cleanupable) return;
        setSelectedPaths(function (previous) {
          const next = new Set(previous);
          if (next.has(file.path)) next.delete(file.path);
          else next.add(file.path);
          return next;
        });
      }

      function toggleAll() {
        setSelectedPaths(function (previous) {
          if (allSelected) {
            const next = new Set(previous);
            selectableFiles.forEach(function (file) { next.delete(file.path); });
            return next;
          }
          const next = new Set(previous);
          selectableFiles.forEach(function (file) { next.add(file.path); });
          return next;
        });
      }

      async function openPreview(file) {
        const request = {
          file: file,
          loading: true,
          diff: null,
          error: null,
        };
        setPreview(request);
        try {
          const data = await callApi({ op: 'diff', sessionId: selectedSessionId, seq: file.seq, index: file.index });
          setPreview(function (current) {
            if (!current || current.file.path !== file.path) return current;
            return { file: file, loading: false, diff: data.diff, error: null };
          });
        } catch (cause) {
          setPreview(function (current) {
            if (!current || current.file.path !== file.path) return current;
            return { file: file, loading: false, diff: null, error: errorText(cause) };
          });
        }
      }

      function askApply(action) {
        const paths = selectedFiles
          .filter(function (file) { return file.cleanupable; })
          .map(function (file) { return file.path; });
        if (paths.length === 0) return;
        setConfirm({ action: action, paths: paths, files: selectedFiles.filter(function (file) { return file.cleanupable; }) });
      }

      async function runApply(acknowledged) {
        if (!confirm || busy) return;
        setBusy(true);
        try {
          const data = await callApi({
            op: 'apply',
            sessionId: selectedSessionId,
            action: confirm.action,
            paths: confirm.paths,
          });
          const succeeded = confirm.action === 'delete' ? (data.deleted || []) : (data.moved || []);
          const failures = data.failed || [];
          setBusy(false);
          setConfirm(null);
          setSelectedPaths(new Set());
          setLastResult({
            action: confirm.action,
            succeeded: succeeded.length,
            failed: failures.length,
            batchDir: data.batchDir || '',
            at: new Date().toISOString(),
          });
          setRefreshTick(function (value) { return value + 1; });
          loadSessions();
          if (failures.length > 0) {
            setToast({
              kind: 'error',
              text: succeeded.length + ' 个成功，' + failures.length + ' 个失败：' + failures.map(function (item) {
                return item.path + ' (' + item.message + ')';
              }).join('；'),
            });
          } else {
            setToast({
              kind: 'success',
              text: (confirm.action === 'delete' ? '已永久删除 ' : '已移入隔离区 ') + succeeded.length + ' 个文件。',
            });
          }
        } catch (cause) {
          setBusy(false);
          setToast({ kind: 'error', text: errorText(cause) });
        }
      }

      function refresh() {
        setRefreshTick(function (value) { return value + 1; });
        loadSessions();
      }

      const selectedBrief = sessions.filter(function (item) { return item.id === selectedSessionId; })[0] || null;
      const session = detail ? detail.session : selectedBrief;

      return h('div', { className: 'dswc-root' },
        h('style', null, styleText),
        h('div', { className: 'dswc-page' },
          h('div', { className: 'dswc-head' },
            h('div', null,
              h('div', { className: 'dswc-eyebrow' }, '工作区清理'),
              h('h1', { className: 'dswc-title' }, '会话文件清理'),
              h('p', { className: 'dswc-subtitle' }, '按会话查看 Agent 新增或修改的文件，先预览差异，再删除或移入隔离区。'),
            ),
            h('div', { className: 'dswc-head-actions' },
              h('button', {
                type: 'button',
                className: 'dswc-btn dswc-btn-ghost',
                onClick: refresh,
                disabled: loadingSessions,
                title: '重新读取会话与记录',
              }, h(Icon, { name: 'refresh' }), '刷新记录'),
            ),
          ),
          h('div', { className: 'dswc-live' },
            h('span', { className: 'dswc-dot' }),
            '数据源：dsh-workspace-changes · 记录仅在 DSH 运行期间保留',
          ),
          !loadingSessions && sessions.length > 0 ? h('div', { className: 'dswc-stats' },
            stat('会话', sessions.length),
            stat('变更文件', totalFiles),
            stat('新增行', '+' + totalAdded, 'add'),
            stat('删除行', '-' + totalDeleted, 'del'),
          ) : null,
          error ? h('div', { className: 'dswc-toast', 'data-kind': 'error', role: 'alert' },
            h('span', { className: 'dswc-toast-dot' }),
            h('div', null,
              h('strong', null, '请求失败'),
              h('div', { style: { marginTop: 2 } }, error),
              h('button', {
                type: 'button',
                className: 'dswc-link',
                style: { marginTop: 6 },
                onClick: refresh,
              }, '重试'),
            ),
          ) : null,
          lastResult ? h('div', { className: 'dswc-result', 'data-kind': lastResult.failed > 0 ? 'warn' : 'ok' },
            h('span', null,
              lastResult.action === 'delete'
                ? '已永久删除 ' + lastResult.succeeded + ' 个文件'
                : '已移入隔离区 ' + lastResult.succeeded + ' 个文件',
              lastResult.failed > 0 ? '，' + lastResult.failed + ' 个失败' : '',
              '。已移除的条目会保留到 DSH 退出。',
            ),
            lastResult.batchDir ? h('span', { className: 'dswc-result-path', title: lastResult.batchDir }, '批次：' + lastResult.batchDir) : null,
            h('button', { type: 'button', className: 'dswc-link', onClick: function () { setLastResult(null); } }, '关闭'),
          ) : null,
          h('div', { className: 'dswc-layout' },
            h('aside', { className: 'dswc-sessions' },
              h('div', { className: 'dswc-pane-head' },
                h('span', { className: 'dswc-pane-title' }, '会话'),
                h('span', { className: 'dswc-pane-count' }, sessions.length + ' 个'),
              ),
              loadingSessions
                ? h('div', { className: 'dswc-loading' }, h(Spinner, null), '读取中…')
                : sessions.length === 0
                  ? h('div', { className: 'dswc-empty', style: { minHeight: 180 } },
                    h('div', { className: 'dswc-empty-title' }, '暂无记录'),
                    h('div', { className: 'dswc-empty-body' }, '让 Agent 在任意会话中写入文件后，这里会按会话出现。'),
                  )
                  : h('div', { className: 'dswc-session-list' },
                    sessions.map(function (item) {
                      return h('button', {
                        type: 'button',
                        key: item.id,
                        className: 'dswc-session',
                        'data-active': item.id === selectedSessionId ? 'true' : 'false',
                        onClick: function () { setSelectedSessionId(item.id); },
                        title: (item.title || item.id) + (item.cwd ? ' — ' + item.cwd : ''),
                      },
                        h('span', { className: 'dswc-session-title' }, item.title || item.id),
                        h('span', { className: 'dswc-session-meta' },
                          h('span', { className: 'dswc-session-cwd' }, basename(item.cwd) || item.id.slice(-8)),
                          h('span', null, formatTime(item.updatedAt)),
                        ),
                        h('span', { className: 'dswc-chips' },
                          h('span', { className: 'dswc-chip' }, item.fileCount + ' 个文件'),
                          h('span', { className: 'dswc-chip dswc-chip-add' }, '+' + (item.added || 0)),
                          h('span', { className: 'dswc-chip dswc-chip-del' }, '-' + (item.deleted || 0)),
                        ),
                      );
                    }),
                  ),
            ),
            h('section', { className: 'dswc-detail' },
              !session
                ? h('div', { className: 'dswc-empty' },
                    h('span', { className: 'dswc-empty-icon' }, h(Icon, { name: 'tray', size: 42 })),
                    h('div', { className: 'dswc-empty-title' }, sessions.length === 0 ? '暂无可清理记录' : '选择一个会话'),
                    h('div', { className: 'dswc-empty-body' }, sessions.length === 0
                      ? '在任意会话中让 Agent 写入文件后，这里会按会话列出变更。记录只在 DSH 运行期间保留。'
                      : '从左侧选择一个会话，查看它新增或修改的文件。'),
                  )
                  : h(React.Fragment, null,
                    h('div', { className: 'dswc-detail-head' },
                      h('h2', { className: 'dswc-detail-title' }, session.title || session.id),
                      h('div', { className: 'dswc-detail-cwd', title: session.cwd }, session.cwd || '(no working directory)'),
                      h('div', { className: 'dswc-detail-meta' },
                        h('span', null, session.turns + ' 个变更回合'),
                        h('span', null, '·'),
                        h('span', null, session.fileCount + ' 个文件'),
                        h('span', null, '·'),
                        h('span', null, '更新于 ' + formatTime(session.updatedAt)),
                      ),
                    ),
                    loadingFiles
                      ? h('div', { className: 'dswc-loading', style: { minHeight: 240 } }, h(Spinner, null), '读取文件列表…')
                      : filesError
                        ? h('div', { className: 'dswc-empty', style: { minHeight: 240 } },
                            h('span', { className: 'dswc-empty-icon' }, h(Icon, { name: 'tray', size: 42 })),
                            h('div', { className: 'dswc-empty-title' }, '无法读取文件列表'),
                            h('div', { className: 'dswc-empty-body' }, filesError),
                            h('button', {
                              type: 'button',
                              className: 'dswc-btn',
                              style: { marginTop: 12 },
                              onClick: refresh,
                            }, '重试'),
                          )
                        : h(React.Fragment, null,
                    h('div', { className: 'dswc-toolbar' },
                      h('div', { className: 'dswc-toolbar-left' },
                        h('label', { className: 'dswc-check' },
                          h('input', {
                            ref: allBoxRef,
                            type: 'checkbox',
                            checked: allSelected,
                            onChange: toggleAll,
                            disabled: selectableFiles.length === 0,
                            'aria-label': '全选可清理文件',
                          }),
                          '全选',
                        ),
                        h('span', { className: 'dswc-select-count' },
                          selectedCount === 0 ? '未选择文件' : '已选 ' + selectedCount + ' 个文件',
                        ),
                        selectedCount > 0 ? h('button', {
                          type: 'button',
                          className: 'dswc-link',
                          onClick: function () { setSelectedPaths(new Set()); },
                        }, '清空选择') : null,
                      ),
                      h('div', { className: 'dswc-toolbar-right' },
                        h('button', {
                          type: 'button',
                          className: 'dswc-btn',
                          disabled: selectedCount === 0 || busy,
                          onClick: function () { askApply('quarantine'); },
                        }, h(Icon, { name: 'archive' }), '移入隔离区'),
                        h('button', {
                          type: 'button',
                          className: 'dswc-btn dswc-btn-danger',
                          disabled: selectedCount === 0 || busy,
                          onClick: function () { askApply('delete'); },
                        }, h(Icon, { name: 'trash' }), '永久删除'),
                      ),
                    ),
                    h('div', { className: 'dswc-table-wrap' },
                      h('table', { className: 'dswc-table' },
                        h('colgroup', null,
                          h('col', { style: { width: '34px' } }),
                          h('col', null),
                          h('col', { style: { width: '88px' } }),
                          h('col', { style: { width: '92px' } }),
                          h('col', { style: { width: '74px' } }),
                          h('col', { style: { width: '58px' } }),
                        ),
                        h('thead', null,
                          h('tr', null,
                            h('th', null, ''),
                            h('th', null, '文件'),
                            h('th', null, '变更行'),
                            h('th', null, '状态'),
                            h('th', null, '大小'),
                            h('th', null, '操作'),
                          ),
                        ),
                        h('tbody', null,
                          files.length === 0
                            ? h('tr', null, h('td', { colSpan: 6 },
                              h('div', { className: 'dswc-empty', style: { minHeight: 200 } },
                                h('div', { className: 'dswc-empty-title' }, '这个会话没有文件'),
                                h('div', { className: 'dswc-empty-body' }, '变更记录里没有可展示的文件。'),
                              ),
                            ))
                            : files.map(function (file) {
                              const status = statusOf(file);
                              const selected = selectedPaths.has(file.path);
                              return h('tr', {
                                key: file.path,
                                className: 'dswc-row',
                                'data-selected': selected ? 'true' : 'false',
                                onClick: function () { togglePath(file); },
                              },
                                h('td', null,
                                  h('input', {
                                    type: 'checkbox',
                                    checked: selected,
                                    disabled: !file.cleanupable,
                                    onChange: function () { togglePath(file); },
                                    onClick: function (event) { event.stopPropagation(); },
                                    'aria-label': '选择 ' + file.display,
                                  }),
                                ),
                                h('td', {
                                  className: 'dswc-file-cell',
                                  onClick: function (event) { event.stopPropagation(); },
                                },
                                  h('div', { className: 'dswc-file-path', title: file.abs || file.path }, file.display || file.path),
                                  h('div', { className: 'dswc-file-badges' },
                                    file.turns > 1 ? h('span', { className: 'dswc-badge' }, file.turns + ' 次变更') : null,
                                    file.binary ? h('span', { className: 'dswc-badge' }, '二进制') : null,
                                    file.oversized ? h('span', { className: 'dswc-badge' }, '超大') : null,
                                    file.outsideCwd ? h('span', { className: 'dswc-badge', title: file.abs }, '工作区外') : null,
                                  ),
                                ),
                                h('td', { className: 'dswc-lines' },
                                  h('span', { className: 'dswc-add' }, '+' + (file.added || 0)),
                                  ' ',
                                  h('span', { className: 'dswc-del' }, '-' + (file.deleted || 0)),
                                ),
                                h('td', null,
                                  h('span', {
                                    className: 'dswc-status',
                                    'data-tone': status.tone,
                                    title: status.key === 'unavailable'
                                      ? (file.protectedReason || '此文件受保护，不能在此清理。')
                                      : undefined,
                                  },
                                    h('span', { className: 'dswc-status-dot' }),
                                    statusLabel(status.key),
                                  ),
                                ),
                                h('td', { className: 'dswc-size' }, formatBytes(file.size)),
                                h('td', null,
                                  h('button', {
                                    type: 'button',
                                    className: 'dswc-link',
                                    onClick: function (event) {
                                      event.stopPropagation();
                                      openPreview(file);
                                    },
                                  }, '预览'),
                                ),
                              );
                            }),
                        ),
                      ),
                    ),
                    h('div', { className: 'dswc-footer' },
                      h('span', null, '只统计顶层会话；子 Agent 会话的写入归属父会话或忽略。'),
                      quarantineDir ? h('span', null, '隔离区：', h('code', null, quarantineDir)) : null,
                    ),
                        ),
                  ),
            ),
          ),
          toast ? h('div', { className: 'dswc-toast', 'data-kind': toast.kind, role: toast.kind === 'error' ? 'alert' : 'status' },
            h('span', { className: 'dswc-toast-dot' }),
            h('div', null, toast.text),
            h('button', {
              type: 'button',
              className: 'dswc-icon-btn',
              style: { marginLeft: 'auto', width: 22, height: 22 },
              onClick: function () { setToast(null); },
              'aria-label': '关闭提示',
            }, h(Icon, { name: 'close', size: 13 })),
          ) : null,
        ),
        preview ? h(PreviewModal, {
          preview: preview,
          onClose: function () { setPreview(null); },
        }) : null,
        confirm ? h(ConfirmModal, {
          confirm: confirm,
          busy: busy,
          quarantineDir: quarantineDir,
          onCancel: function () { if (!busy) setConfirm(null); },
          onConfirm: runApply,
        }) : null,
      );
    }

    function stat(label, value, tone) {
      return h('div', { className: 'dswc-stat', key: label },
        h('div', { className: 'dswc-stat-label' }, label),
        h('div', {
          className: 'dswc-stat-value',
          style: tone === 'add' ? { color: 'var(--dswc-ok-text)' } : tone === 'del' ? { color: 'var(--dswc-danger-text)' } : undefined,
        }, value),
      );
    }

    function statusLabel(key) {
      switch (key) {
        case 'exists': return '存在';
        case 'missing': return '已不存在';
        case 'symlink': return '符号链接';
        case 'binary': return '二进制';
        case 'oversized': return '超大';
        default: return '不可清理';
      }
    }

    function ConfirmModal(props) {
      const confirm = props.confirm;
      const isDelete = confirm.action === 'delete';
      const [ack, setAck] = React.useState(false);
      React.useEffect(function () {
        function onKey(event) {
          if (event.key === 'Escape' && !props.busy) props.onCancel();
        }
        window.addEventListener('keydown', onKey);
        return function () { window.removeEventListener('keydown', onKey); };
      }, [props.busy, props.onCancel]);
      return h('div', {
        className: 'dswc-overlay',
        onClick: function (event) { if (event.target === event.currentTarget && !props.busy) props.onCancel(); },
      },
        h('div', {
          className: 'dswc-modal',
          role: 'dialog',
          'aria-modal': 'true',
          'aria-labelledby': 'dswc-confirm-title',
          onClick: function (event) { event.stopPropagation(); },
        },
          h('div', { className: 'dswc-modal-head' },
            h('div', null,
              h('h3', { className: 'dswc-modal-title', id: 'dswc-confirm-title' }, isDelete ? '永久删除这些文件？' : '把这些文件移入隔离区？'),
              h('div', { className: 'dswc-modal-sub' }, confirm.paths.length + ' 个文件' + (isDelete ? ' · 无法撤销' : ' · 原位置立即消失')),
            ),
            h('button', {
              type: 'button',
              className: 'dswc-icon-btn',
              onClick: props.onCancel,
              'aria-label': '关闭',
            }, h(Icon, { name: 'close' })),
          ),
          h('div', { className: 'dswc-modal-body' },
            h('p', null, isDelete
              ? '以下文件将从磁盘永久删除，无法撤销。dsh-workspace-changes 内存中的变更记录会保留到 DSH 退出。'
              : '以下文件将被移动到隔离区，系统会写入 manifest.json 记录原路径，便于之后手动恢复。'),
            h('ul', { className: 'dswc-file-list' },
              confirm.files.map(function (file) {
                return h('li', { key: file.path }, h('span', null, file.display || file.path));
              }),
            ),
            !isDelete && props.quarantineDir
              ? h('div', { className: 'dswc-target' }, '隔离区：' + props.quarantineDir)
              : null,
            isDelete
              ? h('label', { className: 'dswc-ack' },
                h('input', {
                  type: 'checkbox',
                  checked: ack,
                  onChange: function (event) { setAck(event.target.checked); },
                }),
                h('span', null, '我了解这些文件无法恢复'),
              )
              : null,
          ),
          h('div', { className: 'dswc-modal-foot' },
            h('button', {
              type: 'button',
              className: 'dswc-btn',
              onClick: props.onCancel,
              disabled: props.busy,
              autoFocus: true,
            }, '取消'),
            h('button', {
              type: 'button',
              className: 'dswc-btn ' + (isDelete ? 'dswc-btn-solid-danger' : 'dswc-btn-primary'),
              onClick: function () { props.onConfirm(ack); },
              disabled: props.busy || (isDelete && !ack),
            }, props.busy ? h(Spinner, null) : null, isDelete ? '永久删除' : '移入隔离区'),
          ),
        ),
      );
    }

    function PreviewModal(props) {
      const preview = props.preview;
      const file = preview.file;
      const diff = preview.diff;
      React.useEffect(function () {
        function onKey(event) {
          if (event.key === 'Escape') props.onClose();
        }
        window.addEventListener('keydown', onKey);
        return function () { window.removeEventListener('keydown', onKey); };
      }, [props.onClose]);
      return h('div', {
        className: 'dswc-overlay',
        onClick: function (event) { if (event.target === event.currentTarget) props.onClose(); },
      },
        h('div', {
          className: 'dswc-modal dswc-modal-wide',
          role: 'dialog',
          'aria-modal': 'true',
          'aria-labelledby': 'dswc-preview-title',
          onClick: function (event) { event.stopPropagation(); },
        },
          h('div', { className: 'dswc-modal-head' },
            h('div', { style: { minWidth: 0 } },
              h('h3', { className: 'dswc-modal-title', id: 'dswc-preview-title' }, file.display || file.path),
              h('div', { className: 'dswc-modal-sub', title: file.abs }, file.abs || file.path),
            ),
            h('button', {
              type: 'button',
              className: 'dswc-icon-btn',
              onClick: props.onClose,
              'aria-label': '关闭',
            }, h(Icon, { name: 'close' })),
          ),
          preview.loading
            ? h('div', { className: 'dswc-preview-loading' }, h(Spinner, null), '读取差异…')
            : preview.error
              ? h('div', { className: 'dswc-empty', style: { minHeight: 240 } },
                h('div', { className: 'dswc-empty-title' }, '无法预览'),
                h('div', { className: 'dswc-empty-body' }, preview.error),
              )
              : diff && diff.kind === 'binary'
                ? h('div', { className: 'dswc-empty', style: { minHeight: 240 } },
                  h('div', { className: 'dswc-empty-title' }, '二进制文件'),
                  h('div', { className: 'dswc-empty-body' }, '不展示逐行差异。'),
                )
                : diff && diff.kind === 'oversized'
                  ? h('div', { className: 'dswc-empty', style: { minHeight: 240 } },
                    h('div', { className: 'dswc-empty-title' }, '文件过大'),
                    h('div', { className: 'dswc-empty-body' }, '未生成逐行差异。'),
                  )
                  : h(DiffBody, { diff: diff }),
          h('div', { className: 'dswc-modal-foot', style: { justifyContent: 'space-between' } },
            h('div', { className: 'dswc-select-count' },
              file.added || file.deleted
                ? '+' + (file.added || 0) + ' / -' + (file.deleted || 0) + ' 行'
                : (diff && diff.kind === 'text' ? '文本差异' : ''),
            ),
            h('button', { type: 'button', className: 'dswc-btn', onClick: props.onClose }, '关闭'),
          ),
        ),
      );
    }

    function DiffBody(props) {
      const diff = props.diff;
      if (!diff || diff.kind !== 'text') {
        return h('div', { className: 'dswc-diff-empty' }, '没有可显示的差异。');
      }
      const lines = [];
      (diff.hunks || []).forEach(function (hunk) {
        lines.push({
          kind: 'hunk',
          text: '@@ -' + hunk.oldStart + ',' + hunk.oldLines + ' +' + hunk.newStart + ',' + hunk.newLines + ' @@',
        });
        (hunk.lines || []).forEach(function (line) {
          const kind = line.charAt(0) === '+' ? 'add' : line.charAt(0) === '-' ? 'del' : line.charAt(0) === ' ' ? 'ctx' : 'meta';
          lines.push({ kind: kind, text: line.length === 0 ? ' ' : line });
        });
      });
      const truncated = lines.length > 6000;
      const visible = truncated ? lines.slice(0, 6000) : lines;
      const meta = [];
      if (diff.before) meta.push('文件此前存在');
      if (!diff.before) meta.push('新增文件');
      if (!diff.after) meta.push('已删除');
      if (diff.coarse) meta.push('粗粒度差异');
      return h(React.Fragment, null,
        h('div', { className: 'dswc-diff-note' }, meta.join(' · ') || '文本差异'),
        visible.length === 0
          ? h('div', { className: 'dswc-diff-empty' }, '没有可显示的差异行。')
          : h('pre', { className: 'dswc-diff' },
            visible.map(function (line, index) {
              return h('div', { className: 'dswc-diff-line', 'data-kind': line.kind, key: index }, line.text);
            }),
          ),
        truncated ? h('div', { className: 'dswc-diff-note' }, '差异过长，仅显示前 6000 行。') : null,
      );
    }

    function SidebarIcon() {
      return h('span', {
        style: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center' },
        'aria-hidden': 'true',
      }, h(Icon, { name: 'tray', size: 16 }));
    }

    return {
      inject: ['slots', 'locale'],
      apply: function (ctx) {
        ctx.locale.register(NS, { zh: zh, en: en });
        ctx.slots.inject('sidebar.panellist', function () {
          return ctx.slots.register({
            name: 'sidebar.panellist',
            id: PANEL_ID,
            order: 40,
            label: function () { return ctx.locale.bind(NS)('nav'); },
            locale: NS,
          }, function () { return h(SidebarIcon, null); });
        });
        ctx.slots.inject('main', function () {
          return ctx.slots.register({
            name: 'main',
            key: PANEL_ID,
            locale: NS,
            inject: function () { return { t: ctx.locale.bind(NS) }; },
          }, function (ownerProps) { return h(Panel, ownerProps); });
        });
      },
    };
  },
});
