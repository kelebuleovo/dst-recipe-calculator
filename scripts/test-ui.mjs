#!/usr/bin/env node
/**
 * 手机视口 UI 回归测试（Playwright + 本机 Chrome）。
 * 用法：
 *   npm run test:ui
 *   可选环境变量：CHROME_PATH（指定浏览器路径）、SHOT_DIR（截图输出目录）
 * 测试对象：release/index.html（单文件产物，先自动构建）。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SHOTS = process.env.SHOT_DIR || path.join(ROOT, 'scripts', '_shots');
fs.mkdirSync(SHOTS, { recursive: true });
const readJson = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const COOK = readJson('src/data/cook.json');

function chromePath() {
  const cands = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'
  ].filter(Boolean);
  return cands.find(p => fs.existsSync(p));
}
const exe = chromePath();
if (!exe) {
  console.error('未找到 Chrome / Edge，可设置 CHROME_PATH 后重试。');
  process.exit(2);
}

let passed = 0, failed = 0;
const check = (cond, name, extra = '') => {
  if (cond) { passed++; console.log('  ok   ' + name); }
  else { failed++; console.error('  FAIL ' + name + (extra ? ' — ' + extra : '')); }
};
const log = (...a) => console.log(...a);

const browser = await chromium.launch({ executablePath: exe, headless: true });
const ctx = await browser.newContext({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));
page.on('console', m => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });
const url = pathToFileURL(path.join(ROOT, 'release', 'index.html')).href;
const wait = ms => page.waitForTimeout(ms);
const shot = n => page.screenshot({ path: path.join(SHOTS, n) });

await page.goto(url);
await wait(600);

/* ---------- 制作 ---------- */
log('\n[制作]');
check(await page.locator('.mtab').count() === 4, '顶部 4 个主选项');
check(await page.locator('#grid .tile').count() === 919, '制作网格 919 件物品');
check(await page.locator('#cats .cat').count() === 40, '40 个分类');
await shot('01-craft.png');
{
  const before = await page.evaluate(() => document.getElementById('results').getBoundingClientRect().height);
  const bb = await page.locator('#results .resize-bar').boundingBox();
  await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2);
  await page.mouse.down();
  await page.mouse.move(bb.x + bb.width / 2, bb.y - 140, { steps: 8 });
  await page.mouse.up();
  const after = await page.evaluate(() => document.getElementById('results').getBoundingClientRect().height);
  check(after > before + 80, '原料清单可拖动高度', `${Math.round(before)} -> ${Math.round(after)}`);
}
await page.locator('#grid .tile').first().click();
await wait(260);
await page.locator('#sheetConfirm').click();
await wait(260);
check(await page.locator('#selectedStrip .sel-chip').count() === 1, '制作加法：加入清单');
check((await page.locator('#resSummary').innerText()).includes('直接'), '原料清单显示直接/底层统计');

/* ---------- 字号切换 ---------- */
log('\n[字号 Aa]');
await page.locator('#densityBtn').click();
check(await page.locator('#app').evaluate(el => el.classList.contains('comfy')), '切换大字模式');
await page.locator('#densityBtn').click();
check(!(await page.locator('#app').evaluate(el => el.classList.contains('comfy'))), '切回标准字');

/* ---------- 烹饪 ---------- */
log('\n[烹饪]');
await page.locator('.mtab[data-tab="cook"]').click();
await wait(200);
check(await page.locator('#cookList .crow').count() === 81, '烹饪列表 81 道');
{
  const topHp = COOK.rec.slice().sort((a, b) => b.hp - a.hp || b.hu - a.hu)[0];
  await page.locator('#cookSortBtn').click();
  await wait(300);
  await page.locator('#choiceList [data-ch="hp"]').click();
  await wait(250);
  const first = await page.locator('#cookList .crow').first().getAttribute('data-dish');
  check(first === topHp.id, '排序：回血从高到低', `first=${first} expect=${topHp.id}`);
}
{
  const wigN = COOK.rec.filter(r => !r.ined && (r.ft === 'meat' || r.ft === 'goodies')).length;
  await page.locator('#cookRoleBtn').click();
  await wait(300);
  await page.locator('#choiceList [data-ch="wigfrid"]').click();
  await wait(250);
  check(await page.locator('#cookList .crow').count() === wigN, `忌口：薇格弗德（${wigN} 道）`);
  await page.locator('#cookRoleBtn').click();
  await wait(300);
  await page.locator('#choiceList [data-ch="all"]').click();
  await wait(250);
  await page.locator('#cookSortBtn').click();
  await wait(300);
  await page.locator('#choiceList [data-ch="default"]').click();
  await wait(250);
  check(await page.locator('#cookList .crow').count() === 81, '重置筛选后 81 道');
}
await shot('02-cook.png');
await page.fill('#search', '水饺');
await wait(200);
check(await page.locator('#cookList .crow').count() === 1 && (await page.locator('#cookList .crow').first().innerText()).startsWith('波兰水饺'), '烹饪搜索「水饺」');
await page.fill('#search', '');
await page.dispatchEvent('#search', 'input');
await wait(200);
await page.locator('#cookList .crow[data-dish="meatballs"]').click();
await wait(320);
check((await page.locator('#dishName').innerText()) === '肉丸', '料理详情：肉丸');
check(await page.locator('#dishStats .dstat').count() === 5, '料理详情 5 项数值');
check(await page.locator('#dishCombos .combo-line').count() === 2, '肉丸推荐配方 2 组');
await shot('03-dish.png');
await page.locator('#dishClose').click();
await wait(300);

/* ---------- 食材属性 ---------- */
log('\n[食材属性]');
await page.locator('.mtab[data-tab="ing"]').click();
await wait(220);
check(await page.locator('#ingList .irow').count() === 145, '食材属性 145 种');
{
  const exp = COOK.ing.filter(it => it.tg.meat > 0 && it.tg.egg > 0).length;
  await page.locator('#ingSeg .seg[data-tag="meat"]').click();
  await wait(120);
  await page.locator('#ingSeg .seg[data-tag="egg"]').click();
  await wait(120);
  check(await page.locator('#ingList .irow').count() === exp, `属性多选：肉度 + 蛋度 = ${exp} 种`);
  await page.locator('#ingSeg .seg[data-tag=""]').click();
  await wait(120);
  check(await page.locator('#ingList .irow').count() === 145, '属性筛选重置');
}
await shot('04-ing.png');
await page.locator('#ingList .irow[data-ing="meat"]').click();
await wait(320);
check((await page.locator('#ingSheetName').innerText()) === '肉', '食材详情：肉');
check(await page.locator('#ingKeyList .dishchip').count() > 0, '食材详情：需要它的料理');
check(await page.locator('#ingFillList .dishchip').count() > 0, '食材详情：可搭配料理');
await shot('05-ingsheet.png');
{
  const keyRid = await page.locator('#ingKeyList .dishchip').first().getAttribute('data-ingdish');
  await page.locator('#ingKeyList .dishchip').first().click();
  await wait(320);
  check((await page.locator('#dishName').innerText()).length > 0, '食材详情内点料理打开料理详情');
  check(await page.locator('#dishOverlay').evaluate(el => el.classList.contains('open') && Number(el.style.zIndex) > 50), '料理详情覆盖在食材详情之上');
  await page.keyboard.press('Escape');
  await wait(260);
  check(!(await page.locator('#dishOverlay').evaluate(el => el.classList.contains('open'))), 'Esc 只关闭最上层料理详情');
  check(await page.locator('#ingOverlay').evaluate(el => el.classList.contains('open')), '食材详情仍保持打开');
  await page.locator('#ingClose').click();
  await wait(260);
  log('  (示例关键料理: ' + keyRid + ')');
}

/* ---------- 烹饪查询 ---------- */
log('\n[烹饪查询]');
await page.locator('.mtab[data-tab="query"]').click();
await wait(220);
check(await page.locator('#qGrid .tile').count() === 145, '查询页食材选择 145 种');
check((await page.locator('#qResultSections').innerText()).includes('选择你有的食材'), '空状态提示');
for (const id of ['meat', 'meat', 'ice', 'ice']) {
  await page.locator(`#qGrid [data-qing="${id}"]`).click();
}
await wait(1300);
check((await page.locator('#qResSummary').innerText()).includes('可做 1 道'), '肉×2 + 冰×2 可做 1 道');
check(await page.locator('#qResultSections .qcard.bright[data-qdish="meatballs"]').count() === 1, '高亮显示肉丸');
check((await page.locator('#qResultSections .qcard.bright[data-qdish="meatballs"]').innerText()).includes('冰 ×2'), '显示可行组合');
await shot('06-query.png');

// 同优先级随机概率
await page.locator('#qClear').click();
await wait(260);
for (const id of ['meat', 'carrot', 'corn', 'fishmeat_small']) await page.locator(`#qGrid [data-qing="${id}"]`).click();
await wait(1300);
{
  const txt = await page.locator('#qResultSections .qcard.bright').allInnerTexts();
  check(txt.length === 2 && txt.some(t => t.includes('鱼肉玉米卷') && t.includes('随机 50%')) && txt.some(t => t.includes('辣椒炖肉') && t.includes('随机 50%')), '同优先级并列显示「随机 50%」', String(txt.length));
  await page.locator('#qResultSections .qcard.bright').first().click();
  await wait(300);
  check((await page.locator('#dishQueryNote').innerText()).includes('随机 50%'), '查询来源的料理详情显示随机概率');
  await page.locator('#dishClose').click();
  await wait(320);
}

// 多组合
await page.locator('#qClear').click();
await wait(240);
for (const id of ['smallmeat', 'smallmeat', 'smallmeat', 'berries', 'berries', 'berries']) await page.locator(`#qGrid [data-qing="${id}"]`).click();
await wait(1300);
{
  const card = page.locator('#qResultSections .qcard.bright[data-qdish="meatballs"]');
  check(await card.count() === 1 && (await card.innerText()).includes('共 3 种组合'), '可做料理显示组合数量（共 3 种）');
  await card.click();
  await wait(320);
  const note = await page.locator('#dishQueryNote').innerText();
  check(note.includes('共 3 种'), '料理详情列出全部可行组合');
  await page.locator('#dishClose').click();
  await wait(320);
}

// 食材方案保存 / 载入 / 删除
await page.locator('#qPresetsBtn').click();
await wait(320);
await page.fill('#presetName', '测试冰箱');
await page.locator('#presetSave').click();
await wait(200);
check((await page.locator('#presetList').innerText()).includes('测试冰箱'), '保存食材方案');
await shot('07-presets.png');
await page.locator('#presetClose').click();
await wait(320);
await page.locator('#qClear').click();
await wait(260);
await page.locator('#qPresetsBtn').click();
await wait(320);
await page.locator('#presetList .preset-load').first().click();
await wait(1300);
check((await page.locator('#qBagSummary').innerText()).includes('2 种') && await page.locator('#qResultSections .qcard.bright[data-qdish="meatballs"]').count() === 1, '载入方案恢复食材与结果');
await page.locator('#qPresetsBtn').click();
await wait(320);
await page.locator('#presetList .preset-del').first().click();
await wait(250);
check(!(await page.locator('#presetList').innerText()).includes('测试冰箱'), '删除方案');
await page.locator('#presetClose').click();
await wait(320);

// 便携锅
await page.locator('#qClear').click();
await wait(240);
for (const id of ['honey', 'honey', 'lightninggoathorn', 'ice']) {
  const q = { honey: '蜂蜜', lightninggoathorn: '伏特羊角', ice: '冰' }[id];
  await page.fill('#search', q);
  await page.dispatchEvent('#search', 'input');
  await wait(120);
  await page.locator(`#qGrid [data-qing="${id}"]`).first().click();
  await wait(100);
}
await page.fill('#search', '');
await page.dispatchEvent('#search', 'input');
await wait(1100);
check(await page.locator('#qResultSections .qcard.bright[data-qdish="voltgoatjelly"]').count() === 0, '普通锅不含沃利专属');
await page.locator('#qPortable').check();
await wait(1200);
check(await page.locator('#qResultSections .qcard.bright[data-qdish="voltgoatjelly"]').count() === 1, '便携锅出现伏特羊肉冻');

// 拖动结果面板
await wait(350);
{
  const before = await page.evaluate(() => document.getElementById('qResults').getBoundingClientRect().height);
  const bb = await page.locator('#qResults .resize-bar').boundingBox();
  await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2);
  await page.mouse.down();
  await page.mouse.move(bb.x + bb.width / 2, bb.y - 100, { steps: 6 });
  await page.mouse.up();
  const after = await page.evaluate(() => document.getElementById('qResults').getBoundingClientRect().height);
  check(after > before + 60, '烹饪查询结果面板可拖动高度', `${Math.round(before)} -> ${Math.round(after)}`);
}

/* ---------- 大字 & 窄屏截图 ---------- */
log('\n[大字 / 窄屏]');
await page.locator('.mtab[data-tab="cook"]').click();
await wait(200);
await page.locator('#densityBtn').click();
await wait(200);
await shot('08-cook-comfy.png');
await page.locator('.mtab[data-tab="ing"]').click();
await wait(200);
await shot('09-ing-comfy.png');
await page.locator('#densityBtn').click();
await page.setViewportSize({ width: 360, height: 780 });
await wait(300);
await page.locator('.mtab[data-tab="cook"]').click();
await wait(200);
await shot('10-cook-360.png');
await page.locator('.mtab[data-tab="query"]').click();
await wait(200);
await shot('11-query-360.png');

check(errors.length === 0, '无脚本报错', errors.join(' | '));
await browser.close();
console.log(`\n结果：通过 ${passed} 项，失败 ${failed} 项。截图目录：${SHOTS}`);
if (failed) process.exit(1);
