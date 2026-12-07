---
layout: home

hero:
  name: "Ha"
  text: "Harness Anywhere"
  tagline: 浏览器里的 AI 编程 Agent — 无需安装、无需服务器、无需 key
  image:
    src: /favicon.svg
    alt: Ha
  actions:
    - theme: brand
      text: 快速开始
      link: /guide/quickstart
    - theme: alt
      text: 启动应用
      link: /harness/agent.html

features:
  - icon: ⚙️
    title: Agent 运行框架
    details: 思考—调用工具—观察结果的循环，支持中止、上下文压缩、结果验证与子代理。
  - icon: 📁
    title: 持久化工作区
    details: 每个会话独立隔离的文件空间，刷新不丢失，可预览、编辑、下载。
  - icon: 🐧
    title: Linux 沙箱
    details: 需要时启动真实 Debian 系统，运行 shell 命令、编译代码。
  - icon: ⚡
    title: 轻量运行器
    details: SQLite、Lua、Python、JS 即开即用，无需启动虚拟机。
  - icon: ✨
    title: 保底模式
    details: 没有 key 也能用，三家免费网关自动轮换，一家限流就切下一家。
  - icon: 🧩
    title: 插件系统
    details: 插件可注册工具、参与事件总线，还能从能力市场一键安装。
---

## Ha 是什么

Ha 把大模型接到一整套工具上，让模型能在浏览器里读写文件、联网搜索、执行代码、启动 Linux 虚拟机，并把成果保存在本地。

- **无需安装**：打开网页即用
- **无需服务器**：全部在浏览器里运行
- **无需 key**：内置免费保底模式

## Ha 的三重含义

- **Harness Anywhere** — 把 Agent 运行框架带到任何地方，浏览器就是运行平台
- **Harness Agent** — 一个真正能驱动工具干活的智能体，不只聊天
- **High Abilities** — 文件、联网、代码执行、虚拟机、插件，能力持续扩展

## 核心特性

| 特性 | 说明 |
|---|---|
| Agent 循环 | 思考 → 工具 → 观察，支持中止、上下文压缩、结果验证、子代理 |
| 持久化工作区 | 每会话独立 OPFS，刷新不丢，可预览编辑下载 |
| 多层执行 | 缓存工具（快）→ WASM 运行器（秒开）→ Node 运行器（npm/CLI）→ Linux 沙箱（完整） |
| 保底模式 | 无 key 可用，三家免费网关自动轮换 |
| 专业编辑器 | CodeMirror 6、类型检查、VSCode 主题与命令面板 |
| 插件生态 | 工具注册、事件总线、能力市场 |
| 多模式 | 常规 / 创造 / 伙伴，三种对话类型 |

## 从哪开始

| 你想做什么 | 去这里 |
|---|---|
| 第一次使用 | [快速开始](/guide/quickstart) |
| 选哪种模式 | [三种模式](/guide/modes) |
| 了解界面 | [界面导览](/guide/interface) |
| 写 / 改文件 | [工作区与文件](/guide/workspace)、[编辑器](/guide/editor) |
| 跑命令 / 编译 | [终端与 Linux 沙箱](/guide/sandbox) |
| 联网查资料 | [联网搜索](/guide/search) |
| 让 Agent 记住背景 | [提示词与记忆](/guide/prompt-memory) |
| 键盘操作 | [快捷键](/guide/shortcuts) |
| 搞懂每个设置 | [设置全解](/guide/settings) |
| 自己部署 | [本地部署](/deploy/local)、[Fork 部署](/deploy/fork) |
| 了解原理 | [Agent 运行循环](/concepts/agent-loop)、[工具系统](/concepts/tools) |
| 常见问题 | [FAQ](/faq) |
