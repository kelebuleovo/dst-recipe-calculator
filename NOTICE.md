# NOTICE · 版权与来源声明

本项目是玩家制作的非商业查询工具，与 Klei Entertainment 没有关联，也未获其背书。

## 游戏内容与素材

- **Don't Starve Together / 饥荒联机版** 的游戏名称、物品与料理名称、数值、配方判定规则、文本与图标均归 **Klei Entertainment** 所有。
- `src/assets/icons/**` 与 `src/assets/favicon.webp` 中的图标为游戏内素材（经 WebP 缩放转码，来源为 Don't Starve Wiki `dontstarve.wiki.gg` 与公开社区整理），仅用于玩家识别物品与料理的非商业查询展示，不适用本仓库的 MIT 许可证。
- 官方简体中文名称、描述等文本来自游戏本地化文件（`languages/chinese_s.po`）。

## 数据来源

- **配方判定、数值、保质期、烹饪时间、优先级**：来自 Don't Starve Together 官方游戏脚本：
  `preparedfoods.lua`、`preparedfoods_warly.lua`、`preparednonfoods.lua`、`cooking.lua`、`tuning.lua`、`screens/redux/scrapbookdata.lua`、`prefabs/oceanfishdef.lua`、`constants.lua`。
- **属性度数（肉度、怪物度、鱼度等）**：`cooking.lua` 的 `AddIngredientValues` 与 `prefabs/oceanfishdef.lua`。
- **料理要求 / 禁忌文案**：依据 `test` 判定式整理，部分表述参考了社区项目 [starryChina/DontStarve-recipes](https://github.com/starryChina/DontStarve-recipes) 的说明文字并逐条对照官方脚本校正；其图标目录亦用于本仓库料理图标下载来源。
- **制作配方数据（919 件物品 / 1077 条配方行）**：由本项目的制作配方工作簿与游戏脚本整理而来；分类顺序参考灰机 wiki「制作」页与游戏制作栏。

如果你是该仓库作者或权利人，希望调整署名方式或移除相关内容，请通过 Issue 联系。

## 免责声明

游戏版本更新可能导致部分数值、配方或图标发生变化。本项目按「现状」提供，不对数据的实时性、完整性或适用性作任何担保；请以游戏内实际表现为准。
