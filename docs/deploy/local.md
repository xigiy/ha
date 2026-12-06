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

## 方式三：本地完整预览（含 docs 路径）

`docs:dev` 直接在 `/ha/docs/` 下提供文档，但如果你想验证**和线上完全一致的目录结构**（主页 `/`、应用 `/harness/`、文档 `/docs/`），可以本地构建后模拟：

```bash
# 构建文档
pnpm docs:build

# 手动合并到 _site（用你喜欢的命令）
mkdir -p _site
cp -r index.html favicon.svg harness serviceWorker.js _site/
mkdir -p _site/docs
cp -r docs/.vitepress/dist/* _site/docs/

# 但注意：VitePress 的 base 是 '/ha/docs/'，本地若无 '/ha' 前缀资源会 404
# 所以本地完整预览需把 _site 放在一个 ha/ 子目录下：
mkdir -p /tmp/preview/ha
cp -r _site/* /tmp/preview/ha/
cd /tmp/preview && python3 -m http.server 8080
# 打开 http://localhost:8080/ha/docs/
```

日常改文档用 `pnpm docs:dev` 足够，这个完整预览主要用于排查路径问题。

## 改代码后的本地测试

| 改动位置 | 本地验证方式 |
|---|---|
| `harness/*.js` / `agent.html` | 静态服务器刷新 `http://localhost:8080/harness/agent.html` |
| `docs/**/*.md` | `pnpm docs:dev` 热更新 |
| `docs/.vitepress/config.mts` | 需重启 `docs:dev` |
| `.github/workflows/deploy.yml` | 只能推到 GitHub 看 Actions 结果 |

> 浏览器可能缓存 Service Worker 里的旧脚本。改了 harness 代码看不到变化时，**强制刷新**（Ctrl+Shift+R）或清站点数据。

## 常见问题

**Q：本地 VM 起不来？**
A：确认用 http://localhost 或 https 打开（不是 file://），且浏览器支持 SharedArrayBuffer。跨域隔离失效时 CheerpX 无法启动。

**Q：pnpm install 报 esbuild 脚本被拦？**
A：项目 `package.json` 已配置 `pnpm.onlyBuiltDependencies: ["esbuild"]`，正常安装即可。若仍提示，运行 `pnpm approve-builds` 选择 esbuild。

**Q：改了文档没生效？**
A：`docs:dev` 会热更新；改配置需重启；看线上则需等 GitHub Actions 部署完成。

**Q：为什么 docs:dev 打开是 404？**
A：因为 `base` 是 `/ha/docs/`，开发服务器地址是 `http://localhost:5173/ha/docs/`，不是根路径。

**Q：没有 pnpm 能用 npm 吗？**
A：可以，但项目锁文件是 `pnpm-lock.yaml`。npm 用户删掉它后 `npm install`，再手动建等价的 scripts（见 package.json）。推荐用 pnpm 保持一致。
