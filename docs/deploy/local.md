# 本地部署

## 方式一：直接打开静态站点

Ha 本体是**纯静态页面**，不需要构建。最简单的方式是用任意静态服务器：

```bash
# 进入仓库根目录
cd ha

# Python 静态服务器
python3 -m http.server 8080

# 或 Node（需 npx）
npx serve .
```

然后打开：

```
http://localhost:8080/harness/agent.html
```

::: tip
`http://localhost` 属于安全上下文，Service Worker 会注册并注入 COOP/COEP，Linux 沙箱通常可用。若 VM 启动失败，检查浏览器是否支持跨域隔离。
:::

## 方式二：本地跑文档站

文档用 VitePress，需要 Node.js 20+ 和 pnpm：

```bash
# 安装依赖
pnpm install

# 启动文档开发服务器
pnpm docs:dev
```

打开终端提示的地址（默认 `http://localhost:5173/ha/`）。修改 `docs/` 下的 Markdown 会热更新。

```bash
# 构建静态文档
pnpm docs:build
# 产物在 docs/.vitepress/dist
```

## 项目结构

```text
ha/
├── harness/                 # Ha 应用主体
│   ├── agent.html           # 入口页
│   └── ...                  # JS 模块与 vendor 库
├── docs/                    # VitePress 文档站
│   ├── .vitepress/          # 配置与主题
│   └── **/*.md              # 文档内容
├── serviceWorker.js         # 注入 COOP/COEP（VM 必需）
├── index.html               # 产品主页
├── package.json
└── .github/workflows/deploy.yml
```

## 常见问题

**Q：本地 VM 起不来？**
A：确认用 http://localhost 或 https 打开（不是 file://），且浏览器支持 SharedArrayBuffer。

**Q：pnpm install 报 esbuild 脚本被拦？**
A：项目 `package.json` 已配置 `pnpm.onlyBuiltDependencies: ["esbuild"]`，正常安装即可。

**Q：改了文档没生效？**
A：`docs:dev` 会热更新；如果看的是线上，需要等 GitHub Actions 部署完成。
