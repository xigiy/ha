# 终端与 Linux 沙箱

Ha 有两种执行代码的方式，按需选择。

## 轻量运行器（无需启动 VM）

在设置 → 工具里启用「轻量运行器」包后，Agent 可用：

| 工具 | 说明 |
|---|---|
| `wasm.sqlite` | 浏览器内 SQLite，执行 SQL |
| `wasm.lua` | 浏览器内 Lua |
| `wasm.python` | 浏览器内 Python（Pyodide） |
| `js.exec` | 在 Web Worker 里执行 JS，可用 `fetch` |

这些秒开、无需下载系统镜像，适合多数轻量任务。

## 完整 Linux 沙箱

点底部「终端」打开终端面板。首次使用会启动虚拟机：

1. 加载 CheerpX 引擎
2. 从 `disks.webvm.io` 拉取系统镜像（只读层）
3. 用 IndexedDB 建可写层，叠加在镜像上
4. 挂载 `/data`、`/dev`、`/proc` 等，启动 Linux

首次启动上限 150 秒，命令执行上限 120 秒。命令**串行**执行。

## 镜像选择

设置 → 环境里可切换：

- **Debian**（默认）：功能完整，体积大
- **Alpine**：更轻，适合低配设备

切换后刷新页面生效。

## 文件如何进出

工作区与沙箱文件系统是分离的：

- `sandbox.hydrate <文件名>`：把工作区文件写入沙箱 `/data`
- 沙箱里处理完后，用 `base64 /data/文件` 等方式读取，再由 Agent 写回工作区

## 重要提示

- 沙箱必须在**主线程**运行（公开版 CheerpX 启动时会访问 `window`/`document`）
- 需要跨域隔离（COOP/COEP），仓库根目录的 `serviceWorker.js` 会自动注入
- 系统镜像和引擎是第三方服务，可能变更或不可用
- 命令在用户自己的浏览器里执行，请自行判断安全性
