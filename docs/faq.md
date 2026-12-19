# 常见问题

## 基础

### Ha 需要安装吗？
不需要。纯前端网页，打开 [应用地址](https://xigiy.github.io/ha/harness/agent.html) 即用。也可以 [自己部署](./deploy/local.md)。

### Ha 是什么意思？
多重含义：**Harness Anywhere**（把 Agent 框架带到任何地方）、**Harness Agent**、**High Abilities**（高能力）。取「Ha」这个简短、好记、带点拟声感的缩写。

### 数据会上传到服务器吗？
核心逻辑都在浏览器里跑。工作区文件存在本地 OPFS，不上传。但**模型请求会发给你配置的模型提供商**（或保底网关），联网搜索、VM 镜像也走外部服务。敏感内容请注意。

### 出 bug 或想提建议？
去 [GitHub 仓库](https://github.com/xigiy/ha) 提 issue。

## 模型与保底

### 不填 API key 真的能用吗？
能。保底模式接入三家免费网关，无需 key。但有限流、任务范围限制（单文件 / 问答），且随时可能中断。重任务建议配置自己的 key。

### 保底模式的限流是多少？
本地 150 次/小时；各网关有自己的服务端限流（如 OVH 约 2 次/分/IP/模型）。某家 429 会自动切下一家，三家都限流才停止。

### 提示"当前无可用模型，请配置 API key"？
说明保底网关初始化失败（网络 / CORS / 列表为空）。检查网络，或直接在 `设置 → 模型` 填入自己的 key。

### 支持哪些模型？
任何 OpenAI 兼容的 Chat Completions 端点（需支持 function calling）。设置 → 模型里添加提供商即可。

### 填了 key 后保底标签还在？
刷新一下。检测到有效 key 或本地模型后会自动退出保底模式，标签消失。

## 文件与工作区

### 文件存在哪里？会丢吗？
存在浏览器 OPFS，按会话隔离。刷新不丢，但**清除站点数据 / 浏览器缓存会删除**。重要文件请用编辑器「下载」按钮保存到本地。

### 怎么把文件传给 Agent？
两种：让 Agent 用 `fs.write` 创建；或在编辑器里直接写。工作区是共享的。

### 怎么导出所有数据？
侧边栏底部「导出全部」把所有会话导出为 JSON；「导入会话」可恢复。

### 工作区和 Linux 沙箱的文件是同一份吗？
不是。两者独立。用 `sandbox.hydrate` 把工作区文件送进沙箱 `/data`，产物需读回再写工作区。详见 [终端与沙箱](./guide/sandbox.md)。

## 运行环境

### 为什么虚拟机启动很慢？
首次启动要下载系统镜像（上百 MB）并写入本地缓存。后续会快。低配设备可在设置里切换到 Alpine 镜像。

### VM 起不来 / 显示 DEGRADED？
- 确认用 https 或 localhost 打开（不是 file://）
- 确认 Service Worker 已注册（跨域隔离 COOP/COEP 生效）
- 低配设备关掉其他标签页，或换 Alpine 镜像

### 能离线用吗？
界面和大部分工具由 `offline-sw.js` 缓存，可离线打开。联网搜索、免费模型、VM 镜像仍需网络。

### 手机能用吗？
能。手机端做了专门优化：全屏编辑器、「⋯」菜单收纳次要操作、底部导航常驻、代码块可折叠。

## 功能

### 怎么让 Agent 记住项目背景？
在工作区写 `AGENTS.md`（项目约定）或 `memory/` 目录下的笔记，系统提示词会自动加载。详见 [提示词与记忆](./guide/prompt-memory.md)。

### 怎么搜索历史对话？
`Ctrl/Cmd + K` 打开会话列表并聚焦搜索框，按标题和消息内容过滤。

### 怎么让 Agent 自动验收结果？
`设置 → 工具` 开启「模型说完成后自动验证」并填预期文件名。详见 [Agent 运行循环](./concepts/agent-loop.md)。

### Agent 能在浏览器里跑 npm / Node 代码吗？
能。Node 运行器（WebContainer）提供浏览器内的 Node.js 环境，可执行 `node` / `npm` / `npx` 命令、安装 npm 包、跑 CLI 工具。详见 [Node 运行器](./concepts/node-runtime.md)。注意首次启动需下载运行时，且需要跨域隔离（Ha 已配置）。

### Agent 能帮我提交代码和部署吗？
能。GitHub 工具让 Agent 拉取仓库文件、把工作区改动一次提交、触发部署工作流。在 `设置 → 部署` 填 token 和仓库即可。详见 [GitHub 与部署](./concepts/github-tools.md)。

### Node 运行器和 Linux 沙箱有什么区别？
Node 运行器是轻量 Node.js 环境（适合 JS/TS、npm、前端工具链），Linux 沙箱是完整 Debian/Alpine（适合 shell 脚本、系统级操作）。两者文件系统独立。

### 什么是 Skill？怎么触发？
Skill 是一段专门提示词。输入 `/web-builder`、`/code-review` 等触发。内置 5 个，详见 [设置全解](./guide/settings.md)。

### 插件和 Skill 有什么区别？
插件是 HTML+JS（注册工具、UI、事件），Skill 是 prompt 片段（注入提示词）。详见 [插件系统](./concepts/plugins.md)。

### 上下文满了怎么办？
约 78% 时自动压缩，保留最近消息，可「撤销压缩」。也可在 `设置 → 用量` 手动压缩。
