# 常见问题

### Ha 需要安装吗？
不需要。纯前端网页，打开 [应用地址](https://xigiy.github.io/ha/harness/agent.html) 即用。

### 不填 API key 真的能用吗？
能。保底模式接入三家免费网关，无需 key。但有限流、任务范围限制，且随时可能中断。重任务建议配置自己的 key。

### 为什么虚拟机启动很慢？
首次启动要下载系统镜像（上百 MB）并写入本地缓存。后续会快。低配设备可在设置里切换到 Alpine 镜像。

### 文件存在哪里？会丢吗？
存在浏览器 OPFS，按会话隔离。清除站点数据或缓存会丢失。重要文件请用编辑器「下载」按钮保存。

### 能离线用吗？
界面和大部分工具由 `offline-sw.js` 缓存，可离线打开。联网搜索、免费模型、虚拟机镜像仍需网络。

### 支持哪些模型？
任何 OpenAI 兼容的 Chat Completions 端点（含 function calling）。设置 → 模型里添加。

### 保底模式的限流是多少？
本地 150 次/小时；各网关有自己的服务端限流。某家 429 会自动切下一家，三家都限流才停止。

### Ha 是什么意思？
多重含义：**Harness Anywhere**（随处可用）、**Harness Agent**、**High Abilities**（高能力）。名字取自"把 Agent 框架带到任何地方"。

### 出 bug 或想提建议？
去 [GitHub 仓库](https://github.com/xigiy/ha) 提 issue。
