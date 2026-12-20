# DATA · 数据结构与更新流程

运行时数据：`window.__DST_DATA__`（由 `scripts/build.mjs` 组装并内联 / 写入 `dst-data.js`）。

## 1. 源文件（`src/data/`）

### `meta.json`
```json
{ "name": "...", "version": "2.1.0", "updated": "2026-12-20",
  "counts": { "craftItems": 919, "craftMaterials": 262, "cookRecipes": 81, "cookIngredients": 145,
              "commandsDst": 113, "commandsSp": 89 },
  "sources": [ "..." ] }
```
`version` / `updated` 显示在列表页脚与说明弹层；发版时同时更新 `package.json` 的 `version`。

### `craft.json`
| 字段 | 说明 |
| --- | --- |
| `items[]` | 919 件可制作物品：`r`(行号，也是图标键与前缀 id)、`cn`/`en`、`cat`(分类文本)、`g`(主分组)、`st`(制作站/获取方式)、`out`(产出)、`note`、`ing`(展示用配方文本)、`multi`(多配方 0/1)、`d`(直接原料 `[材料下标, 数量]`)、`x`(完全展开的底层材料)。 |
| `materials[]` | 262 项材料（含「非物品消耗」类）：`{cn, en}`；下标被 `d` / `x` 引用。 |
| `filters[]` | 40 个分类筛选项，顺序即灰机 wiki「制作」顺序：`{k, label, iconKey}`；`iconKey` 对应 `src/assets/icons/filter/<k>.webp`，`other` 为 `null` 时用内置 SVG。 |
| `lists` | `{ 分类 k: [物品 r...] }`；`all` 为全部。 |

### `cook.json`
`{ ing, rec, core, tagOrder }`

#### `rec[]` — 81 道料理
| 字段 | 说明 |
| --- | --- |
| `id` | 与官方 prefab 同名（如 `meatballs`），图标键 `rec/<id>.webp` |
| `cn` / `en` | 官方中文名 / 英文名 |
| `w` | 1 = 沃利便携锅专属（`masterfood`）；普通锅不产出 |
| `hp` `hu` `sa` | 食用后生命 / 饥饿 / 理智（脚本数值；带持续 buff 的另见 `eff`） |
| `pd` | 保质期（天）；`null` = 永不腐烂（含牛奶帽 `cookpot_perishtime=0`） |
| `ct` | 烹饪时间（秒）= 20 × 脚本 `cooktime` |
| `pr` | 烹饪优先级（冲突时取最大；并列均分概率） |
| `ined` | 1 = 玩家不可食用（牛奶帽、琥珀美食、牛饲料类） |
| `ft` | 食物类型：`meat` / `veggie` / `goodies` / `roughage` / `elemental` / `null`（用于角色忌口） |
| `req` `res` `eff` | 属性要求 / 禁忌说明 / 特殊效果（纯展示文案，可改） |
| `test` | **判定式**（JS 布尔表达式字符串），入参 `names`（食材 id 计数对象）与 `tags`（16 种属性度之和）。运行时 `new Function('names','tags','return ('+test+')')` 编译 |
| `combos` | 1–2 组推荐示例 4 格配方（食材 id 数组），用于详情「带入查询」；`validate` 会验证它们确实产出该料理 |

判定式中常见写法：`(names.honey || 0) >= 1`、`tags.meat >= 1.5`、`!tags.inedible`；浮点求和已在 `potStats` 中按 3 位小数取整。

#### `ing[]` — 145 种可入锅食材
| 字段 | 说明 |
| --- | --- |
| `id` | 判定式使用的食材 id（如 `meat`、`meat_cooked`、`meat_dried`、`oceanfish_small_1_inv`） |
| `cn` `en` | 官方中英文名 |
| `tg` | 属性度对象，键见 `tagOrder`：`meat,monster,fish,fruit,veggie,egg,sweetener,dairy,frozen,inedible,magic,fat,seed,decoration,dried,precook`；只存正值 |
| `hp` `hu` `sa` `pd` `sp` `ed` | 三维 / 保质期(天|null) / 腐烂产物中文名 / 是否玩家可食 |
| `dsh` | 运行时由 `build.mjs` 从 `ing-dishes.json` 注入：`{key:[料理id...], fill:[料理id...]}` |

#### `core[]`
66 个补料候选食材 id（差材料推算时作为补齐材料池），改烤/煮/干形态或新增食材时可同步调整。

#### `tagOrder[]`
16 种属性度的显示顺序（用户指定）：肉度、怪物度、鱼度、水果度、蔬菜度、蛋度、甜味剂度、乳制品度、冰度、不可食用度、魔法度、油脂度、种子度、装饰度、干货度、预处理度。

### `ing-dishes.json`
`{ 食材id: { key: [料理id...], fill: [料理id...] } }`，由 `node scripts/gen-ing-dishes.mjs` 生成（按 `core` 枚举 4 格组合的精确模拟，约 2–3 分钟）。改动 `rec` 或 `ing` 后重新运行并 `npm run validate`。

### `commands.json` — 控制台命令（2026-12-20 核实）
```jsonc
{
  "updated": "2026-12-20",
  "source": "Don't Starve Wiki · Console/...（页面见 tools/data-pipeline/verify_commands.py）",
  "editions": {
    "dst": {
      "label": "联机版命令",
      "cats": [ { "k": "simple", "label": "简单命令" }, ... ],   // 6 个分类
      "items": [ /* 113 条 */ ]
    },
    "sp": {
      "label": "单机版命令",
      "cats": [ ... ],                                          // 5 个分类
      "items": [ /* 89 条 */ ]
    }
  }
}
```
命令条目字段：

| 字段 | 说明 |
| --- | --- |
| `id` | 全局唯一；用于收藏与输入值记忆（`dst_cmd_favs_v1` 等），尽量保持稳定 |
| `cat` | 对应 `cats[].k` |
| `title` | 中文功能名（界面显示） |
| `en` | wiki 英文条目标题（用于核对与搜索；不直接显示为主标题） |
| `cmd` | 命令模板；可含 `{{参数名}}` 占位符。占位符可重复出现（如身体部位、等比缩放），界面会同步输入框内容 |
| `p[]` | 参数定义：`k`（与占位符同名）、`ph`（输入框提示文字，必须填写）、`val`（可选；输入留空时复制使用，如数量默认 `1`） |
| `desc` | 中文说明（纯展示） |
| `note` | 可选备注：仅本地 / 仅远程 / 专用服务器 / DLC / 角色 / 警告等 |

口径与约定：
- **底表**：`E:\pi\饥荒联机版(原版无mod)\命令大全.xlsx`（108 + 81 行 = 189 行）按 wiki 页面核实；页面原文为「A / B」的双写法拆成独立条目，因此数据是 **联机版 113 条 / 单机版 89 条**（多出的包括 `c_godmode()/c_supergodmode()`、`c_shutdown(true/false)` 等拆分，另加 1 条「生成虫洞（一步完成）」）。
- **已核实修正**：
  - 单机版「统计全部实体数量」：wiki 原文 `c_countallprefabs("prefab")` 多写了参数；实际应为 `c_countallprefabs()`（`validate.mjs` 有断言）。
  - 联机版 `c_setbeaverness(percentage)`：wiki 仍列出，但当前官方联机版脚本中没有该命令；备注保留「可能已失效」，不要静默删除或当成正常命令修回。
  - 事件类命令的字符串参数（昼夜 `day`/`dusk`/`night`、季节、噩梦阶段等）在模板里已带引号，输入框只填值。
  - 单机版解锁角色等两条语句的命令用 `; ` 连接（Lua 允许），保证复制出来可直接粘贴。
  - 重要 DLC 备注（巨人统治 / 海难 / 哈姆雷特）与 wiki 条目标题旁的图标一致。
- **交互**：`cmdVals`（会话内）保存每个条目已填的参数，切换分类/搜索/收藏不会丢；版本、分类、收藏写入 `localStorage`（`dst_cmd_edition_v1` / `dst_cmd_cat_v1` / `dst_cmd_favs_v1`）。必填参数为空时阻止复制并高亮输入框；可选参数留空用 `val`。
- **更新流程**：先打开 wiki 两个 Console 页面核对原文 → 改 `commands.json` → 运行 `npm run validate`、`python -I tools/data-pipeline/verify_commands.py`（无网时可加 `--offline-dir` 指向提前保存的两个 html）→ `npm run build && npm run test:ui`。同步更新 `meta.json` 的 `counts.commandsDst/commandsSp` 与 `updated`。

## 2. 图标（`src/assets/icons/`）

| 目录 | 数量 | 文件名（键） | 尺寸 |
| --- | --- | --- | --- |
| `craft/` | 1077 | 物品 `r`（如 `506.webp`） | 64×64 透明 WebP |
| `mat/` | 259 | 材料下标（如 `0.webp`） | 64×64 |
| `filter/` | 39 | 分类 `k`（如 `tools.webp`） | 64×64 |
| `ing/` | 145 | 食材 id | 64×64 |
| `rec/` | 81 | 料理 id | 64×64 |

`build.mjs` 会检查每个运行时被引用的图标文件是否存在，并转成 data URI 注入。

## 3. 从官方脚本 / Wiki 重新同步（`tools/data-pipeline/`）

当游戏更新导致配方/数值变化时：

1. 取得最新官方脚本（Don't Starve Together `scripts/` 目录，含 `preparedfoods.lua`、`preparedfoods_warly.lua`、`preparednonfoods.lua`、`cooking.lua`、`tuning.lua`、`screens/redux/scrapbookdata.lua`、`prefabs/oceanfishdef.lua`、`languages/chinese_s.po`）以及图标来源。
2. 按 `tools/data-pipeline/README.md` 顺序运行抽取脚本，得到：
   - `recipes_lua.json`（料理数值 + 判定式翻译 + 示例组合）
   - `ingredients_final.json`（食材 + 属性 + 数值 + 腐烂）
   - `cook_text.json`（要求/禁忌/效果文案）
   - `cook_icons.json` / 图标 WebP
3. 按 `tools/data-pipeline/README.md` 的「合并进仓库」步骤把结果写入 `src/data/cook.json` 与 `src/assets/icons/{ing,rec}/`（保留 `/tmp` 工作副本便于比对）。
4. 运行 `node scripts/gen-ing-dishes.mjs` → 更新 `src/data/ing-dishes.json`。
5. 更新 `src/data/meta.json` 的 `updated`（及版本号），运行 `npm run validate && npm run build && npm run test:ui`。

> 抽取脚本是 2026-12-17 生成 v2.0.0 数据时实际使用的脚本副本，路径为当时的临时目录；复跑时把 `SRC` / 输出路径改到你的工作目录。核心算法是确定性的：解析 Lua 表 → 翻译判定式为 JS → 解析 `.po` 名称 → 解析 `scrapbookdata.lua` 数值。

## 4. 常见数据校验失败

- `缺少图标: ...`：补齐对应 `src/assets/icons/<kind>/<key>.webp` 或修正 id。
- `示例配方产出正确` 失败：`combos` 里的组合在当前优先级下会产出别的料理（或判定式被改坏）。
- `反查包含未知料理`：改动了料理 id 但没重跑 `gen-ing-dishes.mjs`。
- `判定式无法编译`：`test` 不是合法 JS 表达式（注意 Lua 的 `not/and/or` 已翻译为 `!/&&/||`）。
