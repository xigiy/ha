# 插件系统（v2）

Ha 的插件系统参考"一切皆插件"的设计，让插件能为 Agent 贡献能力。

## 能做什么

- **注册工具**：`Harness.tools.register({ name, description, parameters })`，Agent 调用时通过 `HarnessPlugin.onToolCall(name, args)` 回调插件执行
- **事件总线**：`Harness.events.emit/subscribe`，插件间与宿主协作
- **UI 能力**：浮窗、停靠按钮、toast 等
- **存储**：在声明 `storage` 权限后使用本地存储

插件运行在无同源权限的 iframe 中，通过 postMessage RPC 调用宿主 API。权限需显式声明。

## 权限

| 权限 | 说明 |
|---|---|
| `storage` | 本地存储 |
| `fs:read` / `fs:write` | 读写工作区 |
| `clipboard` | 剪贴板 |
| `notify` | 通知 |
| `agent` | 调用 Agent |
| `tools` | 注册工具 |
| `events` | 事件总线 |

## 安装

设置 → 插件：

- **已安装**：管理启用 / 停用 / 删除；支持导入 `.zip`
- **能力市场**：内置示例插件，一键安装
  - 计算器工具（注册 `calculator`）
  - 快速笔记（storage）
  - HTTP 请求器（注册 `http_get`）

顶部搜索框可按名称、说明、分类、权限过滤。

## 可逆效应

插件停止时，它注册的工具、事件订阅会自动撤销，不留残留。

## 开发一个插件

插件是单文件 HTML。最小骨架：

```html
<script>
window.HarnessPlugin = {
  onToolCall: async (name, args) => {
    if (name === 'hello') return { text: 'Hello ' + (args.who || 'Ha') };
  }
};
window.Harness.tools.register({
  name: 'hello',
  description: 'Greet someone',
  parameters: { type: 'object', properties: { who: { type: 'string' } } }
});
</script>
```

保存为 `.zip`（或单文件 HTML）后在设置里导入。未启用的自定义插件只能试用 30 秒，试用期禁止写入工作区。

> 注意：完整 Linux 沙箱属于"特殊插件"，需要主线程与根目录 Service Worker，不走普通插件 iframe。这部分后续会进一步插件化剥离。
