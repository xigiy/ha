# 联网搜索

Ha 的 `web.search` 和 `web.fetch` 让 Agent 突破知识截止，获取实时信息。

## 搜索服务

`设置 → 环境 → 联网搜索 → 服务`，可切换：

| 服务 | Key | 特点 |
|---|---|---|
| Jina | 免 | 阅读代理，适合读网页正文 |
| Tavily | 可选 | 免 Key 约 30 次/小时，效果较好 |
| SearXNG | 免 | 需自建实例，开启 JSON 与 CORS |
| Serper | 需 | Google 结果，需 API Key |
| DuckDuckGo | 免 | 即时答案，无需 Key |

## 搜索源

`web.search` 支持指定 source，不填则 auto：

| source | 说明 |
|---|---|
| `auto` | 按配置的服务自动选择，含免费兜底 |
| `wiki` | Wikipedia 搜索 |
| `hn` | Hacker News |
| `github` | GitHub 仓库搜索 |
| `stackoverflow` | Stack Overflow |
| `all` | 以上全部并发搜索 |

免费兜底顺序：**Tavily 免 Key → Wikipedia + Hacker News**（都返回 CORS 头，浏览器可直接用）。

## API Key 配置

`设置 → 环境 → 联网搜索 → API Key`：

- Tavily：`tvly-...`
- Serper：Serper key
- Jina：jina key（可选，提高额度）

留空也能用（走免费额度）。

## SearXNG 自建

填入实例地址（如 `https://search.example.com`），要求：

- 实例开启 JSON 格式输出
- 配置 CORS 允许你的站点来源

## 抓取网页

`web.fetch` 读取指定 URL 的内容。Jina 模式下会通过 `r.jina.ai` 代理读取正文，绕过多数页面的反爬。

## 在任务中使用

直接用自然语言让 Agent 搜索：

```
搜索一下 2026 年最新的 VitePress 版本，告诉我主要更新
```

Agent 会调用 `web.search`，按需指定 source，再把结果摘要进上下文。长网页全文会卸载到工作区文件，只在消息里留路径引用，避免污染上下文。

## 常见问题

**Q：搜索返回空？**
A：免费额度可能用尽。换个 source（如 wiki / hn），或配置 Tavily / Serper Key。

**Q：CORS 错误？**
A：SearXNG 实例需开 CORS；其他服务一般直接可用。

**Q：能搜中文吗？**
A：Wikipedia 支持按语言搜索，Tavily / Serper 也支持中文查询。
