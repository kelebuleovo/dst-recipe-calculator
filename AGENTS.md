# AGENTS.md — 给零记忆的 AI / 新维护者

先读这一页，再按需读 `docs/DATA.md`、`docs/DESIGN.md`。目标：**不破坏现有功能地更新数据或加新页面**。

## 60 秒了解项目

- 纯静态离线网页应用（无框架、无构建依赖、无网络请求）。目标设备：iPhone 竖屏（402×874 为主，360×780 需可读）。
- 五个页面：`制作`（919 件物品原料计算）、`烹饪`（81 道料理列表/筛选/详情）、`食材属性`（145 种食材属性/反查料理）、`烹饪查询`（选食材 → 可做/差材料/方案）、`命令`（联机版 113 条 / 单机版 89 条控制台命令，参数输入 + 一键复制 + 收藏）。
- 用户可见的产品全部在 **`release/`**；源码在 **`src/`**；`release/` 由 `npm run build` 生成，**不要手改**。
- `src/index.html` 是模板，含三个占位符：`<!--INLINE_STYLE-->`、`<!--INLINE_DATA-->`、`<!--INLINE_APP-->`；构建脚本会把 CSS、运行时 DATA、JS 内联进去，并额外产出引用外部 `dst-data.js` 的双文件版。

## 常用命令

```bash
npm run validate   # 数据/判定式自检（必须先通过）
npm run build      # 生成 release/index.html 与 3 个 zip
npm run test:ui    # 构建 + Chrome 手机视口回归（首次需 npm install；截图在 scripts/_shots/）
```

## 修改指南（按任务找位置）

| 想做什么 | 改哪里 | 注意 |
| --- | --- | --- |
| 改样式 / 重新设计 | `src/style.css`（先读 `docs/DESIGN.md`） | 同时检查 `scripts/test-ui.mjs` 是否仍通过，并看 `scripts/_shots/` 截图 |
| 改页面结构 / 加弹层 | `src/index.html` + `src/app.js` | 新弹层需加进 `Escape` 关闭顺序（`app.js` 顶部 keydown）与 `.overlay` 结构；验证 `aria-hidden` 切换 |
| 改交互逻辑 | `src/app.js`（单 IIFE，约 1300 行） | 关键函数：`computeBright`（结果含 `options` 全部可行组合与 `prob` 随机概率）、`computeGray`（含 `missing` 与 `prob`）、`renderCookList`、`renderIngList`、`openDishSheet`、`openIngSheet` |
| 改文字（要求/效果） | `src/data/cook.json` 的 `req` / `res` / `eff` | 改后必须 `npm run validate`；判定逻辑以 `test` 字段为准，文案只是解释 |
| 改命令 / 加命令 | `src/data/commands.json`（先看 `docs/DATA.md`）；核对来源用 `tools/data-pipeline/verify_commands.py` | 命令模板用 `{{参数名}}` 占位且在 `p[]` 列出同名的 `k/ph`；`title/en/desc` 必填；id 需全局唯一；改完跑 `npm run validate && npm run build && npm run test:ui` |
| 改命令页样式/交互 | `src/style.css` 的 `/* commands */` 段、`src/app.js` 的 `commands (v2.1)` 段 | 状态键 `dst_cmd_edition_v1 / dst_cmd_cat_v1 / dst_cmd_favs_v1`；会话内输入值保存在 `cmdVals`；联机版 7 个选项、单机版 6 个 |
| 改料理/食材数值或增删 | `src/data/*.json` + 图标文件；见 `docs/DATA.md` | 新增料理需补齐 `rec/<id>.webp`、`ing-dishes.json`（运行 `node scripts/gen-ing-dishes.mjs`） |
| 改版本/日期 | `src/data/meta.json`、`package.json` | 页脚与说明弹层自动读取 meta |
| 加新图标 | `src/assets/icons/<kind>/<key>.webp`（64×64，建议 WebP） | 文件名是键：craft 用物品 `r`、mat 用材料下标、filter 用分类 `k`、ing/rec 用 id |
| 加新的主页面 | `src/index.html` `.main-tabs` 加 `.mtab[data-tab]` 与 `section.view#view-xxx`；`app.js` 的 `VIEWS` / `TAB_INFO` / `switchTab` 注册；必要时加渲染函数 | 样式沿用 tokens 与 `.view`、`.list-wrap` 模式 |

## 不变量（改代码时别破坏）

1. **离线**：产物不得引用任何外部 URL（无 CDN、无字体文件、无远程图片）。构建脚本会用 `</script>` / `</style>` 检查做保护。
2. **数据必须校验通过**：`npm run validate` 必须 0 失败（含 81 道料理、145 种食材、判定式可编译、所有图标存在、推荐配方自洽、反查只引用已知料理）。
3. **烹饪判定以 `cook.json` 的 `test`（JS 表达式字符串）为准**：它由官方 Lua 判定式机械翻译而来，运行时用 `new Function('names','tags', ...)` 编译。`names` 是食材 id 计数，`tags` 是 16 种属性加权和。不要凭文案改判定式。
4. **普通锅 vs 便携锅**：`rec.w === 1` 为沃利专属；普通锅排除它们，便携锅包含全部。
5. **优先级裁决**：通过测试的料理取最高 `pr`；并列时均分概率（UI 显示「随机 50%」等）。
6. **5 列布局**：烹饪 / 食材属性页是固定的 5 列网格（见 `.thead.cook` / `.thead.ing` 与 `@media (max-width:370px)`、`.app.comfy`），改文案注意窄屏截断。
7. **移动端满高结构**：`.app` 为 `100dvh` 纵向 flex：`.top` 固定 → `.view` 占满剩余 → 内部滚动容器（`.grid-wrap` / `.list-wrap` / `.query-main`）→ `.results` 底部可拖动面板。不要给 `body` 加滚动。
8. **大字号模式**：`#app.comfy` 的覆盖规则与基础网格列宽成对维护。
9. **弹层堆叠**：`#dishOverlay` 从食材详情打开时 `z-index` 设为 58 盖住 `#ingOverlay`；`Escape` 关闭顺序：dish → ing → preset → choice → quantity → filter → info。
10. **测试通过**：提交前至少运行 `npm run validate && npm run build && npm run test:ui`（当前基线 62 项 UI 检查）。
11. **命令数据已按 wiki 核实并做过勘误**：单机版 `统计全部实体数量` 的 wiki 原文 `c_countallprefabs("prefab")` 多写了参数，实际应为 `c_countallprefabs()`（已写进 `validate.mjs` 断言）；联机版 `c_setbeaverness` 在当前官方脚本里找不到，备注保留了「可能已失效」提示。不要在没有重新核对来源的情况下「修回」这些差异。
12. **命令复制必须按输入值替换**：所有 `{{k}}` 都从 `p[]` 取提示和默认值；`val` 仅在输入为空时用于可选参数（如数量默认 1）。必填参数为空要阻止复制并高亮输入框；未填完不能把 `{{...}}` 原样复制出去。

## 关键数据字段速查（详见 docs/DATA.md）

- `cook.rec[i]`：`id, cn, en, w, hp, hu, sa, pd(天|null=永不腐烂), ct(秒), pr, ined(玩家不可食用), req, res, eff, ft(食物类型), test(判定式), combos(示例 4 格配方)`
- `cook.ing[i]`：`id, cn, en, tg(属性度对象), hp, hu, sa, pd, sp(腐烂产物名|null), ed(玩家可食), dsh:{key:[料理id], fill:[料理id]}`
- `craft.items[i]`：`r(行号/key), cn, en, cat, g, st, out, note, ing, multi, d(直接原料[材料下标,数量]), x(底层展开)`
- `commands.editions.{dst,sp}`：`label, cats[{k,label}], items[]`；条目：`id, cat, title, en(wiki 英文标题), cmd(可含 {{k}} 占位符), p[{k,ph,val?}], desc, note?`。运行时 `build.mjs` 原样注入 `window.__DST_DATA__.commands`（无图标）。
- 运行时 `window.__DST_DATA__` 由 `build.mjs` 把图标 data URI 注回 `icons / matIcons / filters[].icon / cook.ing[].ic / cook.rec[].ic`。

## 已知边界 / 不要踩的坑

- 图标来自 Klei 游戏素材（见 NOTICE.md），保持非商业说明与署名，不要替换为来源不明的图片。
- 官方脚本里「预处理度 / 干货度」目前没有料理引用，但食材表仍需展示（`tagOrder` 决定显示顺序，用户明确指定过顺序）。
- 新增语言/新角色忌口：先核对游戏 `constants.lua` 的 `FOODTYPE / FOODGROUP` 与角色 `SetDiet`，再改 `cookRoleOk` 与 `COOK_ROLES`。
- 食材页「可作搭配 / 填充」由 `ing-dishes.json` 预计算（全组合可能较慢，约 2–3 分钟）；只有增删料理或食材、改动 `test` 时才需要重跑 `node scripts/gen-ing-dishes.mjs`。
- 不要提交 `node_modules/`、`scripts/_shots/`、`*.log`（已在 `.gitignore`）。
