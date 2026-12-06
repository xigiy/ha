# 引用的开源软件与声明

Ha 项目自身的代码采用 [MIT 协议](./LICENSE)，版权归 Starfield Technology Together (STA) 所有，并包含 xigiy 的贡献。

本项目在实现中使用了以下第三方开源软件。它们各自保留原有协议与版权声明，本项目对其不作任何权利主张。

| 软件 | 用途 | 协议 | 来源 |
|---|---|---|---|
| [CodeMirror 6](https://codemirror.net/) | 代码编辑器 | MIT | `harness/vendor/cm6.js` |
| [Pyodide](https://pyodide.org/) | 浏览器内 Python 运行时 | MPL-2.0 | `harness/vendor/pyodide/` |
| [SQL.js](https://sql.js.org/) | 浏览器内 SQLite | MIT | `harness/vendor/sqljs/` |
| [Fengari](https://fengari.io/) | 浏览器内 Lua 运行时 | MIT | `harness/vendor/fengari/` |
| [TypeScript](https://www.typescriptlang.org/) | 类型检查（按需从 CDN 加载） | Apache-2.0 | `harness/libs.js` |

此外，项目的部分功能依赖以下外部服务（非本项目代码，非捆绑分发）：

- **CheerpX**（LeaningTech）— 浏览器内 Linux 虚拟机引擎
- **WebVM 磁盘镜像**（`disks.webvm.io`）— 虚拟机系统镜像
- **免费模型网关** — OVHcloud AI Endpoints、Pollinations、AI Tools，仅作为可选用例接入

各服务的可用性、条款与数据政策由其提供方负责。

> 若某项的协议标注有误或需要补充，请通过 issue 告知，我们会及时更正。

---

## 免责声明

**软件按"现状"提供，不作任何明示或暗示的保证。**

1. 本项目为实验性 / 个人用途作品，作者与贡献者不对使用本项目造成的任何损失、数据丢失、费用支出、服务中断或其他后果承担责任。
2. 项目中的"保底模式"接入第三方免费模型网关。这些服务可能变更、限流或停止，本项目不保证其长期可用，也不对其输出内容负责。
3. 通过本项目执行的命令、代码、网络请求均在用户自己的浏览器与设备上运行。请自行判断任务安全性，不要运行来源不明或破坏性的指令。
4. 用户在使用中产生的内容与数据主要保存在本地浏览器（OPFS / localStorage）。清除站点数据或浏览器缓存可能导致数据丢失，请自行备份重要内容。
5. 若你将本项目用于商业用途或再分发，请自行确认所引用的第三方软件（见上表）的协议要求，并遵守相应义务。

使用本软件即表示你已阅读并理解以上声明。
