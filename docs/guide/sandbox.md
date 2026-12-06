# 终端与 Linux 沙箱

Ha 有两种执行代码的方式。

## 轻量运行器（无需 VM）

| 工具 | 说明 |
|---|---|
| `wasm.sqlite` | 浏览器内 SQLite |
| `wasm.lua` | 浏览器内 Lua |
| `wasm.python` | 浏览器内 Python（Pyodide） |
| `js.exec` | Web Worker 里执行 JS，可用 `fetch` |

秒开、无需下载镜像，适合多数轻量任务。

## 完整 Linux 沙箱

点底部「终端」打开。首次启动会加载 CheerpX 引擎、拉取系统镜像、建立可写层、启动 Linux。上限 150 秒；命令上限 120 秒，串行执行。

## 镜像选择

设置 → 环境可切换 Debian（完整）或 Alpine（更轻，适合低配设备），刷新后生效。

## 重要提示

- 沙箱必须在主线程运行（CheerpX 启动会访问 `window`/`document`）
- 需要跨域隔离（COOP/COEP），根目录 `serviceWorker.js` 自动注入
- 镜像和引擎是第三方服务，可能变更或不可用
- 命令在用户自己的浏览器执行，请自行判断安全性
