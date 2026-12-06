# 终端与 Linux 沙箱

Ha 有两种执行代码的方式，按需选择。**优先用轻量运行器，只在需要真实系统环境时启动 VM。**

## 轻量运行器（无需 VM）

在 `设置 → 工具` 启用「轻量运行器」包后，Agent 可用：

| 工具 | 说明 |
|---|---|
| `wasm.sqlite` | 浏览器内 SQLite，执行 SQL |
| `wasm.lua` | 浏览器内 Lua |
| `wasm.python` | 浏览器内 Python（Pyodide，含 pandas） |
| `js.exec` | Web Worker 里执行 JS，可用 `fetch` |

- 秒开、无需下载镜像
- 手机也能用
- 适合数据处理、脚本、快速验证

`js.exec` 在 Web Worker 里跑，支持相对 URL 的 `fetch`（按应用地址解析）、`console.log` 输出捕获、返回值，硬超时默认 20 秒（上限 60 秒）。

## 完整 Linux 沙箱

点底部「终端」打开终端面板。首次启动会：

1. 加载 CheerpX 引擎（外部服务）
2. 从 `disks.webvm.io` 拉取系统镜像（只读层，上百 MB）
3. 用 IndexedDB 建可写层，叠加在镜像上（改动可保留）
4. 挂载 `/data`、`/dev`、`/proc`、`/sys`，启动 Linux

- 启动上限 **150 秒**
- 命令执行上限 **120 秒**
- 命令**串行**执行（排队）
- bash 不可用时自动回退 `/bin/sh`

终端输入框：`↑`/`↓` 切换历史命令，`Enter` 执行，输出最多保留 800 行。

## 镜像选择

`设置 → 环境 → 系统镜像`：

| 镜像 | 特点 |
|---|---|
| Debian Buster（默认） | 功能完整，有 bash/apt，体积大 |
| Alpine | 更小更快，但**没有 bash/apt**，shell 自动回退 `/bin/sh` |

也可填自定义 ext2 地址（wss 或 https）。修改后**刷新生效**。

## 文件如何进出

工作区与沙箱文件系统分离：

- `sandbox.hydrate <文件名>`：把工作区文件写入沙箱 `/data`
- `sandbox.list`：列出 `/data`
- `sandbox.exec`：在沙箱里执行命令
- 产物：Agent 用 `base64 /data/文件` 读取，再写回工作区（或 `pull` 工具）

## 沙箱工具

| 工具 | 作用 |
|---|---|
| `sandbox.hydrate` | 工作区文件 → 沙箱 `/data` |
| `sandbox.exec` | 执行 shell 命令，返回输出与退出码 |
| `sandbox.list` | 列出 `/data` 文件 |

工具卡片标记 `sandbox`，表示需要启动 VM（慢、重）。

## 重要提示

- 沙箱必须在**主线程**运行（公开版 CheerpX 启动会访问 `window`/`document`）
- 需要**跨域隔离**（COOP/COEP），根目录 `serviceWorker.js` 自动注入响应头
- 引擎和系统镜像是第三方服务，可能变更或不可用
- 命令在用户自己的浏览器与设备上执行，请自行判断安全性
- 低配设备首次启动可能超时进入 `DEGRADED`，换 Alpine 或关闭其他标签页
