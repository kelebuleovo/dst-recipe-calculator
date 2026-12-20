#!/usr/bin/env node
/**
 * 荒野手记 · 构建脚本
 *
 * 读取 src/ 下的模板、样式、脚本、数据与图标，生成 release/ 下的全部手机可用产物：
 *   release/index.html                        单文件版（在线 / 手机浏览器直接打开）
 *   release/dst-recipe-calculator-koder.zip   Koder 双文件版（index.html + dst-data.js + README）
 *   release/dst-recipe-calculator-lite.zip    本地双文件版（内容同上）
 *   release/dst-recipe-calculator-obsidian.zip 本地 / Obsidian 包（单文件 html + md + bat）
 *
 * 用法：node scripts/build.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');
const OUT = path.join(ROOT, 'release');
const ICONS = path.join(SRC, 'assets', 'icons');
const read = p => fs.readFileSync(p, 'utf8');
const readJson = p => JSON.parse(read(p));

const tpl = read(path.join(SRC, 'index.html'));
const css = read(path.join(SRC, 'style.css'));
const appJs = read(path.join(SRC, 'app.js'));
const craft = readJson(path.join(SRC, 'data', 'craft.json'));
const cook = readJson(path.join(SRC, 'data', 'cook.json'));
const meta = readJson(path.join(SRC, 'data', 'meta.json'));
const ingDishes = readJson(path.join(SRC, 'data', 'ing-dishes.json'));
const commands = readJson(path.join(SRC, 'data', 'commands.json'));

function iconUri(rel) {
  const p = path.join(ICONS, rel);
  if (!fs.existsSync(p)) throw new Error('缺少图标: ' + path.relative(ROOT, p));
  return 'data:image/webp;base64,' + fs.readFileSync(p).toString('base64');
}

/* ---------- 组装运行时 DATA ---------- */
const runtime = {
  items: craft.items,
  materials: craft.materials,
  icons: {},
  matIcons: {},
  filters: craft.filters.map(f => ({
    k: f.k, label: f.label,
    icon: f.iconKey ? iconUri(`filter/${f.iconKey}.webp`) : null
  })),
  lists: craft.lists,
  meta,
  cook: {
    ing: cook.ing.map(it => {
      const dsh = ingDishes[it.id] || { key: [], fill: [] };
      return { ...it, ic: iconUri(`ing/${it.id}.webp`), dsh };
    }),
    rec: cook.rec.map(r => ({ ...r, ic: iconUri(`rec/${r.id}.webp`) })),
    core: cook.core,
    tagOrder: cook.tagOrder
  },
  commands
};
// craft icons: 文件名即键（物品行号 r / 材料下标 mi），直接遍历目录。
for (const f of fs.readdirSync(path.join(ICONS, 'craft'))) {
  const key = f.replace(/\.webp$/, '');
  runtime.icons[key] = 'data:image/webp;base64,' + fs.readFileSync(path.join(ICONS, 'craft', f)).toString('base64');
}
for (const f of fs.readdirSync(path.join(ICONS, 'mat'))) {
  const key = f.replace(/\.webp$/, '');
  runtime.matIcons[key] = 'data:image/webp;base64,' + fs.readFileSync(path.join(ICONS, 'mat', f)).toString('base64');
}

const dataJson = JSON.stringify(runtime);
if (/<\/script/i.test(dataJson) || /<\/script/i.test(appJs) || /<\/style/i.test(css)) {
  throw new Error('产物中存在会破坏 HTML 的结束标签（</script> 或 </style>）');
}

/* ---------- 组装 HTML ---------- */
const faviconB64 = fs.readFileSync(path.join(SRC, 'assets', 'favicon.webp')).toString('base64');
const styleTag = `<style>\n${css}\n</style>`;
const appTag = `<script>\n${appJs}\n</script>`;
const dataScriptInline = `<script>window.__DST_DATA__ = ${dataJson};</script>`;
const dataScriptExternal = `<script src="dst-data.js"></script>`;

function makeHtml(dataTag) {
  let html = tpl
    .replace('<link rel="icon" href="assets/favicon.webp">', `<link rel="icon" href="data:image/webp;base64,${faviconB64}">`)
    .replace('<!--INLINE_STYLE-->', styleTag)
    .replace('<!--INLINE_DATA-->', dataTag)
    .replace('<!--INLINE_APP-->', appTag);
  if (html.includes('<!--INLINE_')) throw new Error('模板占位符未全部替换');
  return html;
}

const singleHtml = makeHtml(dataScriptInline);
const twoFileHtml = makeHtml(dataScriptExternal);
const dataJs = `window.__DST_DATA__ = ${dataJson};\n`;

/* ---------- 极简 ZIP 写入器（无第三方依赖，UTF-8 文件名） ---------- */
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}
function makeZip(files) {
  const chunks = [], central = [];
  let offset = 0;
  const dosTime = 0, dosDate = ((2026 - 1980) << 9) | (12 << 5) | 17;
  for (const f of files) {
    const name = Buffer.from(f.name, 'utf8');
    const data = Buffer.isBuffer(f.data) ? f.data : Buffer.from(f.data, 'utf8');
    const comp = zlib.deflateRawSync(data, { level: 9 });
    const crc = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6); // UTF-8 names
    local.writeUInt16LE(8, 8);      // deflate
    local.writeUInt16LE(dosTime, 10);
    local.writeUInt16LE(dosDate, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(comp.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(name.length, 26);
    local.writeUInt16LE(0, 28);
    chunks.push(local, name, comp);

    const cen = Buffer.alloc(46);
    cen.writeUInt32LE(0x02014b50, 0);
    cen.writeUInt16LE(20, 4);
    cen.writeUInt16LE(20, 6);
    cen.writeUInt16LE(0x0800, 8);
    cen.writeUInt16LE(8, 10);
    cen.writeUInt16LE(dosTime, 12);
    cen.writeUInt16LE(dosDate, 14);
    cen.writeUInt32LE(crc, 16);
    cen.writeUInt32LE(comp.length, 20);
    cen.writeUInt32LE(data.length, 24);
    cen.writeUInt16LE(name.length, 28);
    cen.writeUInt16LE(0, 30);
    cen.writeUInt16LE(0, 32);
    cen.writeUInt16LE(0, 34);
    cen.writeUInt16LE(0, 36);
    cen.writeUInt32LE(0, 38);
    cen.writeUInt32LE(offset, 42);
    central.push(cen, name);
    offset += 30 + name.length + comp.length;
  }
  const centralBuf = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(centralBuf.length, 12);
  end.writeUInt32LE(offset, 16);
  end.writeUInt16LE(0, 20);
  return Buffer.concat([...chunks, centralBuf, end]);
}

/* ---------- 写入 release/ ---------- */
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'index.html'), singleHtml);

const koderReadme = `荒野手记 · 饥荒联机版配方、烹饪与命令图鉴（Koder 双文件版）
====================================================

只需要导入两个文件，不需要选择整个文件夹：
  - index.html    页面与脚本（约 ${Math.round(twoFileHtml.length / 1024)}KB，用 Koder 打开的就是它）
  - dst-data.js   全部数据与图标（约 ${(dataJs.length / 1048576).toFixed(1)}MB，不要用编辑器打开）

Koder 打开步骤
--------------
1. 把 zip 发到 iPhone「文件」App，点一下解压。
2. 打开 Koder →「＋」→ Import Files from Files / 从“文件”导入
   → 选中 index.html 和 dst-data.js 一起导入（不能多选就分两次导入，确保在同一目录）。
3. 在 Koder 里点 index.html（${Math.round(twoFileHtml.length / 1024)}KB，不会卡）→ 点眼睛图标 Preview。
4. 不要用编辑器打开 dst-data.js。

顶部五个页面：制作 / 烹饪 / 食材属性 / 烹饪查询 / 命令。
· 烹饪：可按锅具、排序、角色忌口筛选；点一行看详情与示例配方。
· 食材属性：属性按钮可多选；点一行查看需要它的料理与可搭配料理。
· 烹饪查询：点食材加入并计数；可保存多套食材方案；显示可行组合、组合数量与同优先级随机概率。
· 命令：切换联机版 / 单机版命令（记住上次选择），按收藏与分类筛选；命令中的参数直接在输入框填写，点「复制」按填入内容复制完整命令；点 ☆ 收藏。
· 右上角 Aa 切换大字 / 标准字；底部清单顶部小横条可按住上下拖动高度。
· 在线版：https://kelebuleovo.github.io/dst-recipe-calculator/

数据版本 v${meta.version} · ${meta.updated} · 图标与游戏数据版权归 Klei Entertainment，仅供玩家非商业查询。
`;

const liteReadme = `荒野手记 · 饥荒联机版配方与烹饪图鉴（本地双文件版）
====================================================

解压后保持 index.html 与 dst-data.js 在同一个文件夹：
  · index.html    页面与脚本
  · dst-data.js   全部数据与图标
电脑直接双击 index.html 用浏览器打开；iPhone Koder 使用说明见 Koder 版 README。
在线版：https://kelebuleovo.github.io/dst-recipe-calculator/
`;

const obsidianMd = `# 荒野手记 · 饥荒配方计算器（本地版）

把 \`饥荒配方计算器.html\` 和本笔记放在 Obsidian 库的同一个文件夹，安装并启用 **Embed HTML** 插件（mnaoumov 出品），本笔记即可嵌入显示：

![[饥荒配方计算器.html|width: 100%; height: 84vh; min-height: 600px]]

也可以直接双击 \`饥荒配方计算器.html\` 或 \`Open-Calculator.bat\` 用浏览器打开。
手机端推荐使用 Koder 双文件版，或访问在线版：https://kelebuleovo.github.io/dst-recipe-calculator/

数据版本 v${meta.version} · ${meta.updated}
`;

const bat = '@echo off\r\nfor %%f in ("%~dp0*.html") do start "" "%%f"\r\n';

fs.writeFileSync(path.join(OUT, 'dst-recipe-calculator-koder.zip'), makeZip([
  { name: 'dst-recipe-calculator/README.txt', data: koderReadme },
  { name: 'dst-recipe-calculator/index.html', data: twoFileHtml },
  { name: 'dst-recipe-calculator/dst-data.js', data: dataJs }
]));
fs.writeFileSync(path.join(OUT, 'dst-recipe-calculator-lite.zip'), makeZip([
  { name: 'dst-recipe-calculator/README.txt', data: liteReadme },
  { name: 'dst-recipe-calculator/index.html', data: twoFileHtml },
  { name: 'dst-recipe-calculator/dst-data.js', data: dataJs }
]));
fs.writeFileSync(path.join(OUT, 'dst-recipe-calculator-obsidian.zip'), makeZip([
  { name: 'dst-recipe-calculator-obsidian/饥荒配方计算器.html', data: singleHtml },
  { name: 'dst-recipe-calculator-obsidian/饥荒配方计算器.md', data: obsidianMd },
  { name: 'dst-recipe-calculator-obsidian/Open-Calculator.bat', data: bat }
]));

const releaseReadme = `# release · 手机可直接使用的产物

版本 v${meta.version} · 更新于 ${meta.updated} · 制作 ${meta.counts.craftItems} 件 / 料理 ${meta.counts.cookRecipes} 道 / 食材 ${meta.counts.cookIngredients} 种 / 命令 联机 ${meta.counts.commandsDst} 条 · 单机 ${meta.counts.commandsSp} 条

| 文件 | 说明 |
| --- | --- |
| \`index.html\` | 单文件版：发到手机后用 Safari / Chrome 直接打开；也是 GitHub Pages 首页 |
| \`dst-recipe-calculator-koder.zip\` | iPhone Koder 双文件版：解压后把 index.html 与 dst-data.js 一起导入 Koder 同一目录，点 index.html → 眼睛图标预览 |
| \`dst-recipe-calculator-lite.zip\` | 本地双文件版：解压后双击 index.html |
| \`dst-recipe-calculator-obsidian.zip\` | Obsidian 本地包：单文件 HTML + 嵌入笔记 + Windows 启动脚本 |

顶部五个页面：制作 / 烹饪 / 食材属性 / 烹饪查询 / 命令。在线版：https://kelebuleovo.github.io/dst-recipe-calculator/

本目录由 \`npm run build\` 生成，请勿手改；源码与维护说明见仓库根目录 README.md 与 AGENTS.md。
`;
fs.writeFileSync(path.join(OUT, 'README.md'), releaseReadme);

const kb = n => (n / 1024).toFixed(0) + ' KB';
console.log('构建完成 → release/');
for (const f of ['index.html', 'dst-recipe-calculator-koder.zip', 'dst-recipe-calculator-lite.zip', 'dst-recipe-calculator-obsidian.zip']) {
  console.log('  ' + f.padEnd(38) + kb(fs.statSync(path.join(OUT, f)).size));
}
console.log(`  数据版本 v${meta.version} · ${meta.updated} · 制作 ${meta.counts.craftItems} 件 / 料理 ${meta.counts.cookRecipes} 道 / 食材 ${meta.counts.cookIngredients} 种 / 命令 联机 ${meta.counts.commandsDst} 条 · 单机 ${meta.counts.commandsSp} 条`);
