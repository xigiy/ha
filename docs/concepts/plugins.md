# 插件系统（v2）

参考"一切皆插件"设计，让插件为 Agent 贡献能力。插件运行在无同源权限的 iframe 里，通过 postMessage RPC 调用宿主 API。

## 能做什么

- **注册工具**：`Harness.tools.register({ name, description, parameters })`，Agent 调用时通过 `HarnessPlugin.onToolCall(name, args)` 回调插件执行
- **事件总线**：`Harness.events.emit/subscribe`，插件间与宿主协作
- **UI 能力**：浮窗、停靠按钮、toast
- **存储**：声明 `storage` 权限后使用本地存储

## 权限

插件需显式声明权限，宿主按权限放行：

| 权限 | 说明 |
|---|---|
| `storage` | 本地存储 |
| `fs:read` / `fs:write` | 读写工作区 |
| `clipboard` | 剪贴板 |
| `notify` | 通知 |
| `agent` | 调用 Agent |
| `tools` | 注册工具 |
| `events` | 事件总线 |

最小权限原则：只申请功能所需的权限。

## 安装与管理

`设置 → 插件`：

- **搜索框**：按名称 / 说明 / 分类 / 权限过滤
- **已安装**：管理启用 / 停用 / 删除；导入 `.zip`
- **能力市场**：一键安装示例插件
  - 计算器工具（注册 `calculator`）
  - 快速笔记（storage）
  - HTTP 请求器（注册 `http_get`）

未启用的自定义插件只能**试用 30 秒**，试用期禁止写入工作区，存储仅在内存。

## 可逆效应

插件停止时，它注册的工具、事件订阅会自动撤销，不留残留。这是"一切皆插件"设计的关键——插件卸载时贡献的一切随之消失。

## 开发一个插件

插件是单文件 HTML（或含 `plugin.json` 的 zip）。最小骨架：

```html
<!doctype html>
<html><body>
<script>
window.HarnessPlugin = {
  onToolCall: async (name, args) => {
    if (name === 'hello') return { text: 'Hello ' + (args.who || 'Ha') };
  }
};
window.Harness.tools.register({
  name: 'hello',
  description: 'Greet someone',
  parameters: {
    type: 'object',
    properties: { who: { type: 'string', description: 'name to greet' } },
    required: ['who']
  }
});
</script>
</body></html>
```

保存为 `.zip`（或单文件 HTML）后在设置里导入、启用。Agent 就能调用 `hello` 工具了。

## 事件总线示例

```js
// 订阅宿主事件
Harness.events.on('session:change', (payload) => { /* ... */ });
// 发出事件
Harness.events.emit('myplugin:ready', { version: '1.0' });
```

## 与 Skills 的区别

| | 插件 | Skill |
|---|---|---|
| 形态 | 单文件 HTML + JS | prompt 片段（SKILL.md） |
| 作用 | 注册工具、UI、事件 | 注入专门提示词 |
| 触发 | 启用后常驻 | 输入 `/名称` |
| 位置 | 设置 → 插件 | 设置 → 扩展 → Skills |

内置 Skills（web-builder、data-analysis、doc-writer、code-review、plugin-dev）不可删除，详见 [设置全解](../guide/settings.md)。

## 特殊插件：Linux 沙箱

::: tip
完整 Linux 沙箱属于"特殊插件"——它需要主线程运行与根目录 Service Worker（COOP/COEP），不走普通插件 iframe。当前是内置能力，后续会进一步插件化剥离。
:::
