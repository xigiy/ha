# 工具系统

Ha 内置 30+ 工具，按"包"分组，可在 设置 → 工具 中开关。

## 工具包

| 包 | 工具 | 说明 |
|---|---|---|
| 核心文件与计划 | `fs.read/write/edit/list/glob/grep/rename/mkdir/delete`、`plan.update`、`typecheck` | 浏览器工作区操作 |
| 联网检索 | `web.search`、`web.fetch` | 搜索与抓取网页 |
| 轻量运行器 | `wasm.sqlite/lua/python`、`js.exec` | 无需 VM 的代码执行 |
| Linux 沙箱 | `sandbox.hydrate/exec/list` | 完整虚拟机 |
| 集成与编排 | `subagent.run`、`browser.inspect`、`plugin.package` | 子代理、页面检查、插件打包 |

## 特殊标记

工具卡片上会看到两种标记：

- **sandbox**：需要启动 Linux 虚拟机（慢、重）
- **cache**：直接在工作区/缓存执行（快）

## 扩展方式

### MCP 工具

设置 → 扩展 → MCP，可连接 MCP 服务器，把它的工具接入 Ha。

### 自定义工具

设置 → 工具函数，可编写 JS 函数作为工具，运行时热加载。适合把常用逻辑封装给 Agent。

### 插件贡献的工具

插件通过 `Harness.tools.register()` 注册工具。详见 [插件系统](plugins.md)。

## 权限与审批

设置 → 工具可配置：

- 总开关：每次调用工具前是否询问
- 允许列表 / 拒绝列表：按工具名前缀配置
- 规则优先于弹窗

危险命令（如 `rm -rf`、`curl | sh`）建议放入拒绝列表。

## 长输出处理

工具输出过长时，只保留开头和结尾，全文写入工作区文件并留下路径引用，避免污染上下文。
