# 关于与声明

## Ha · Harness Anywhere

一个跑在浏览器里的 AI 编程 Agent。名字有多重含义：Harness Anywhere、Harness Agent、High Abilities。

## 项目背景

Ha 原本是 WebVM 项目的 Harness 部分。后来独立成仓库 `xigiy/ha`，核心代码（Agent 循环、工具、编辑器、主题、插件系统）全部重写与扩充。Linux 沙箱能力通过外部服务（CheerpX 引擎 + WebVM 系统镜像）提供，计划进一步插件化剥离。

- 产品主页与文档站：亮色 STA 风格
- 应用主体：多套主题（含亮色），详见 [主题与外观](./concepts/themes.md)
- 文档：VitePress，源码在 `docs/`

## 架构概览

```text
浏览器
├── 产品主页 (index.html)
├── 文档站 (docs/ → VitePress 构建)
└── 应用 (harness/)
    ├── Agent 循环 (agent.js)
    ├── Provider 抽象 (provider.js / models.js / fallback.js)
    ├── 工具系统 (fs / web / wasm / sandbox / subagent ...)
    ├── 编辑器 (CodeMirror 6 + vscode.js + tscheck.js)
    ├── 插件系统 (plugins.js)
    └── 工作区 (OPFS) + Service Worker (跨域隔离)
```

## 开源协议

本项目自身代码采用 [MIT License](https://github.com/xigiy/ha/blob/main/LICENSE)：

> Copyright (c) 2026 Starfield Technology Together (STA) / 星辉科技聚合体
> Contains contributions by xigiy.

## 引用的开源软件

| 软件 | 用途 | 协议 |
|---|---|---|
| CodeMirror 6 | 代码编辑器 | MIT |
| Pyodide | 浏览器内 Python | MPL-2.0 |
| SQL.js | 浏览器内 SQLite | MIT |
| Fengari | 浏览器内 Lua | MIT |
| TypeScript | 类型检查 | Apache-2.0 |
| VitePress | 文档站 | MIT |

部分功能依赖外部服务：CheerpX（LeaningTech）、WebVM 磁盘镜像、免费模型网关（OVHcloud / Pollinations / AI Tools）。各服务条款与数据政策由其提供方负责。

完整清单见 [NOTICE.md](https://github.com/xigiy/ha/blob/main/NOTICE.md)。

## 免责声明

**软件按"现状"提供，不作任何明示或暗示的保证。**

1. 本项目为实验性 / 个人用途作品，作者与贡献者不对使用造成的任何损失、数据丢失、费用支出、服务中断或其他后果承担责任。
2. 保底模式接入第三方免费网关，这些服务可能变更、限流或停止；本项目不保证其长期可用，也不对其输出内容负责。
3. 通过本项目执行的命令、代码、网络请求均在用户自己的浏览器与设备上运行，请自行判断安全性。
4. 用户产生的内容与数据主要保存在本地浏览器，清除站点数据或缓存可能导致丢失，请自行备份。
5. 若用于商业用途或再分发，请自行确认所引用第三方软件的协议要求并遵守相应义务。

使用本软件即表示你已阅读并理解以上声明。
