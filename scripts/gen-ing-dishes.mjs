#!/usr/bin/env node
/**
 * 重新生成「食材 → 料理」反查表 src/data/ing-dishes.json。
 *
 * 算法：对每种食材 i，枚举 [i, a, b, c]（a≤b≤c，均取自 cook.core 的 66 种核心食材），
 * 用与前端相同的 4 格判定 + 优先级裁决计算产出料理；记录所有能被 i 参与做出的料理。
 * 分类：
 *   key  = 判定式点名 names.<i>，或 i 提供了判定式正向引用的属性度
 *   fill = 其余（只作为填充 / 搭配）
 *
 * 仅在增删料理/食材或修改 test 判定式后需要重跑；约 2–3 分钟。
 * 用法：node scripts/gen-ing-dishes.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cook = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/cook.json'), 'utf8'));
const ing = cook.ing, rec = cook.rec, core = cook.core;
const ingMap = new Map(ing.map(x => [x.id, x]));
const TAGS = ['meat', 'monster', 'fish', 'fruit', 'veggie', 'egg', 'sweetener', 'dairy', 'frozen', 'inedible', 'magic', 'fat', 'seed', 'decoration', 'dried', 'precook'];

const fns = rec.map(r => {
  try { return new Function('names', 'tags', 'return (' + r.test + ')'); }
  catch (e) { throw new Error(`判定式无法编译: ${r.id} (${e.message})`); }
});
const coreMissing = core.filter(id => !ingMap.has(id));
if (coreMissing.length) throw new Error('core 中存在未知食材: ' + coreMissing.join(', '));

// 预计算核心三连（可重复、按非降序）
const triples = [];
for (let a = 0; a < core.length; a++) {
  for (let b = a; b < core.length; b++) {
    for (let c = b; c < core.length; c++) {
      const names = {};
      for (const x of [a, b, c]) names[core[x]] = (names[core[x]] || 0) + 1;
      const tags = {};
      for (const t of TAGS) tags[t] = 0;
      for (const x of [a, b, c]) {
        const tg = ingMap.get(core[x]).tg;
        for (const k in tg) if (tg[k]) tags[k] = Math.round(((tags[k] || 0) + tg[k]) * 1000) / 1000;
      }
      triples.push({ names, tags });
    }
  }
}
console.log(`核心食材 ${core.length} 种，三连组合 ${triples.length} 组，开始枚举 ${ing.length} 种食材…`);
const t0 = Date.now();
const out = {};
let done = 0;

for (const it of ing) {
  let remaining = rec.map((r, i) => i).filter(i => rec[i].id !== 'wetgoop');
  const found = new Set();
  for (const tr of triples) {
    if (!remaining.length) break;
    const names = { [it.id]: 1 };
    for (const k in tr.names) names[k] = (names[k] || 0) + tr.names[k];
    const tags = {};
    for (const t of TAGS) tags[t] = Math.round(((tr.tags[t] || 0) + (it.tg[t] || 0)) * 1000) / 1000;

    let bestN = -Infinity, winN = [], bestP = -Infinity, winP = [];
    for (let ri = 0; ri < rec.length; ri++) {
      const r = rec[ri];
      let ok = false;
      try { ok = fns[ri](names, tags); } catch (e) { ok = false; }
      if (!ok) continue;
      if (!r.w) {
        if (r.pr > bestN) { bestN = r.pr; winN = [ri]; }
        else if (r.pr === bestN) winN.push(ri);
      }
      if (r.pr > bestP) { bestP = r.pr; winP = [ri]; }
      else if (r.pr === bestP) winP.push(ri);
    }
    let changed = false;
    for (const ri of winN.concat(winP)) {
      if (!found.has(ri)) { found.add(ri); changed = true; }
    }
    if (changed) remaining = remaining.filter(ri => !found.has(ri));
  }

  // 按料理原始顺序输出，便于稳定 diff
  const key = [], fill = [];
  for (let ri = 0; ri < rec.length; ri++) {
    if (!found.has(ri)) continue;
    const r = rec[ri];
    let isKey = new RegExp('names\\.' + it.id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(r.test);
    if (!isKey) {
      const t2 = r.test.replace(/!\s*tags\.\w+/g, '').replace(/not\s+tags\.\w+/g, '');
      for (const k in it.tg) {
        if (it.tg[k] > 0 && new RegExp('tags\\.' + k + '\\b').test(t2)) { isKey = true; break; }
      }
    }
    (isKey ? key : fill).push(r.id);
  }
  out[it.id] = { key, fill };
  done++;
  if (done % 10 === 0 || done === ing.length) {
    console.log(`  ${done}/${ing.length}  ${it.id}  key ${key.length} / fill ${fill.length}  (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
  }
}
fs.writeFileSync(path.join(ROOT, 'src/data/ing-dishes.json'), JSON.stringify(out));
console.log(`已写入 src/data/ing-dishes.json（${((Date.now() - t0) / 1000).toFixed(0)}s）。请运行 npm run validate。`);
