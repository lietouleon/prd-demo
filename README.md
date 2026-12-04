# prd-demo

Axhub Make 原型在线预览发布仓库（`gh-pages` 分支 `/docs` 目录同时用于 GitHub Pages 与 Cloudflare Pages 静态托管）。

## 自动目录机制

- 每次通过 Axhub Make 向 `docs/<prototype-id>/` 发布新原型或更新标题后，GitHub Actions（`.github/workflows/update-catalog.yml`）会自动扫描 `docs/` 生成 `docs/catalog.json`。
- `docs/index.html` 直接读取同源静态文件 `./catalog.json` 展示目录；若存在子目录层级会自动按目录分组。
- 若目录清单无变化，不会产生多余提交；有变化时会自动提交回 `gh-pages`，同步触发 Cloudflare Pages 与 GitHub Pages 更新。

## 隐藏约定（不对外展示）

- 只要原型的 **目录名** 或 **页面标题（`@name` / `<title>`）** 以 `-` 开头（例如 `docs/-internal-demo/` 或 `@name -内部评审稿`），就会自动从首页目录中隐藏。
- 被隐藏的原型不会出现在 `docs/catalog.json` 中，但仍可通过直链 `/<prototype-id>/` 定向访问。
