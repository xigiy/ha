# 插件系统（v2）

参考"一切皆插件"设计，让插件为 Agent 贡献能力。

## 能做什么

- **注册工具**：`Harness.tools.register()`，通过 `HarnessPlugin.onToolCall()` 执行
- **事件总线**：`Harness.events.emit/subscribe`
- **UI 能力**：浮窗、停靠按钮、toast
- **存储**：声明 `storage` 权限后使用本地存储

插件运行在无同源权限的 iframe，通过 postMessage RPC 调用宿主 API。

## 权限

`storage`、`fs:read`、`fs:write`、`clipboard`、`notify`、`agent`、`tools`、`events`。

## 安装

设置 → 插件：「已安装」管理启用/停用/删除；「能力市场」一键安装示例插件（计算器、快速笔记、HTTP 请求器）。搜索框可按名称/说明/分类/权限过滤。

## 可逆效应

插件停止时，注册的工具与事件订阅自动撤销。

## 最小示例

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

::: tip
完整 Linux 沙箱属于"特殊插件"，需要主线程与根目录 Service Worker，不走普通插件 iframe。
:::
