# Fork 后部署到 GitHub Pages

本仓库已配置好 GitHub Actions，fork 后只需几步即可拥有自己的在线站点。

## 1. Fork 仓库

在 [GitHub 仓库页](https://github.com/xigiy/ha) 点右上角 **Fork**，选择你的账号。

## 2. 开启 GitHub Pages

进入你 fork 的仓库 → **Settings** → **Pages**：

- **Build and deployment → Source** 选择 **GitHub Actions**

不需要手动创建 Pages 分支，工作流会处理。

## 3. 触发部署

工作流在推送到 `main` 分支时自动运行，也可手动触发：

- **Actions** 标签 → 左侧选 **Deploy Ha Pages** → **Run workflow**

等待运行完成（通常几分钟）。

## 4. 访问

部署成功后地址是：

```
https://你的用户名.github.io/ha/
```

各页面：

| 页面 | 地址 |
|---|---|
| 产品主页 | `https://<用户名>.github.io/ha/` |
| Ha 应用 | `https://<用户名>.github.io/ha/harness/agent.html` |
| 文档站 | `https://<用户名>.github.io/ha/docs/` |

::: warning 注意 base 路径
仓库名决定 URL 路径。如果 fork 后改了仓库名（比如改成 `my-ha`），必须同步修改 `docs/.vitepress/config.mts` 里的 `base`：

```ts
base: '/my-ha/'
```

否则文档的资源路径会 404。产品主页和 harness 应用用相对路径，不受影响。
:::

## 部署工作流做了什么

`.github/workflows/deploy.yml` 的流程：

1. 检出代码，安装 Node.js 与 pnpm
2. `pnpm install` + `pnpm docs:build` 构建 VitePress 文档
3. 把「根目录主页 + harness + 构建后的 docs」合并到 `_site/`
4. 上传并部署到 GitHub Pages

## 绑定自定义域名（可选）

Settings → Pages → Custom domain 填入你的域名，并添加 CNAME 记录。若用了自定义域名，`base` 需改为 `/`。

## 更新

- 文档内容：改 `docs/` 下的 Markdown，push 后自动部署
- 应用代码：改 `harness/`，push 后自动部署
- 依赖升级：改 `package.json`，push 后工作流会重新安装

## 常见问题

**Q：Actions 报权限错误？**
A：Settings → Actions → General → Workflow permissions 选 **Read and write permissions**。

**Q：文档页面样式错乱？**
A：多半是 `base` 配错。确认它等于 `/你的仓库名/`（末尾带斜杠）。

**Q：VM 在部署后起不来？**
A：确认 `serviceWorker.js` 在仓库根目录且随站点发布；GitHub Pages 是 HTTPS，跨域隔离应正常。
