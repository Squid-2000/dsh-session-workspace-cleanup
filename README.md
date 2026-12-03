# 会话文件清理 · Session Workspace Cleanup

> 按会话清理 Agent 改过的文件：先看 diff，再决定隔离还是永久删除。

一个轻量的 DeepSeek Harness（DSH）插件。它直接读取 DSH 自带的
`dsh-workspace-changes` 变更记录，把“这次会话到底改了哪些文件”变成可预览、
可勾选、可确认的清理面板。

它不是按目录清理，也不是按时间清理，而是**按会话归属**清理。

## 它解决什么问题

一次 Agent 会话可能写十几个文件：新脚本、临时配置、改了一半的代码、跑测试生成的
产物。关掉会话后，你很难再准确回忆起哪些文件是它写的。按目录删容易误伤，按修改
时间删会牵连别的程序；而这个插件只列出该会话的变更记录，并在删除前给你看 diff。

## 能做什么

- **按会话列出文件**：扫描当前仍存活的顶层会话，把每个会话的
  `workspace/changes` 记录按文件路径合并，显示涉及的文件、变更行数、涉及轮数、
  当前是否存在、大小和修改时间。
- **预览 diff**：点文件名即可查看该文件最近一次变更的 before/after 差异；
  二进制和超大文件会明确标注，不会假装能预览。
- **两种清理动作**：
  - **移到隔离区**：按会话/批次归档到隔离目录，保留 `manifest.json`，需要时可以
    按清单手工恢复。
  - **永久删除**：必须勾选“我了解这些文件无法恢复”才会执行。
- **安全边界**：只允许操作该会话变更记录里出现过的路径；拒绝文件系统根目录、
  `.git` 元数据、隔离区自身和目录；单次最多 500 个文件。
- **失败可解释**：文件在扫描后消失、没有权限、或路径已不在记录里，都会逐条返回
  原因，不会静默跳过。

## 适用场景

- Agent 在项目里生成了大量临时文件，会话结束后想一次性清掉。
- 想让 Agent 先改、你看完 diff 再决定保留还是删除。
- 多个会话共用同一个工作区，想按“谁改的”而不是按目录来清理。
- 不确定某个文件是不是这次会话写的，先看记录再动手。

## 安装

### 插件市场（推荐）

DSH 0.2.1 及以上：打开 **插件 → 插件市场**，搜索
`Session Workspace Cleanup` 或 `会话文件清理`，点安装，然后按提示重启/刷新。

> 市场收录需要维护者合并目录 PR，可能滞后。若暂时搜不到，使用下面的
> GitHub Release 包安装，功能完全相同。

### GitHub Release 包

在 DSH 的插件管理器中选择“从压缩包/URL 安装”，或执行：

```sh
dsh plugin add https://github.com/Squid-2000/dsh-session-workspace-cleanup/releases/download/v0.1.1/session-workspace-cleanup-0.1.1.tgz
```

桌面端请在 **插件 → 添加插件** 里粘贴同一个 URL。安装后重启 DSH 窗口；侧边栏会
出现一个文件托盘图标。

### 从源码

```sh
git clone https://github.com/Squid-2000/dsh-session-workspace-cleanup.git
dsh plugin add ./dsh-session-workspace-cleanup
```

## 使用

1. 打开侧边栏的文件托盘图标。
2. 左侧选择会话；右侧会列出该会话新增/修改过的文件。
3. 点文件名预览 diff；勾选要处理的文件。
4. 点“移到隔离区”或“永久删除”，在确认框里再确认一次。

隔离区默认位于：

```text
$DSH_HOME/quarantine/session-workspace-cleanup/
  session-<session-id>/
    batch-<ISO timestamp>/
      files/
        <relative path inside the session cwd>...
      manifest.json
```

`manifest.json` 记录会话 id/标题、工作目录、原路径、归档路径、大小、mtime 和
逐文件失败原因。需要恢复时按清单把文件移回原路径即可（插件目前不提供一键恢复）。

## 重要限制

- **只对仍存活的会话有记录。** `dsh-workspace-changes` 的摘要和文件内容保存在
  Host 内存里；DSH 重启后，旧会话没有记录，面板不会列出或预览它们。这是上游
  的既定行为，不是本插件的 bug。
- **只列顶层会话。** 子代理（subagent）会话会被过滤。
- **只覆盖被记录到的编辑。** Shell 命令、外部进程等改动，除非落在上游的 git
  snapshot 范围内，否则不在记录里。
- **新增/修改不区分。** 上游记录只提供每文件的新增/删除行数，不提供“新增还是
  修改”的状态，因此界面统一显示为“变更文件”。
- **已删除文件仍会列出。** 记录还在内存里，文件被删后显示“缺失”，不能再次选中。
- **工作区外文件。** 如果记录里出现工作目录之外的文件，会标“工作区外”，仍可处理。

## 安全模型

Host 端只暴露一个很窄的接口：

- 仅 `POST /api/dsh-session-cleanup`。
- 要求 `x-dsh-session-cleanup: 1`、回环 socket、同源 `Sec-Fetch-Site`（若存在），
  以及匹配的回环 `Origin`/`Host`。
- 客户端只能请求当前会话变更记录中存在的路径；任意路径会得到
  `409 unknown-path`。
- Host 会拒绝文件系统根目录、隔离区、`.git` 元数据和目录；只 unlink 普通文件和
  符号链接。
- UI 需要二次确认；永久删除还必须勾选“我了解这些文件无法恢复”。
- 单次请求最多 500 个文件。

## 配置

可在插件配置里覆盖隔离区根目录：

```yaml
- insert:
    - id: session-workspace-cleanup
      name: session-workspace-cleanup
      config:
        quarantineDir: D:/dsh-quarantine
```

## 开发

```sh
node --check index.js
node --check client.js
node test/host.test.mjs
node test/client.test.mjs
```

`index.js` 是 Host 端（Cordis 插件），`client.js` 是 Web Client 端（无构建步骤，
直接注册 slot）。修改 Host 后需要在插件管理器里禁用/启用或重启 DSH；修改 Client
后需要刷新/重启 GUI。

## English

A lightweight DeepSeek Harness plugin that reads the built-in
`dsh-workspace-changes` records and turns them into a per-session cleanup view:

**Session → files added or modified by that session → diff preview → confirm →
delete or quarantine.**

It adds a file-tray icon to the left sidebar. Open it, pick a session, select files,
preview a diff, and choose **Quarantine** (move into a per-batch folder with a
`manifest.json`) or **Delete permanently** (after an explicit confirmation
checkbox).

### Requirements

- DSH with the shipped `dsh-workspace-changes` plugin active. This plugin injects
  `sessions`, `workspaceChanges`, and `webServer`.
- A Session with a working directory. Subagent sessions are skipped; only
  top-level sessions are listed.

### Install

Use **Plugins → Plugin market** and search for `Session Workspace Cleanup`, or
install the GitHub Release tarball:

```sh
dsh plugin add https://github.com/Squid-2000/dsh-session-workspace-cleanup/releases/download/v0.1.1/session-workspace-cleanup-0.1.1.tgz
```

Restart the DSH window after installing. The sidebar icon appears as a small file
tray. On the desktop build, Ctrl+R in the conversation does not reload the shell.

### How “by session” works

1. Scan every live top-level Session's event log.
2. Resolve each `workspace/changes` seq through `ctx.workspaceChanges.summary()`.
3. Merge files by path across turns, keeping the latest seq/index for preview.
4. Show the merged list per Session, with turn count, line counts, existence, size,
   and symlink/binary/oversized flags.

The diff preview calls `ctx.workspaceChanges.diff()` for the latest record of the
selected file.

### Limitations

- **Live records only.** Summaries and file sources live in Host memory. After a
  restart, old turns have no records, so this panel will not list or preview them.
- **Top-level sessions only.** Subagent sessions are filtered out.
- **Recorded edits only.** Shell commands and external processes are outside the
  record source unless they fall inside the git snapshot range.
- **Added vs. modified.** The record format exposes per-file added/deleted line
  counts, not a new-vs-modified status.
- **Deleted files remain listed** until DSH restarts; they are marked missing and
  cannot be selected.
- **Outside the working directory.** Files recorded outside the session cwd are
  shown with an “outside workspace” badge and remain eligible.

### Safety model

- `POST /api/dsh-session-cleanup` only.
- Requires `x-dsh-session-cleanup: 1`, a loopback socket, a same-origin
  `Sec-Fetch-Site` (when present), and a matching loopback `Origin`/`Host`.
- The client can only request paths present in the Session's current change
  records; arbitrary paths are rejected with `409 unknown-path`.
- The Host refuses filesystem roots, the quarantine folder, `.git` metadata, and
  directories; it only unlinks regular files and symlinks.
- The UI requires a second confirmation. Delete additionally requires checking
  “I understand these files cannot be recovered”.
- Batch size is capped at 500 files per request.

### Quarantine layout

Default root: `$DSH_HOME/quarantine/session-workspace-cleanup`.

```text
session-<session-id>/
  batch-<ISO timestamp>/
    files/
      <relative path inside the session cwd>...
    manifest.json
```

Files outside the cwd are stored under `files/_external/<sha1-prefix>/<name>`.

### License

MIT. See [LICENSE](LICENSE).
