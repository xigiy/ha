# 工作区与文件

## 文件存在哪里

每个会话拥有**独立隔离**的工作区，位于浏览器 OPFS（Origin Private File System）。刷新不丢失，但**清除站点数据会删除文件**——重要文件请用编辑器「下载」按钮保存。

## 文件操作

Agent 通过以下工具操作工作区：

| 工具 | 作用 |
|---|---|
| `fs.read` / `fs.write` | 读写文本 |
| `fs.list` / `fs.glob` / `fs.grep` | 列出、匹配、搜索 |
| `fs.edit` | 局部替换 |
| `fs.rename` / `fs.mkdir` / `fs.delete` | 重命名、建目录、删除 |

## 导入 / 导出

侧边栏提供「导出全部」（所有会话导出为 JSON）和「导入会话」。

## 与沙箱的关系

工作区和 Linux 沙箱是**两个独立文件系统**。用 `sandbox.hydrate` 把工作区文件送进沙箱 `/data`；产物需读回再写入工作区。详见 [终端与 Linux 沙箱](./sandbox.md)。
