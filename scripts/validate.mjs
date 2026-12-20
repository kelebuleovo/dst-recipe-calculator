#!/usr/bin/env node
/**
 * 数据与产物自检（不需要浏览器）。
 * 用法：node scripts/validate.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');
const readJson = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const fail = [];
const ok = [];
const assert = (cond, msg) => { (cond ? ok : fail).push(msg); };

const craft = readJson(path.join(SRC, 'data', 'craft.json'));
const cook = readJson(path.join(SRC, 'data', 'cook.json'));
const meta = readJson(path.join(SRC, 'data', 'meta.json'));
const ingDishes = readJson(path.join(SRC, 'data', 'ing-dishes.json'));
const commands = readJson(path.join(SRC, 'data', 'commands.json'));
const icons = p => path.join(SRC, 'assets', 'icons', p);

/* --- 制作数据 --- */
assert(craft.items.length === meta.counts.craftItems, `制作物品数量与 meta 一致 (${craft.items.length})`);
assert(craft.items.filter(it => String(it.r) in craft.lists.all.reduce((a, id) => (a[id] = 1, a), {})).length > 0, 'lists.all 有内容');
const craftIconFiles = fs.readdirSync(icons('craft')).map(f => f.replace(/\.webp$/, ''));
assert(new Set(craftIconFiles).size === craftIconFiles.length, 'craft 图标文件名无重复');
assert(craft.items.every(it => craftIconFiles.includes(String(it.r))), '每件制作物品都有图标文件');
for (const f of craft.filters) {
  assert(f.iconKey === null || f.iconKey === 'other' || fs.existsSync(icons(`filter/${f.iconKey}.webp`)), `分类 ${f.k} 图标存在`);
}

/* --- 烹饪数据 --- */
assert(cook.rec.length === 81, `料理 81 道 (${cook.rec.length})`);
assert(cook.ing.length === 145, `食材 145 种 (${cook.ing.length})`);
assert(cook.rec.length === meta.counts.cookRecipes && cook.ing.length === meta.counts.cookIngredients, '烹饪数量与 meta 一致');
const recIds = new Set(cook.rec.map(r => r.id));
const ingIds = new Set(cook.ing.map(r => r.id));
assert(recIds.size === cook.rec.length, '料理 id 无重复');
assert(ingIds.size === cook.ing.length, '食材 id 无重复');
assert(cook.ing.every(it => fs.existsSync(icons(`ing/${it.id}.webp`))), '每个食材都有图标');
assert(cook.rec.every(r => fs.existsSync(icons(`rec/${r.id}.webp`))), '每道料理都有图标');
assert(cook.rec.every(r => typeof r.test === 'string' && r.test.length > 0), '每道料理都有判定式');
assert(cook.core.every(id => ingIds.has(id)), 'core 补料列表都存在于食材表');

/* --- 判定式可编译 + 推荐配方自洽 --- */
const TAGS = ['meat','monster','fish','fruit','veggie','egg','sweetener','dairy','frozen','inedible','magic','fat','seed','decoration','dried','precook'];
const ingMap = new Map(cook.ing.map(x => [x.id, x]));
const compiled = cook.rec.map(r => {
  try { return new Function('names', 'tags', 'return (' + r.test + ')'); }
  catch (e) { fail.push(`判定式无法编译: ${r.id} (${e.message})`); return () => false; }
});
function winners(ids, portable) {
  const names = {}, tags = {};
  for (const t of TAGS) tags[t] = 0;
  for (const id of ids) {
    const it = ingMap.get(id); if (!it) return null;
    names[id] = (names[id] || 0) + 1;
    for (const k in it.tg) if (it.tg[k]) tags[k] = Math.round(((tags[k] || 0) + it.tg[k]) * 1000) / 1000;
  }
  let best = -Infinity, wins = [];
  cook.rec.forEach((r, i) => {
    if (!portable && r.w) return;
    if (compiled[i](names, tags)) {
      if (r.pr > best) { best = r.pr; wins = [r.id]; }
      else if (r.pr === best) wins.push(r.id);
    }
  });
  return wins;
}
const combosChecked = [];
for (const r of cook.rec) {
  for (const combo of r.combos || []) {
    assert(combo.length === 4 && combo.every(id => ingIds.has(id)), `示例配方食材合法: ${r.id}`);
    const w = winners(combo, r.w);
    assert(w && w.includes(r.id), `示例配方产出正确: ${r.id} <- ${combo.join('+')}`);
    combosChecked.push(r.id);
  }
}
assert(combosChecked.length >= 50, `已校验示例配方组合 ${combosChecked.length} 组`);

/* --- 食材→料理反查 --- */
let dshCount = 0, dshBad = 0;
for (const it of cook.ing) {
  const d = ingDishes[it.id];
  if (!d) { fail.push('缺少反查数据: ' + it.id); continue; }
  for (const rid of [...d.key, ...d.fill]) {
    dshCount++;
    if (!recIds.has(rid)) { dshBad++; fail.push(`反查包含未知料理: ${it.id} -> ${rid}`); }
  }
}
assert(dshBad === 0 && dshCount > 1000, `食材→料理反查有效 (${dshCount} 条引用)`);

/* --- 命令数据 --- */
{
  const eds = commands.editions || {};
  assert(Object.keys(eds).length === 2 && eds.dst && eds.sp, '命令包含联机版 / 单机版两个版本');
  const allIds = new Set();
  for (const ed of ['dst', 'sp']) {
    const e = eds[ed];
    if (!e) continue;
    const cats = e.cats || [];
    const wantCats = ed === 'dst' ? 6 : 5;
    assert(cats.length === wantCats, `${ed} 命令分类 ${wantCats} 个 (${cats.length})`);
    const catKeys = new Set(cats.map(c => c.k));
    assert(new Set(cats.map(c => c.k)).size === cats.length, `${ed} 命令分类 key 无重复`);
    assert(Array.isArray(e.items) && e.items.length > 0, `${ed} 命令有内容 (${e.items ? e.items.length : 0})`);
    const wantN = ed === 'dst' ? meta.counts.commandsDst : meta.counts.commandsSp;
    assert(e.items.length === wantN, `${ed} 命令数量与 meta 一致 (${e.items.length})`);
    for (const it of e.items) {
      assert(typeof it.id === 'string' && it.id.length > 0 && !allIds.has(it.id), `命令 id 唯一: ${it.id}`);
      allIds.add(it.id);
      assert(catKeys.has(it.cat), `命令分类合法: ${it.id}`);
      assert(it.title && it.en && it.desc, `命令有标题 / 英文名 / 说明: ${it.id}`);
      assert(typeof it.cmd === 'string' && it.cmd.length > 0, `命令正文非空: ${it.id}`);
      const markers = [...it.cmd.matchAll(/\{\{(\w+)\}\}/g)].map(m => m[1]);
      const params = it.p || [];
      const pkeys = params.map(p => p.k);
      assert(new Set(pkeys).size === pkeys.length, `参数 key 无重复: ${it.id}`);
      assert(new Set(markers).size === new Set(pkeys).size && markers.every(k => pkeys.includes(k)) && pkeys.every(k => markers.includes(k)),
        `命令占位符与参数一一对应: ${it.id}`);
      assert(params.every(p => p.k && p.ph), `参数都有提示文字: ${it.id}`);
      const rest = it.cmd.replace(/\{\{\w+\}\}/g, '');
      assert(!rest.includes('{{') && !rest.includes('}}'), `占位符闭合完整: ${it.id}`);
    }
  }
  assert(allIds.size === (eds.dst?.items?.length || 0) + (eds.sp?.items?.length || 0), '联机版 / 单机版命令 id 全局唯一');
  const countAll = eds.sp?.items?.find(it => it.title === '统计全部实体数量');
  assert(!!countAll && countAll.cmd === 'c_countallprefabs()', '单机版统计全部实体命令已修正为无参写法');
}

/* --- 文本完整性 --- */
const emptyReq = cook.rec.filter(r => !r.req || !r.req.trim()).map(r => r.id);
assert(emptyReq.length === 0, '每道料理都有属性要求文本');
assert(cook.ing.every(it => it.cn && it.en), '每个食材都有中英文名');
assert(cook.rec.every(r => r.cn && r.en), '每道料理都有中英文名');

console.log(`通过 ${ok.length} 项检查`);
if (fail.length) {
  console.error(`失败 ${fail.length} 项：`);
  for (const f of fail) console.error('  ✗ ' + f);
  process.exit(1);
}
console.log('全部数据校验通过。');
