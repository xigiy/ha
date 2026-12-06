# 工具系统

内置 30+ 工具，按"包"分组，可在 设置 → 工具 中开关。

## 工具包

| 包 | 工具 |
|---|---|
| 核心文件与计划 | `fs.*`、`plan.update`、`typecheck` |
| 联网检索 | `web.search`、`web.fetch` |
| 轻量运行器 | `wasm.sqlite/lua/python`、`js.exec` |
| Linux 沙箱 | `sandbox.hydrate/exec/list` |
| 集成与编排 | `subagent.run`、`browser.inspect`、`plugin.package` |

## 特殊标记

- **sandbox**：需启动 Linux 虚拟机（慢、重）
- **cache**：直接在工作区/缓存执行（快）

## 扩展方式

- **MCP 工具**：设置 → 扩展 → MCP 连接服务器
- **自定义工具**：设置 → 工具函数，编写 JS 函数热加载
- **插件工具**：插件通过 `Harness.tools.register()` 注册

## 权限与审批

可配置总开关、允许列表、拒绝列表。危险命令（如 `rm -rf`）建议放拒绝列表。

## 长输出处理

超长工具输出只保留头尾，全文写入工作区文件并留路径引用，避免污染上下文。
