# Node 运行器

Ha 内置一个浏览器里的 **Node.js 运行时**，基于 [WebContainer](https://webcontainers.io/)。它让 Agent 能在不启动 Linux 沙箱的情况下，执行真正的 Node 代码、npm 命令和 CLI 工具。

## 能做什么

| 能力 | 例子 |
|---|---|
| 运行 Node 脚本 | `node -e "console.log(1+1)"` |
| 安装 npm 包 | `npm install lodash` |
| 执行 CLI 工具 | `npx eslint src` |
| 读写容器文件 | `node.write` / `node.read` |
| 运行 package.json 脚本 | `npm run build` |

一切都在浏览器标签页里完成，不需要服务器。

## 工具

| 工具 | 作用 |
|---|---|
| `node.exec` | 在容器里执行 shell / node / npm 命令 |
| `node.write` | 写文件到容器虚拟文件系统（如 `/project/app.js`） |
| `node.read` | 读容器里的文件 |

工具标记 `cache`（不需要 Linux 沙箱），但首次使用会下载 WebContainer 运行时。

## 工作原理

- **WASM 操作系统**：WebContainer 在浏览器里跑一个精简的 Node.js 环境，基于 WebAssembly
- **虚拟文件系统（VFS）**：容器有自己的文件系统，路径以 `/` 开头，独立于浏览器工作区（OPFS）
- **跨域隔离**：依赖 `SharedArrayBuffer`，需要 COOP/COEP 响应头——Ha 根目录的 `serviceWorker.js` 会自动注入
- **单实例**：一个页面只能启动一个 WebContainer，所有 `node.*` 工具共享它
- **懒加载**：API 从 CDN 按需加载，不用时不下载

## 运行条件

| 条件 | 说明 |
|---|---|
| HTTPS 或 localhost | 生产环境必须 HTTPS，`file://` 打不开 |
| 跨域隔离生效 | 页面需有 COOP/COEP（Ha 已配置） |
| 现代浏览器 | Chromium 支持最好；Firefox / Safari 部分支持 |
| 网络 | 首次 boot 需下载运行时；npm install 需访问 npm registry |

## 工作方式示例

```
写一个 Node 脚本计算斐波那契数列前 10 项并运行
```

Agent 会：
1. `node.write` 把脚本写入 `/project/fib.js`
2. `node.exec` 执行 `node /project/fib.js`
3. 把输出回灌，给出结论

## 与 Linux 沙箱的区别

| | Node 运行器 | Linux 沙箱 |
|---|---|---|
| 环境 | Node.js 运行时 | 完整 Debian / Alpine |
| 启动 | 首次较慢，之后快 | 每次启动慢（拉镜像） |
| 适合 | JS/TS、npm、前端工具链 | shell 脚本、非 Node 工具、系统级操作 |
| 命令 | node / npm / npx / sh | 任意 shell 命令 |

两者独立：Node 运行器的 VFS 与 Linux 沙箱的 `/data` 不是同一个文件系统。

## 限制与注意

- **单实例**：不能同时开多个容器；`node.exec` 命令串行执行
- **原生模块**：默认禁用 native addons，包需有 JS/wasm 实现
- **网络出站**：npm install 走浏览器 fetch，受 CORS 约束
- **首次启动**：boot 上限 90 秒，命令上限 120 秒；低配设备可能较慢
- **失败降级**：如果运行时加载失败（网络/CORS/隔离未生效），工具返回明确错误，不影响其他功能

::: tip 开源免费
WebContainer 官方明确"开源项目永久免费"。Ha 是 MIT 开源项目，可直接使用。商业闭源场景需查看 StackBlitz 的授权政策。
:::
