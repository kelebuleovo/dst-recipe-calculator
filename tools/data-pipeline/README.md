# 数据抽取流水线（官方脚本 → src/data）

这组脚本是 2026-12-17 生成 v2.0.0 数据时实际使用的脚本副本。它们默认在一个临时工作目录（下称 `WORK`）中运行，读取官方游戏脚本目录 `SRC`，与仓库源码解耦。**只有游戏更新、需要重新同步数据时才需要动这里**；日常改文案/加功能不需要。

> 路径：脚本里 `SRC` 常量指向当时的脚本快照目录，请改成你的 Don't Starve Together `scripts/` 目录。`WORK` 为任意空目录，所有中间 JSON 写在其中。建议 Python 3.10+，安装 Pillow（图标转码）；`PYTHONIOENCODING=utf-8`（Windows）。

## 需要的输入

官方脚本 `SRC/` 至少包含：
`cooking.lua`、`preparedfoods.lua`、`preparedfoods_warly.lua`、`preparednonfoods.lua`、`tuning.lua`、`prefabs/oceanfishdef.lua`、`screens/redux/scrapbookdata.lua`、`languages/chinese_s.po`。

图标来源（仅用于下载 Klei 游戏图标并转成 64×64 WebP，见 `NOTICE.md`）：
- 食材 / 料理图标：Don't Starve Wiki（通过 wsrv.nl 图片代理访问 `dontstarve.wiki.gg/images/<英文名>.png`）或社区镜像仓库 `starryChina/DontStarve-recipes` 的 `public/icons/{ingredients,recipes}/<id>.png`（jsDelivr CDN）。
- 制作类 1077 + 259 + 39 个图标已在 `src/assets/icons/{craft,mat,filter}/`，除非重做制作数据，一般不用动。

## 运行顺序（在本目录执行，输出在 `WORK`）

| 步骤 | 脚本 | 产物 | 说明 |
| --- | --- | --- | --- |
| 1 | `python -I po2.py` | `names.json` | 解析 `chinese_s.po` → 中英文物品名 |
| 2 | `python -I parse_ing2.py > ing_list.txt` | `ingredients_tags.json` | 解析 `cooking.lua` 的 `AddIngredientValues` + 海鱼 `cooker_ingredient_value` |
| 3 | `python -I scrap.py` | `scrapbook.json` | 解析 `scrapbookdata.lua`：食材/料理三维、保质秒数、腐烂依赖 |
| 4 | `python -I parse_recipes.py` | `recipes_lua.json` | 解析 81 道料理（preparedfoods / _warly / preparednonfoods）：数值、优先级、`test` 翻译成 JS 表达式、可选的 `card_def` |
| 5 | `python -I build_ing.py > ing_final.txt` | `ingredients_final.json` | 映射别名（`meat_cooked→cookedmeat` 等）、过滤不存在的形态、从 scrapbook 合并数值、按 wiki 顺序排序（145 种） |
| 6 | `python -I cook_text.py` | `cook_text.json` | 要求 / 禁忌 / 效果文案（需要先放好参考文件 `ref_recipes.json`，见下） |
| 7 | `python -I fetch_cook_icons.py` | `cook_icons.json`（含 `ing`） | 下载 145 个食材图标，Pillow 转 64×64 WebP Base64 |
| 8 | `python -I fetch_rec_icons.py` | 覆盖 `cook_icons.json` 的 `rec` | 从 jsDelivr 拉取 81 个料理图标；`dustmeringue` 若缺失用 wiki 的 `Amberosia.png` 补（见 `assemble.py` 顶部逻辑，按需手补） |
| 9 | `python tools/data-pipeline/merge_src.py <WORK>` | `src/data/cook.json` + `src/assets/icons/{ing,rec}/` | 合并进仓库，保留已有 `core` / `tagOrder` |
| 10 | `node scripts/gen-ing-dishes.mjs` | `src/data/ing-dishes.json` | 重新计算食材→料理反查（约 2–3 分钟） |
| 11 | `npm run validate && npm run build && npm run test:ui` | `release/*` | 校验、构建、手机视口回归 |

### 关于参考文件 `ref_recipes.json` / `ref_ingredients.json`

`cook_text.py` 与 `fetch_cook_icons.py` 会读取这两个文件（当时从 [starryChina/DontStarve-recipes](https://github.com/starryChina/DontStarve-recipes) 抓取的 `src/data/recipes.ts`、`ingredients.ts` 用正则解析）。它们仅用于：
- 提供 `requirementsText / restrictionsText / specialEffect` 初稿（随后已按官方 `test` 逐条校正并覆盖在 `cook_text.py` 的 override 表里）；
- 推荐示例 4 格配方 `combos`（`validate` 会用真实判定式复验）；
- 食材图标文件名的兜底。

如果参考文件缺失：`cook_text.py` 仍可运行但每道料理的 `req` 会为空，需要补全；`combos` 会为空（应用仍可用，只是详情里没有「带入查询」示例）。重跑时可用 `parse_ref.py` 思路从参考仓库重新生成它们（该仓库为 AGPL-3.0，仅作数据核对，不要把其源码并入本仓库）。

## 抽取脚本中的关键口径

- **判定式翻译**（`parse_recipes.py: lua_test_to_js`）：Lua `not/and/or` → `!/&&/||`，`~=` → `!=`，`==` → `===`；`names.x or 0` 依赖 JS `|| 0` 语义。翻译后 `validate.mjs` 会逐条编译并用示例配方验证。
- **数值计算**（`parse_recipes.py`）：解析 `tuning.lua` 常量表后对 `TUNING.*` 表达式求值；`cookTimeSec = 20 × cooktime`；`perishDays = perishtime / 480`；`cookpot_perishtime = 0`（牛奶帽）→ 永不腐烂；`preparednonfoods.lua` 的牛奶帽 / 琥珀美食 / 牛饲料标记 `ined=1`。
- **海鱼腐烂产物**：`oceanfishdef.lua` 的 `perish_product = PERISH.X`（TINY/SMALL → 小鱼块，MEDIUM → 生鱼肉，CORN → 玉米，POPCORN → 爆米花，PLANTMEAT → 腐烂物），`assemble.py` / 手工流程里映射；重新生成时记得把它写回 `ingredients_final.json` 的 `spoil` 字段（当前 `build_ing.py` 只从 scrapbook deps 取，海鱼需要在 `assemble.py` 里补，见该脚本）。
- **不存在的形态**：`honey_cooked`、`egg` 等由 `AddIngredientValues` 机械生成但游戏里没有 prefab，`build_ing.py` 的 `exclude` 列表会过滤。
- **不可直接食用**：`twigs`、`refined_dust` 在 scrapbook 中有数值但玩家不可食，最终数据 `ed=0`（需要手动保证）。

## 命令数据（联机版 113 条 / 单机版 89 条）

`src/data/commands.json` 来自 `E:\pi\饥荒联机版(原版无mod)\命令大全.xlsx`（联机版 108 行 + 单机版 81 行），并于 2026-12-20 对照 Don't Starve Wiki 两个页面逐条核实：

- https://dontstarve.wiki.gg/wiki/Console/Don%27t_Starve_Together_Commands （联机版 6 类 / 102 个条目标题）
- https://dontstarve.wiki.gg/wiki/Console/Commands （单机版 5 类 / 80 个条目标题）

`verify_commands.py` 会重新下载这两个页面（或读取 `--offline-dir` 里保存的 `wiki_console_dst.html` / `wiki_console_sp.html`），核对 `commands.json` 中每个 `en` 标题与 wiki 覆盖关系，并打印各分类条目数：

```bash
python -I tools/data-pipeline/verify_commands.py
# 无网络时
python -I tools/data-pipeline/verify_commands.py --offline-dir <存放两个 html 的目录>
```

说明：
- 页面里的命令是 `<ul><li><b>标题</b></li></ul>` + `<pre>命令</pre>` + 说明段落；单机版 Profile 部分标题没有 `<b>`，解析时用「单个 `<li>` 且文本较短」识别。
- xlsx 中「A / B」写法在数据里拆成独立条目（便于每条一个复制按钮）；「生成虫洞」另加了一条 `;` 连接的一步完成命令。
- 正文说明、参数提示、备注（仅本地 / 仅远程 / DLC / 角色等）在 `commands.json` 中人工维护；修改后必须 `npm run validate && npm run build && npm run test:ui`。
- 已知勘误：单机版 `c_countallprefabs` 应无参（wiki 多写了 `("prefab")`）；联机版 `c_setbeaverness` 在当前官方脚本中不存在，已在备注标为可能失效。详见 `docs/DATA.md`。

## 制作数据（919 件 / 1077 行）从哪来

`src/data/craft.json` 与 `src/assets/icons/{craft,mat,filter}/` 来自早期由官方脚本整理出的制作配方工作簿（`饥荒联机版制作配方表.xlsx`，含 919 件可制作物品的直接原料矩阵与完全展开的底层材料矩阵）及灰机 wiki「制作」分类顺序 / 图标。重新生成制作数据不在本流水线中；一般只需要在 `craft.json` 里局部修补或补图标文件即可（图标键 = 物品 `r`，见 `docs/DATA.md`）。

## 常见坑

- Windows 控制台中文乱码：加 `PYTHONIOENCODING=utf-8`，或重定向到文件再查看。
- 运行脚本时不要在外部下载目录里直接 `python`（避免导入不可信模块）；本项目脚本是本地代码，可以在 `WORK` 目录里执行。
- 重新跑完务必先 `npm run validate`，再构建；`release/` 记得一并提交。
