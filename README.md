# Ha · Harness Anywhere

> 一个跑在浏览器里的 AI 编程 Agent。不需要安装、不需要服务器，打开网页就能用。
> 可以给它配自己的 API key，也可以用内置的免费"保底模式"直接开始。

| 入口 | 地址 |
|---|---|
| 🏠 产品主页 | https://xigiy.github.io/ha/ |
| 🚀 Ha 应用 | https://xigiy.github.io/ha/harness/agent.html |
| 📖 使用文档 | https://xigiy.github.io/ha/docs/ |

---

## 这是什么

Ha 是一个 **Agent Harness**（智能体运行框架）的前端实现。它把大模型接到一整套工具上，让模型能在浏览器里读写文件、联网搜索、跑代码、开 Linux 虚拟机，并且能保存工作成果。

名字有 **三重含义**：Harness Anywhere（把框架带到任何地方）、Harness Agent、High Abilities（高能力）。

Ha 主体在本仓库。Linux 沙箱能力（CheerpX 引擎与系统镜像）通过外部服务提供，后续会进一步插件化剥离。

仓库根目录 `index.html` 是产品介绍页，应用入口是 `harness/agent.html`，文档站在 `docs/`（VitePress 构建）。

---

## 核心能力

### Agent 运行框架

- **ReAct 循环**：思考 → 调用工具 → 观察结果，循环直到给出最终答案
- **步数上限 / 中止信号**：防止无限循环，可随时手动停止
- **审批回调**：工具调用可配置允许 / 拒绝 / 每次询问
- **事件流**：逐步渲染思考、工具调用、结果
- **上下文压缩**：对话过长时自动摘要压缩，保留最近消息，支持撤销压缩
- **结果验证（可选）**：任务结束后检查预期文件是否产出，失败则把错误回灌给模型继续修

### 工具系统（30+）

工具按"包"分组，可在设置里开关：

| 工具包 | 代表工具 | 说明 |
|---|---|---|
| 核心文件与计划 | `fs.read/write/edit/glob/grep`、`plan.update`、`typecheck` | 浏览器内持久化工作区（OPFS），每个会话独立隔离 |
| 联网检索 | `web.search`、`web.fetch` | 联网查资料 |
| 轻量运行器 | `wasm.sqlite`、`wasm.lua`、`wasm.python`、`js.exec` | 无需启动虚拟机的快速执行；`js.exec` 在 Web Worker 里跑 JS，可用 `fetch` |
| Linux 沙箱 | `sandbox.hydrate/exec/list` | 完整的 Debian / Alpine 虚拟机，可跑真实 shell 命令 |
| Node 运行器 | `node.exec/write/read` | 浏览器内 Node.js（WebContainer），可跑 npm / CLI 工具 |
| GitHub 与部署 | `github.pull/commit/deploy/status` | 拉取仓库文件、一次提交多文件、触发部署工作流 |
| 集成与编排 | `subagent.run`、`browser.inspect`、`plugin.package` | 子代理、页面结构检查、插件打包 |

还支持 **MCP 工具**、**自定义工具**（运行时热加载）和 **插件贡献的工具**。

### 模型接入

统一的 Provider 接口，三种来源：

- **byok**（Bring Your Own Key）：填自己的 OpenAI 兼容 API
- **fallback**：内置的免费保底模式（见下）
- **local**：本地模型接口已预留

### 保底模式（无需 key）

没有配置任何模型时自动进入。三家免费网关**轮流使用**，一家限流就自动切下一家，全部限流才停止：

| 顺序 | 网关 | Key | 特点 |
|---|---|---|---|
| 1 | OVHcloud | 免 | DeepSeek 模型，支持工具调用 |
| 2 | Pollinations | 免 | 支持工具调用，限额宽松 |
| 3 | AI Tools | 公共演示 key | 仅纯文本，单次输出上限 1024 token |

- 本地滑动窗口 150 次/小时；HTTP 429 立即切换网关，不重试
- 中断时保留工作区已写入的改动，提示"已完成部分保留，可继续"
- 页面顶部常驻"保底模式"标签，显示当前网关
- 随时可点"填入 API key"退出保底模式

> 免费网关由第三方提供，稳定性和额度以其政策为准。

### 代码编辑器

- 基于 **CodeMirror 6**，手机端全屏、桌面端宽抽屉
- 文件树、新建 / 保存 / 下载 / 预览
- **类型检查**（JS / TS，基于 TypeScript 编译器）
- **VSCode 兼容**：可导入 VSCode 颜色主题 JSON、命令面板（`Ctrl+Shift+P`）、快速打开文件（`Ctrl+P`）
- AI 修改当前文件、选中区域或整文件

### 插件系统（v2）

参考"一切皆插件"的设计，插件可以：

- 通过 `Harness.tools.register()` 给 Agent **注册工具**
- 通过事件总线与其他插件 / 宿主协作
- 在内置"能力市场"里一键安装示例插件（计算器、笔记、HTTP 请求器）
- 按名称 / 说明 / 分类 / 权限搜索

插件运行在无同源权限的 iframe 中，通过 postMessage RPC 调用宿主 API，权限需显式声明。

### 外观

- 内置 4 套主题：Ha 默认（青绿）、Trae（紫）、午夜蓝、浅色
- 支持自定义颜色、主题分享码导入导出
- 支持导入 VSCode 主题 JSON

---

## 快速开始

1. 打开 https://xigiy.github.io/ha/harness/agent.html
2. 首次进入会看到保底模式说明，点"知道了"即可
3. 在输入框描述任务，例如"写一个 hello.html，内容是一句问候"
4. Agent 会自动调用工具完成，文件保存在浏览器工作区里

**想用自己的模型？** 设置 → 模型 → 添加 OpenAI 兼容的提供商和密钥，填好后保底模式自动退出。

---

## 快捷键

| 快捷键 | 作用 |
|---|---|
| `Enter` | 发送消息 |
| `Shift+Enter` | 输入框换行 |
| `Ctrl/Cmd + Shift + P` | 编辑器命令面板 |
| `Ctrl/Cmd + P` | 编辑器快速打开文件 |
| `Ctrl/Cmd + K` | 打开会话列表并搜索 |
| `Ctrl/Cmd + N` | 新建对话 |
| `Ctrl/Cmd + /` 或 `L` | 聚焦输入框 |
| 编辑器内 `Ctrl/Cmd + S` | 保存文件 |
| 编辑器内 `Ctrl/Cmd + Enter` | 预览文件 |

---

## 本地运行

本仓库是**纯静态站点**，不需要构建。任意静态服务器即可：

```bash
cd ha
python3 -m http.server 8080
# 打开 http://localhost:8080/harness/agent.html
```

> 注意：Linux 沙箱（CheerpX）需要跨域隔离（COOP/COEP）。仓库根目录的 `serviceWorker.js` 会在支持的环境下自动注入这些响应头。本地 `http://localhost` 属于安全上下文，通常可用。

文档站用 VitePress，需 Node.js 20+ 与 pnpm：

```bash
pnpm install
pnpm docs:dev     # 本地文档，打开 http://localhost:5173/ha/docs/
pnpm docs:build   # 构建，产物在 docs/.vitepress/dist
```

详见 [本地部署文档](https://xigiy.github.io/ha/docs/deploy/local)。

---

## 部署

仓库自带 GitHub Actions 工作流 `.github/workflows/deploy.yml`，推送到 `main` 分支会**自动部署**到 GitHub Pages，也可手动触发（workflow_dispatch）。

工作流流程：安装 pnpm → 构建 VitePress 文档 → 把「主页 + harness + 构建后的 docs/」合并到 `_site/` → 发布到 Pages。

Pages 设置：`build_type = workflow`，地址 `https://xigiy.github.io/ha/`。Fork 部署教程见 [文档](https://xigiy.github.io/ha/docs/deploy/fork)（含 base 路径、自定义域名、同步上游）。

---

## 目录结构

```
ha/
├── index.html               # 产品主页（亮色 STA 风格）
├── favicon.svg
├── harness/                 # Ha 应用主体（入口 agent.html）
│   ├── agent.html           # 主界面
│   ├── agent.js             # Harness 循环 + 工具定义 + 工作区（OPFS）
│   ├── provider.js          # Provider 抽象（OpenAI 兼容）
│   ├── fallback.js          # 保底模式：三网关轮换 + 限流
│   ├── models.js            # 模型 / 保底模式状态管理
│   ├── plugins.js           # 插件系统 v2 + 能力市场
│   ├── vm-main.js           # Linux 沙箱主线程封装（CheerpX）
│   ├── node-runtime.js      # Node 运行器（WebContainer，懒加载）
│   ├── config.js            # 虚拟机引擎 / 镜像端点
│   ├── editor.js / vscode.js / tscheck.js
│   ├── web.js / wasm.js / js-exec.js / js-worker.js
│   ├── browserpod.js / browser-tools.js
│   ├── libs.js              # CDN 库懒加载器
│   ├── offline-sw.js        # 离线缓存 Service Worker
│   └── vendor/              # CodeMirror、Pyodide、SQL.js、Fengari 等
├── docs/                    # VitePress 文档站
│   ├── .vitepress/          # 配置与亮色主题
│   ├── public/favicon.svg
│   └── **/*.md              # 文档内容（20 页）
├── serviceWorker.js         # 注入 COOP/COEP，实现跨域隔离（VM 必需）
├── package.json             # docs:dev / docs:build 脚本
├── LICENSE / NOTICE.md
├── scrollbar.css
└── .github/workflows/deploy.yml
```

---

## 协议与声明

- **本项目代码**：[MIT License](./LICENSE) © 2026 Starfield Technology Together (STA)，含 xigiy 的贡献。
- **引用的开源软件**：CodeMirror、Pyodide、SQL.js、Fengari、TypeScript 等保留各自协议，清单见 [NOTICE.md](./NOTICE.md)。
- **免责声明**：软件按"现状"提供，无担保。完整免责声明见 [NOTICE.md](./NOTICE.md)，应用内"设置 → 关于"也可查看。

使用本软件即表示你已阅读并理解以上声明。

---

## 常见问题

**Q：为什么虚拟机启动很慢？**
A：首次启动要从 `disks.webvm.io` 拉取系统镜像（上百 MB），并写入浏览器本地缓存。后续启动会快很多。低配设备可能超时，可在设置里切换到 Alpine 镜像。

**Q：不填 key 真的能用吗？**
A：能。保底模式用第三方免费网关，无需 key。但有限流、任务范围限制（适合单文件修改和问答），且随时可能中断——重任务建议配置自己的 key。

**Q：文件存在哪里？会丢吗？**
A：存在浏览器的 OPFS（Origin Private File System）里，按会话隔离。清除浏览器站点数据会丢失，重要文件请用编辑器的"下载"按钮保存。

**Q：保底模式和旧仓库有什么关系？**
A：无运行关系。本仓库的虚拟机直接调用外部 CheerpX 引擎和 WebVM 镜像，不读取 `xigiy/webvm` 仓库的代码。

**Q：能不能离线用？**
A：界面和大部分工具由 `offline-sw.js` 缓存，可离线打开。联网搜索、免费模型、虚拟机镜像仍需网络。

---

## 致谢

- [WebVM / CheerpX](https://github.com/leaningtech/webvm) — 浏览器内的 Linux 虚拟机
- 免费网关提供方：OVHcloud AI Endpoints、Pollinations、AI Tools
- CodeMirror、Pyodide、SQL.js、Fengari 等开源项目

本仓库自身代码采用 MIT 协议，详见 [LICENSE](./LICENSE)。引用的第三方开源软件清单与免责声明详见 [NOTICE.md](./NOTICE.md)。
