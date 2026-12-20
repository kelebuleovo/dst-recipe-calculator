# 荒野手记 · 饥荒联机版配方、烹饪与命令图鉴

一个为手机优先设计、完全离线的《饥荒》系列速查手册（联机版配方 / 烹饪 + 联机版 / 单机版控制台命令），做成单文件网页 / Koder 双文件应用，像幸存者的随身手记。

> 当前版本：**v2.1.0**（2026-12-20）· 制作 919 件 · 料理 81 道（70 普通锅 + 11 沃利专属）· 可入锅食材 145 种 · 命令 联机版 113 条 / 单机版 89 条


---

## 手机上怎么用（直接拿产物）

所有可直接使用的产物都在 [`release/`](release/)：

| 产物 | 用途 |
| --- | --- |
| [`release/index.html`](release/index.html) | **单文件版**。发到手机 / 网盘 / 在线托管，用 Safari、Chrome 等浏览器直接打开；也用于 GitHub Pages。 |
| [`release/dst-recipe-calculator-koder.zip`](release/dst-recipe-calculator-koder.zip) | **Koder 双文件版**（`index.html` + `dst-data.js` + `README.txt`）。iPhone 上用 Koder 预览，不会因为单文件过大而卡死。 |
| [`release/dst-recipe-calculator-lite.zip`](release/dst-recipe-calculator-lite.zip) | **本地双文件版**，内容与 Koder 版相同，适合电脑 / 手机文件管理器直接打开。 |
| [`release/dst-recipe-calculator-obsidian.zip`](release/dst-recipe-calculator-obsidian.zip) | **Obsidian 本地包**：单文件 HTML + 嵌入说明笔记 + Windows 启动脚本。 |

在线版（若已启用 GitHub Pages）：

**https://kelebuleovo.github.io/dst-recipe-calculator/**

### Koder 导入步骤（双文件版）

1. 把 `dst-recipe-calculator-koder.zip` 发到 iPhone「文件」App，点一下解压。
2. Koder →「＋」→ **Import Files from Files / 从“文件”导入** → 选中 `index.html` 和 `dst-data.js` 一起导入（不能多选就分两次导入，确保在同一目录）。
3. 在 Koder 里点 `index.html` → 点眼睛图标 **Preview**。数据完全离线，不要用编辑器打开 `dst-data.js`。

---

## 五个页面

1. **制作**：919 件可制作物品。分类与排序同灰机 wiki「制作」页；分类栏右侧「更多」可打开全部分类面板。点物品选制作次数，底部「原料清单」立即列出直接原料与底层材料；面板顶部金色横条可**按住上下拖动**调整高度（高度会记住）。
2. **烹饪**：81 道料理，5 列：图标 / 中英文名 / 三维影响 / 保质期·烹饪时间 / 属性要求与特殊要求。
   - 锅具筛选（全部 / 普通烹饪锅 / 沃利专属）。
   - 排序：默认、回血↓、回饥饿↓、回理智↓、保质期↓、烹饪时间↑。
   - 角色忌口：仅玩家可吃、薇格弗德（肉 + 甜点）、沃特（蔬菜 + 甜点）。
   - 点任意一行看详情：完整数值、要求、特殊效果、推荐配方示例；「带入查询」可把示例 4 格食材装进烹饪查询。
3. **食材属性**：145 种可入锅食材（含生 / 熟 / 干货 / 海鱼等形态），5 列：图标 / 中英文名 / 三维影响 / 食材属性（只显示拥有的属性）/ 保质期与腐烂产物。
   - 16 种属性按钮可**多选**（同时满足）。
   - 点任意一行打开食材详情：**需要它的料理**（作为关键食材）与**可作搭配 / 填充的料理**；点料理可继续查看料理详情。
4. **烹饪查询**：点食材加入「我的食材」，再点 +1（左侧 − 减少，每种最多 4 个）。
   - **现在可做**（亮色）：显示一种可行 4 格组合、可行组合总数、同优先级时的随机概率（如「随机 50%」）。
   - **差材料**（灰色）：差 1 个 / 差 2 个材料（差 2 默认折叠），给出补齐方案；完全不接近的食谱不显示。
   - **方案**：把当前食材保存为命名方案（如「冰箱」「打 Boss 前」），可载入 / 删除 / 同名覆盖。
   - 「便携锅 / 沃利」开关：按便携烹饪锅规则计算（包含沃利专属料理）。
   - 底部结果面板同样可拖动高度。
   - 点结果卡片看详情；可做料理详情会列出本次查询的全部可行组合。
5. **命令**：控制台命令速查与一键复制（内容按 Don't Starve Wiki 的 Console / Console/Commands / Console/Don't Starve Together Commands 页面核实，2026-12-20）。
   - 顶部切换**联机版命令 / 单机版命令**，默认联机版，之后默认上次打开的样子（版本与分类都会记住）。
   - 小选项 = **收藏 + 各分类**（联机版 6 类、单机版 5 类，另有收藏）。点命令右上角 ☆ 可收藏。
   - 命令中需要自己填的参数（prefab、数量、百分比、玩家编号、坐标等）直接显示为输入框，框内提示需要填什么；输入后提示消失。点「复制」会按你填的内容生成完整命令；必填参数没填时会提示并定位到输入框。
   - 双写法命令拆成独立条目（如 `c_godmode() / c_supergodmode()`、`c_shutdown(true / false)` 等），复制出来都是可直接粘贴的完整命令；另附「生成虫洞（一步完成）」。备注会标出 仅本地 / 仅远程 / 专用服务器 / DLC / 角色 等限制。
   - 搜索会跨当前版本的全部分类匹配功能、命令正文、说明与备注。

其他：顶部右侧「Aa」切换**大字 / 标准字**；「?」查看内置使用说明与数据版本。制作清单、我的食材、食材方案、面板高度、字号、命令收藏 / 版本 / 分类都保存在浏览器 `localStorage`。

---

## 计算口径

- **制作**：按物品默认（第一条）配方递归展开直接原料与底层材料，与早期 Excel 版口径一致。
- **烹饪**：完全按游戏脚本 `preparedfoods.lua` 的 4 格判定（`names` 精确计数 + `tags` 属性加权和）与优先级裁决。普通锅排除带 `masterfood` 的沃利专属料理；便携锅包含全部 81 道。同一优先级并列时均分概率。
- **差材料**：枚举「库存局部组合 + 补料候选（66 种核心食材）」的所有 4 格组合，找补齐 1～2 个材料后可产出的料理；「潮湿黏糊」不作为目标推荐。补料候选取自核心食材表（`cook.core`），因此灰色方案是「一种可行补齐方式」。
- **食材→料理反查**：构建时预计算（`src/data/ing-dishes.json`）。判定为「关键食材」的条件：该食材被料理判定式点名，或它提供料理判定式正向引用的属性度；其余为「可作搭配 / 填充」。
- **角色忌口**：依据游戏 `constants.lua` 的 `FOODTYPE` 与角色 `SetDiet`：薇格弗德仅 `MEAT` + `GOODIES`；沃特仅 `VEGGIE` + `GOODIES`。

---

## 目录结构

```
.
├─ README.md                 本文件
├─ AGENTS.md                 AI / 新维护者快速上手（含不变量与常见改动菜谱）
├─ LICENSE                   MIT（代码与原创数据）；游戏素材见 NOTICE.md
├─ NOTICE.md                 游戏数据 / 图标版权与来源声明
├─ package.json              npm scripts（build / validate / test / test:ui）
├─ src/                      ★ 唯一需要手改的源码目录
│  ├─ index.html             页面结构（模板；含 INLINE_* 占位符）
│  ├─ style.css              视觉系统与全部样式（"荒野手记"设计语言）
│  ├─ app.js                 全部前端逻辑（单 IIFE，无框架、无外部请求）
│  ├─ data/
│  │  ├─ craft.json          制作：物品 / 材料 / 分类 / 列表
│  │  ├─ cook.json           烹饪：食材 / 料理 / 补料候选 / 属性顺序（含判定式 test）
│  │  ├─ commands.json       命令：联机版 / 单机版分类与命令模板（参数占位符 {{key}}）
│  │  ├─ ing-dishes.json     食材→料理反查（由脚本预计算）
│  │  └─ meta.json           版本、日期、数量与来源
│  └─ assets/
│     ├─ favicon.webp
│     └─ icons/{craft,mat,filter,ing,rec}/*.webp   1601 个图标（文件名即键）
├─ scripts/
│  ├─ build.mjs              零依赖构建：内联资源 → release/*
│  ├─ validate.mjs           数据与判定式自检（npm test）
│  ├─ test-ui.mjs            Playwright 手机视口回归测试 + 截图
│  └─ gen-ing-dishes.mjs     重新生成食材→料理反查（recipes / ingredients 变动后运行）
├─ tools/data-pipeline/      从官方游戏脚本重新抽取数据的 Python 脚本与说明
├─ docs/
│  ├─ DATA.md                数据结构、字段说明、数据更新流程
│  └─ DESIGN.md              设计系统（颜色 / 字体 / 布局 / 组件规则）
├─ release/                  ★ 构建产物（提交进仓库，手机直接取用）
│  ├─ index.html
│  └─ dst-recipe-calculator-{koder,lite,obsidian}.zip
└─ .github/workflows/        标签发布 Release / main 分支部署 Pages（可选）
```

### 数据流

```
官方游戏脚本 / 本地化 / Wiki 图标
        │  tools/data-pipeline/（离线一次性抽取）
        ▼
src/data/*.json + src/assets/icons/**
        │  node scripts/build.mjs
        ▼
release/index.html（单文件） + 三个 zip（双文件 / Obsidian）
```

`release/` 里的文件**不要手改**——每次改完 `src/` 后运行 `npm run build` 重新生成。

---

## 本地开发

要求：Node.js ≥ 18（构建零第三方依赖；UI 测试需要 `npm install` 与一个本机 Chrome / Edge）。

```bash
npm run validate   # 数据完整性 + 判定式可编译 + 示例配方自洽 + 命令模板/参数占位符检查
npm run build      # 生成 release/ 全部产物
npm test           # 同 validate
npm run test:ui    # 可选：自动构建 + Chrome 手机视口（402×874）回归测试并截图到 scripts/_shots/
```

- `CHROME_PATH` 可指定浏览器可执行文件；`SHOT_DIR` 可改截图目录。
- 开发时可以直接打开 `release/index.html` 或解压后的双文件版查看。

## 发布流程（GitHub）

仓库没有绑定远程也能完整本地构建；推送到 GitHub 后：

- **页面托管**：`.github/workflows/release.yml` 在 `main` 分支推送时用 GitHub Pages 发布 `release/index.html`；也可手动在 Settings → Pages 选择 GitHub Actions。
- **发版**：打 tag（如 `git tag v2.0.1 && git push --tags`）会运行构建与校验，并把 `release/` 下四个产物作为 **GitHub Release** 附件上传——手机上从 Release 页面直接下载 zip / html 即可。
- 版本号与日期在 `src/data/meta.json`，发版前同步修改 `package.json` 的 `version`。

## 许可

- 代码、界面与原创整理数据：MIT，见 [`LICENSE`](LICENSE)。
- 游戏内名称、数值、图标等素材版权归 **Klei Entertainment** 所有，本项目仅作玩家非商业查询参考，详见 [`NOTICE.md`](NOTICE.md)。
