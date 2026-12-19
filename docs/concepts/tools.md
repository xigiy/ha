# 工具系统

Ha 内置 30+ 工具，按"包"分组，可在 `设置 → 工具` 中开关。

## 工具包

| 包 | 工具 | 说明 |
|---|---|---|
| 核心文件与计划 | `fs.read/write/edit/list/glob/grep/rename/mkdir/delete`、`plan.update`、`typecheck` | 工作区操作与计划 |
| 联网检索 | `web.search`、`web.fetch` | 搜索与抓取 |
| 轻量运行器 | `wasm.sqlite/lua/python`、`js.exec` | 无 VM 的代码执行 |
| Linux 沙箱 | `sandbox.hydrate/exec/list` | 完整虚拟机 |
| Node 运行器 | `node.exec/write/read` | 浏览器内 Node.js（WebContainer） |
| GitHub 与部署 | `github.pull/commit/deploy/status` | 拉取、提交、触发部署（REST API） |
| 集成与编排 | `subagent.run`、`browser.inspect`、`plugin.package` | 子代理、页面检查、插件打包 |

GitHub 工具详见 [单独章节](./github-tools.md)。

Node 运行器详见 [单独章节](./node-runtime.md)。

工具包可以整体开关；下方工具列表可单独开关。

## 完整工具清单

| 工具 | 作用 | 层 |
|---|---|---|
| `fs.read` / `fs.write` | 读写文本 | cache |
| `fs.edit` | 局部替换 | cache |
| `fs.list` / `fs.glob` / `fs.grep` | 列出 / 匹配 / 搜索 | cache |
| `fs.rename` / `fs.mkdir` / `fs.delete` | 重命名 / 建目录 / 删除 | cache |
| `plan.update` | 更新任务计划 | cache |
| `typecheck` | JS/TS 类型检查 | cache |
| `web.search` / `web.fetch` | 联网检索 | cache |
| `wasm.sqlite` / `wasm.lua` / `wasm.python` | 轻量运行器 | cache |
| `js.exec` | Worker 内 JS + fetch | cache |
| `context.index/search/read/grep` | 工作区向量检索 | cache |
| `sandbox.hydrate/exec/list` | Linux 沙箱 | sandbox |
| `subagent.run` | 子代理 | cache |
| `browser.inspect` | 页面结构检查 | cache |
| `plugin.package` | 打包插件 | cache |

## 特殊标记

工具卡片与列表里会看到两种标记：

- **sandbox**：需启动 Linux 虚拟机（慢、重）
- **cache**：直接在工作区/缓存执行（快）

## 扩展方式

### MCP 工具

`设置 → 扩展 → MCP`：填名称、URL（Streamable HTTP）、Token（可选），连接后把 MCP 服务器的工具接入 Ha。

### 自定义工具函数

`设置 → 工具函数`：写 JS 函数作为工具，运行时热加载。代码在浏览器执行、**跳过 VM**。提供「添加 Bing 搜索示例」。

::: warning 安全
只运行你信任的自定义代码。它在浏览器上下文执行，能访问页面能力。
:::

### 插件工具

插件通过 `Harness.tools.register()` 注册工具，详见 [插件系统](./plugins.md)。

## 权限与审批

`设置 → 工具 → 工具调用权限`：

- 总开关「每次工具调用前询问」
- 「始终允许」列表：工具名前缀，逗号分隔
- 「始终拒绝」列表：工具名前缀，逗号分隔

**优先级**：始终拒绝 > 始终允许 > 询问/直接执行。即使开了「每次询问」，命中允许/拒绝规则的仍按规则走。

危险命令（如 `rm -rf`、`curl | sh`）建议放拒绝列表。

## 长输出处理

工具输出过长时：

- 只保留开头和结尾（约各 400 字符 / 200 行）
- 全文写入工作区文件
- 消息里留路径引用，需要时再用 `fs.read` 读回

避免长输出污染上下文、让模型"变笨"。

## 依赖自检

`设置 → 工具 → 依赖自检 → 运行自检` 检查所需资源是否就绪（CodeMirror、Pyodide、SQL.js、CheerpX 等），出问题会列出缺失项。

## 工具调用审计

每个工具调用卡片可展开看完整参数与结果。文件被覆盖时保留上一版本，可看 diff。这让 Agent 的行为可追溯、可审计。
