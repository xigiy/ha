# GitHub 与部署工具

Ha 内置一组 GitHub REST API 工具，让 Agent 能**拉取仓库文件、提交改动、触发部署**——把"改代码 → 提交 → 部署"变成闭环。

## 为什么用 REST API 而不是 git

浏览器不能直接访问 git 协议端点（GitHub 出于安全不加 CORS）。REST API 原生支持 CORS，token 直达 GitHub，不经第三方代理，更安全。

代价：不是完整的 git（没有分支合并、diff、rebase），而是文件级操作 + 一次原子提交。对"改文件→提交→部署"这个场景完全够用。

## 配置

`设置 → 部署`：

| 字段 | 说明 |
|---|---|
| Personal Access Token | 需要 `repo`（读写）+ `workflow`（触发部署）权限 |
| 默认仓库 | 如 `xigiy/ha` |
| 默认分支 | 如 `main` |
| 提交作者 | 显示在 commit 里的名字 |

Token **只保存在本地浏览器 localStorage**，不硬编码、不上传、不经代理。

::: warning 权限建议
用 Fine-grained token，只给目标仓库的 Contents（读写）和 Actions（写）权限，别用经典全量 token。
:::

## 工具

| 工具 | 作用 |
|---|---|
| `github.pull` | 把仓库文件拉到浏览器工作区（可指定子路径，默认最多 200 个文件） |
| `github.commit` | 把工作区文件一次提交到仓库（Git Data API：blob → tree → commit → 更新 ref） |
| `github.deploy` | 触发 workflow_dispatch（如 `deploy.yml`） |
| `github.status` | 查仓库信息：默认分支、最新提交、可见性 |

## 典型工作流

```
把 docs/faq.md 从 xigiy/ha 拉下来，加一条常见问题，然后提交并部署
```

Agent 会：
1. `github.status` 确认仓库状态
2. `github.pull` 拉文件到工作区
3. `fs.edit` 修改内容
4. `github.commit` 一次提交（message + files）
5. `github.deploy` 触发部署工作流

## 提交机制

`github.commit` 用 Git Data API 做原子提交：

```
创建 blob（文件内容）
  → 创建 tree（基于当前分支树）
  → 创建 commit（指向新 tree）
  → 更新分支 ref（完成 push）
```

多文件一次 commit，不会出现"提交了一半"的状态。

## 限制

- **文件级操作**：没有真正的分支、merge、rebase
- **API 限流**：未认证 60 次/小时，认证后 5000 次/小时
- **大文件**：GitHub contents API 单文件上限 100MB
- **workflow 权限**：触发部署需要 token 有 `workflow` scope

## 安全说明

- Token 存在 localStorage，清除浏览器数据会丢失
- 工具调用记录里不会打印 token
- 如果 token 泄露，立即在 GitHub 撤销并重新生成
