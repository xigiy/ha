# 设置全解

设置抽屉有 12 个分组。这篇逐个说明每组的用途。

## 模型（model）

- **提供商**：添加 OpenAI 兼容的 Base URL + API Key，每个提供商独立保存
- **模型库**：从提供商拉取模型列表，勾选启用；点「…」单独调参（推理强度、温度等）
- 旧版单模型配置已隐藏，新配置以提供商 + 模型库为准

## 模式（modes）

新建常规 / 创造 / 伙伴对话。详见 [三种模式](./modes.md)。

## 提示词（prompt）

- 追加到系统提示词
- SOUL.md / AGENTS.md 编辑与状态
- 自动记忆加载开关

详见 [提示词与记忆](./prompt-memory.md)。

## 伙伴（partner）

伙伴模式的人格提示词与基础工具说明。详见 [三种模式](./modes.md)。

## 环境（env）

- **系统镜像**：Debian Buster / Alpine，或自定义 ext2 地址（wss / https）。Alpine 更小更快，但没有 bash/apt，shell 自动回退 `/bin/sh`。修改后**刷新生效**。
- **联网搜索**：服务、API Key、SearXNG 实例。详见 [联网搜索](./search.md)。

## 工具（tools）

- **工具调用权限**：总开关「每次询问」+ 始终允许 / 始终拒绝列表（工具名前缀，逗号分隔）
  - 优先级：始终拒绝 > 始终允许 > 询问/直接执行
- **轻量运行器**：打开 SQLite/Lua/Python 运行器面板
- **工具包**：勾选启用哪些工具包
- **工具**：单个工具开关列表，带 sandbox/cache 标记
- **依赖自检**：运行检查，看所需资源是否就绪

详见 [工具系统](../concepts/tools.md)。

## 工具函数（custom）

自定义 JS 函数作为工具。代码在浏览器执行、**跳过 VM**，请只运行可信代码。提供「添加 Bing 搜索示例」。

## 扩展（ext）

- **MCP 服务器**：名称、URL（Streamable HTTP）、Token（可选）。添加后可把 MCP 的工具接入。
- **Skills**：导入 `.zip`（含 SKILL.md + 可选 tools.js），输入 `/名称` 触发。

详见 [插件系统](../concepts/plugins.md) 与下方 Skills 说明。

## 插件（plugins）

搜索框 + 「已安装 / 能力市场」两栏；导入 `.zip`、安装示例插件。详见 [插件系统](../concepts/plugins.md)。

## 用量（usage）

- 本会话 / 累计 tokens、运行次数、预估费用
- 输入 / 输出价格（USD / 1M tokens）
- 上下文用量与压缩按钮（约 78% 自动压缩）
- 重置本会话 / 全部

## 外观（look）

- 4 套内置主题（Ha 默认青绿、Trae 紫、午夜蓝、浅色）
- 自定义颜色（强调色 / 背景 / 文字）
- 主题分享码导出 / 导入
- VSCode 主题 JSON 导入
- 编辑器快捷键说明
- 音效开关、详情卡片开关

详见 [主题](../concepts/themes.md)。

## 关于（about）

协议、引用的开源软件、免责声明。

## 内置 Skills

`设置 → 扩展 → Skills` 里内置 5 个（不可删除）：

| 名称 | 作用 |
|---|---|
| `web-builder` | 从零构建精致网页 / 单页应用 |
| `data-analysis` | 分析工作区数据，计算指标 |
| `doc-writer` | 写结构化技术文档 |
| `code-review` | 审查代码（正确性、安全、性能） |
| `plugin-dev` | 开发 Ha 单文件插件 |

输入 `/web-builder` 即可触发对应技能，把专门的提示词注入当前对话。
