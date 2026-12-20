const DATA = window.__DST_DATA__;
(function(){
  'use strict';
  const items = DATA.items, materials = DATA.materials, icons = DATA.icons, matIcons = DATA.matIcons;
  const filters = DATA.filters, lists = DATA.lists;
  const byId = new Map(items.map(it => [String(it.r), it]));
  const STORE_KEY = 'dst_recipe_calc_v1';
  const FALLBACK_ICON = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="25" fill="#2d2219" stroke="#f2b84b" stroke-width="2.5"/><path d="M32 17l4.3 9.5 10.4 1.3-7.7 7 2.1 10.2L32 40l-9.1 5 2.1-10.2-7.7-7 10.4-1.3z" fill="#f2b84b" opacity=".9"/></svg>');

  const GROUP_ICONS = {
    '全部':'<rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/>',
    '工具':'<path d="M4 20 16.5 7.5"/><path d="M8 4c4.8-.3 9 1.4 12 5.5-4.1-.8-7.7.3-10.5 3"/><path d="m13 6 5 5"/>',
    '武器':'<path d="M4 4l13 13M20 4 7 17"/><path d="m14 19 5-5M10 19l-5-5"/><path d="M4 4h3M17 4h3"/>',
    '护甲':'<path d="M12 3l7 2.8v5.4c0 4.4-2.9 7.4-7 9.8-4.1-2.4-7-5.4-7-9.8V5.8z"/><path d="M9 11.5h6"/>',
    '衣物':'<path d="M8.5 4 4 7l2 4 2-1v10h8V10l2 1 2-4-3.5-3-2 2h-4z"/>',
    '照明':'<path d="M12 3c1 4 5 5.2 5 10a5 5 0 0 1-10 0c0-2 1-3.2 2-5 0 1.8.8 3 2 3.2 0-3 .2-5.4 1-8.2z"/><path d="M12 21v-2"/>',
    '魔法':'<path d="M12 2.5l2.2 7.3 7.3 2.2-7.3 2.2L12 21.5l-2.2-7.3L2.5 12l7.3-2.2z"/><path d="M19 3v4M17 5h4"/>',
    '建筑':'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    '装饰':'<circle cx="12" cy="12" r="2.3"/><path d="M12 2.8c2.3 1.8 2.3 4.4 0 6.2-2.3-1.8-2.3-4.4 0-6.2zM12 21.2c-2.3-1.8-2.3-4.4 0-6.2 2.3 1.8 2.3 4.4 0 6.2zM2.8 12c1.8-2.3 4.4-2.3 6.2 0-1.8 2.3-4.4 2.3-6.2 0zM21.2 12c-1.8 2.3-4.4 2.3-6.2 0 1.8-2.3 4.4-2.3 6.2 0z"/>',
    '精炼':'<path d="M9 3h6M10 3v6.2L4.8 18a1.8 1.8 0 0 0 1.6 2.7h11.2a1.8 1.8 0 0 0 1.6-2.7L14 9.2V3"/><path d="M7.3 15h9.4"/>',
    '烹饪':'<path d="M4 10.5h16v6.3a3.2 3.2 0 0 1-3.2 3.2H7.2A3.2 3.2 0 0 1 4 16.8z"/><path d="M2 11.5h2M20 11.5h2M9 7.5c0-2 2-2 2-4M13 7.5c0-2 2-2 2-4"/>',
    '钓鱼航海':'<path d="M3 12c4.2-5 9.5-5 14 0-4.5 5-9.8 5-14 0z"/><path d="M17 12l4-3.2v6.4z"/><circle cx="7.2" cy="11" r=".9" fill="currentColor" stroke="none"/>',
    '角色专属':'<circle cx="12" cy="7.8" r="3.4"/><path d="M5 21c.8-4.3 3.7-6.5 7-6.5s6.2 2.2 7 6.5"/>',
    '商店活动':'<path d="M5.2 8h13.6L20 20.5H4z"/><path d="M9 8V6.3a3 3 0 0 1 6 0V8"/>',
    'other':'<circle cx="5" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.5" fill="currentColor" stroke="none"/>'
  };

  const $ = id => document.getElementById(id);
  const els = {
    cats: $('cats'), grid: $('grid'), gridMeta: $('gridMeta'), gridWrap: $('gridWrap'),
    search: $('search'), clearSearch: $('clearSearch'),
    results: $('results'), resHead: $('resHead'), resSummary: $('resSummary'), clearAll: $('clearAll'), toggleBtn: $('toggleBtn'),
    selectedStrip: $('selectedStrip'), resultSections: $('resultSections'),
    overlay: $('overlay'), sheetIcon: $('sheetIcon'), sheetName: $('sheetName'), sheetEn: $('sheetEn'),
    sheetTags: $('sheetTags'), sheetStation: $('sheetStation'), recipeHint: $('recipeHint'), recipeLines: $('recipeLines'),
    qtyInput: $('qtyInput'), qtyMinus: $('qtyMinus'), qtyPlus: $('qtyPlus'), quickQty: $('quickQty'),
    liveSummary: $('liveSummary'), sheetRemove: $('sheetRemove'), sheetConfirm: $('sheetConfirm'), sheetClose: $('sheetClose'),
    infoOverlay: $('infoOverlay'), infoBtn: $('infoBtn'), infoClose: $('infoClose'), infoOk: $('infoOk'),
    catsMore: $('catsMore'), filterOverlay: $('filterOverlay'), filterGrid: $('filterGrid'), filterClose: $('filterClose'),
    toast: $('toast')
  };

  let activeFilter = 'all';
  let query = '';
  let selection = loadSelection();
  let sheetItem = null;
  let resultsCollapsed = false;
  let toastTimer = null;

  function esc(s){
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }
  function loadSelection(){
    const m = new Map();
    try{
      const raw = localStorage.getItem(STORE_KEY);
      if(raw){
        const obj = JSON.parse(raw);
        Object.keys(obj).forEach(k => {
          const q = parseInt(obj[k], 10);
          if(byId.has(k) && q >= 1 && q <= 999) m.set(k, Math.min(q, 999));
        });
      }
    }catch(e){}
    return m;
  }
  function saveSelection(){
    try{
      const obj = {};
      selection.forEach((q, k) => { obj[k] = q; });
      localStorage.setItem(STORE_KEY, JSON.stringify(obj));
    }catch(e){}
  }
  function toast(msg){
    els.toast.textContent = msg;
    let bottom = 24;
    const panel = (typeof activeTab !== 'undefined' && activeTab === 'query') ? document.getElementById('qResults') : els.results;
    if(panel){
      const rect = panel.getBoundingClientRect();
      if(rect.height > 0 && rect.top > 0) bottom = Math.max(18, window.innerHeight - rect.top + 10);
    }
    els.toast.style.bottom = bottom + 'px';
    els.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove('show'), 1600);
  }
  function hideToast(){ clearTimeout(toastTimer); els.toast.classList.remove('show'); }
  function norm(s){ return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim(); }

  /* ---------- calculation ---------- */
  function totalsFor(map, qty){
    const d = new Map(), x = new Map();
    for(const [mi, q] of (map.d || [])) d.set(mi, (d.get(mi) || 0) + q * qty);
    for(const [mi, q] of (map.x || [])) x.set(mi, (x.get(mi) || 0) + q * qty);
    return {d, x};
  }
  function calcSelection(){
    const direct = new Map(), base = new Map();
    selection.forEach((qty, id) => {
      const it = byId.get(id); if(!it) return;
      for(const [mi, q] of it.d) direct.set(mi, (direct.get(mi) || 0) + q * qty);
      for(const [mi, q] of it.x) base.set(mi, (base.get(mi) || 0) + q * qty);
    });
    return {direct, base};
  }
  function sortedEntries(map){
    return Array.from(map.entries()).filter(([,q]) => q > 0).sort((a,b) => (b[1] - a[1]) || (a[0] - b[0]));
  }
  function sumMap(map){ let s = 0; map.forEach(v => { s += v; }); return s; }
  function fmt(n){ return Number.isInteger(n) ? String(n) : (Math.round(n * 100) / 100).toString(); }

  /* ---------- tabs ---------- */
  function filterIconHtml(f){
    const isSvg = !f.icon || f.icon.indexOf('svg:') === 0;
    return isSvg
      ? `<svg viewBox="0 0 24 24" aria-hidden="true">${GROUP_ICONS[f.k] || GROUP_ICONS.other}</svg>`
      : `<img src="${f.icon}" alt="" aria-hidden="true">`;
  }
  function renderTabs(scrollActive){
    els.cats.innerHTML = filters.map(f =>
      `<button class="cat${f.k === activeFilter ? ' active' : ''}" data-filter="${esc(f.k)}" aria-pressed="${f.k === activeFilter}" title="${esc(f.label)}">` +
      filterIconHtml(f) + `<span>${esc(f.label)}</span></button>`
    ).join('');
    if(scrollActive){
      const active = els.cats.querySelector('.cat.active');
      if(active){
        const target = active.offsetLeft - (els.cats.clientWidth - active.offsetWidth) / 2;
        els.cats.scrollTo({left: Math.max(0, target), behavior: 'smooth'});
      }
    }
  }
  function renderFilterSheet(){
    els.filterGrid.innerHTML = filters.map(f =>
      `<button class="fcell${f.k === activeFilter ? ' active' : ''}" data-filter="${esc(f.k)}" aria-pressed="${f.k === activeFilter}">` +
      filterIconHtml(f) + `<span>${esc(f.label)}</span></button>`
    ).join('');
  }
  function openFilterSheet(){
    hideToast(); renderFilterSheet();
    els.filterOverlay.classList.add('open'); els.filterOverlay.setAttribute('aria-hidden', 'false');
  }
  function closeFilterSheet(){
    els.filterOverlay.classList.remove('open'); els.filterOverlay.setAttribute('aria-hidden', 'true');
  }
  function selectFilter(key){
    activeFilter = key;
    if(query){ query = ''; els.search.value = ''; els.clearSearch.hidden = true; }
    renderTabs(true); renderGrid(); els.gridWrap.scrollTop = 0;
  }

  /* ---------- grid ---------- */
  function searchItems(q){
    const nq = norm(q);
    if(!nq) return null;
    const tokens = nq.split(' ');
    const res = [];
    for(let i = 0; i < items.length; i++){
      const it = items[i];
      const hay = norm(it.cn + ' ' + it.en + ' ' + it.cat + ' ' + it.g + ' ' + it.st + ' ' + it.ing);
      let ok = true;
      for(const t of tokens){ if(hay.indexOf(t) === -1){ ok = false; break; } }
      if(ok){
        const cn = norm(it.cn), en = norm(it.en);
        let score = 3;
        if(cn === nq || en === nq) score = 0;
        else if(cn.indexOf(nq) === 0 || en.indexOf(nq) === 0) score = 1;
        else if(cn.indexOf(nq) !== -1 || en.indexOf(nq) !== -1) score = 2;
        res.push({it, score, i});
      }
    }
    res.sort((a,b) => (a.score - b.score) || (a.i - b.i));
    return res.map(x => x.it);
  }
  function visibleItems(){
    if(query.trim()) return searchItems(query);
    const seq = lists[activeFilter] || lists.all || [];
    return seq.map(id => byId.get(String(id))).filter(Boolean);
  }
  function renderGrid(){
    const list = visibleItems();
    const isSearch = !!query.trim();
    const af = filters.find(f => f.k === activeFilter) || filters[0];
    let metaLeft = isSearch
      ? `搜索 “<b>${esc(query.trim())}</b>” · <b>${list.length}</b> 件`
      : (activeFilter === 'all' ? `全部配方 · <b>${list.length}</b> 件` : `<b>${esc(af.label)}</b> · ${list.length} 件${activeFilter === 'other' ? '（未列入 wiki 分类）' : ''}`);
    els.gridMeta.innerHTML = `<span>${metaLeft}</span><span class="hint">${isSearch ? '支持原料名匹配' : '点图标选制作次数'}</span>`;

    if(!list.length){
      els.grid.innerHTML = `<div class="no-results"><div class="big">🔍</div><p>没有找到 “${esc(query.trim())}” 相关的配方。<br>试试更短的关键词，或中文 / 英文名。</p><button class="link-btn" data-action="clear-search">清除搜索</button></div>`;
      return;
    }
    let html = '';
    for(const it of list){
      const qty = selection.get(String(it.r));
      html += `<button class="tile${qty ? ' selected' : ''}" data-id="${it.r}" aria-label="${esc(it.cn)} ${esc(it.en)}${qty ? '，已选 ' + qty + ' 次' : ''}">` +
        `<span class="qty-badge">×${qty || ''}</span>` +
        `<img src="${icons[it.r]}" alt="" loading="lazy" decoding="async">` +
        `<span class="tile-name">${esc(it.cn)}</span></button>`;
    }
    els.grid.innerHTML = html;
  }

  /* ---------- results ---------- */
  function matCard(mi, q){
    const m = materials[mi] || {cn: '未知材料', en: ''};
    const icon = matIcons[mi] || FALLBACK_ICON;
    const en = m.en || '非物品消耗';
    return `<div class="mat-card" title="${esc(m.cn)} ${esc(m.en)} ×${fmt(q)}">` +
      `<img src="${icon}" alt="" loading="lazy" decoding="async">` +
      `<div class="mat-info"><div class="mat-cn">${esc(m.cn)}</div><div class="mat-en">${esc(en)}</div></div>` +
      `<div class="mat-qty">×${fmt(q)}</div></div>`;
  }
  function sectionHtml(title, hint, entries, cls){
    if(!entries.length) return '';
    const total = entries.reduce((s, [,q]) => s + q, 0);
    return `<section class="mat-section ${cls || ''}">` +
      `<div class="sec-head"><div class="sec-title"><span class="dot"></span>${esc(title)}${hint ? `<span class="sec-hint">${esc(hint)}</span>` : ''}</div>` +
      `<span class="sec-meta">${entries.length} 种 · ${fmt(total)} 件</span></div>` +
      `<div class="mat-grid">${entries.map(([mi, q]) => matCard(mi, q)).join('')}</div></section>`;
  }
  function renderResults(){
    els.results.classList.toggle('collapsed', resultsCollapsed);
    els.toggleBtn.setAttribute('aria-expanded', String(!resultsCollapsed));
    const isEmpty = selection.size === 0;
    els.clearAll.hidden = isEmpty;
    els.clearAll.disabled = isEmpty;

    if(isEmpty){
      els.resSummary.textContent = '尚未选择';
      els.selectedStrip.innerHTML = '';
      els.resultSections.innerHTML = `<div class="empty-state"><span class="arrow">↑</span><span>点上方物品图标，选好制作次数，<br>直接原料和底层材料会立即出现在这里。</span></div>`;
      return;
    }

    const {direct, base} = calcSelection();
    const dEntries = sortedEntries(direct), xEntries = sortedEntries(base);
    const dTotal = sumMap(direct), xTotal = sumMap(base);
    els.resSummary.textContent = `直接 ${fmt(dTotal)} 件 · 底层 ${fmt(xTotal)} 件`;

    let chips = '';
    selection.forEach((qty, id) => {
      const it = byId.get(id); if(!it) return;
      chips += `<div class="sel-chip">` +
        `<button class="chip-main" data-edit="${it.r}" aria-label="修改 ${esc(it.cn)} 的制作次数">` +
        `<img src="${icons[it.r]}" alt=""><span class="nm">${esc(it.cn)}</span><span class="qt">×${qty}</span></button>` +
        `<button class="chip-x" data-remove="${it.r}" aria-label="移除 ${esc(it.cn)}">×</button></div>`;
    });
    els.selectedStrip.innerHTML = chips;

    let sections = '';
    sections += sectionHtml('直接原料', '', dEntries, 'direct');
    sections += sectionHtml('底层材料', '完全展开', xEntries, 'base');
    if(!sections) sections = `<div class="empty-note">所选配方无需制作原料（如自动保龄球小游戏的场地建筑）。</div>`;
    els.resultSections.innerHTML = sections;
  }

  function renderAll(){
    renderTabs(true);
    renderGrid();
    renderResults();
  }

  /* ---------- quantity sheet ---------- */
  function clampQty(v){
    v = parseInt(v, 10);
    if(!isFinite(v) || v < 1) v = 1;
    if(v > 999) v = 999;
    return v;
  }
  function currentQty(){ return clampQty(els.qtyInput.value); }
  function updateLive(){
    const raw = els.qtyInput.value;
    const n = raw === '' ? 0 : clampQty(raw);
    const btns = els.quickQty.querySelectorAll('button');
    btns.forEach(b => b.classList.toggle('active', parseInt(b.dataset.q, 10) === n));
    if(!sheetItem){ els.liveSummary.textContent = ''; return; }
    const {d, x} = totalsFor(sheetItem, n);
    const dk = sortedEntries(d).length, xk = sortedEntries(x).length;
    const dt = sumMap(d), xt = sumMap(x);
    if(!n){ els.liveSummary.innerHTML = '请输入 1–999 之间的制作次数。'; return; }
    if(!dk && !xk){
      els.liveSummary.innerHTML = `本次制作 <b>${n}</b> 次：<b>无需任何制作原料</b>`;
    }else{
      els.liveSummary.innerHTML = `本次制作 <b>${n}</b> 次：直接原料 <b>${dk}</b> 种 / <b>${fmt(dt)}</b> 件 · 底层材料 <b>${xk}</b> 种 / <b>${fmt(xt)}</b> 件`;
    }
  }
  function setQty(v, select){
    els.qtyInput.value = clampQty(v);
    updateLive();
    if(select){ try{ els.qtyInput.select(); }catch(e){} }
  }
  function openSheet(id){
    const it = byId.get(String(id)); if(!it) return;
    sheetItem = it;
    const existing = selection.get(String(id)) || 0;
    els.sheetIcon.src = icons[it.r]; els.sheetIcon.alt = it.cn;
    els.sheetName.textContent = it.cn;
    els.sheetEn.textContent = it.en;
    els.sheetTags.innerHTML =
      `<span class="tag gold">${esc(it.g)}</span>` +
      (it.out && it.out !== '—' ? `<span class="tag">每次产出 ${esc(it.out)}</span>` : '') +
      (it.multi ? `<span class="tag multi">多配方</span>` : '');
    els.sheetStation.textContent = it.st ? ('制作站 / 解锁：' + it.st) : '';
    els.recipeHint.textContent = it.multi ? '多配方 · 计算按默认首条' : '';
    els.recipeLines.innerHTML = String(it.ing || '').split('\n').map(line => `<span class="recipe-line">${esc(line)}</span>`).join('');
    els.sheetRemove.hidden = !existing;
    els.sheetConfirm.textContent = existing ? '更新数量' : '加入清单';
    setQty(existing || 1, false);
    els.overlay.classList.add('open');
    els.overlay.setAttribute('aria-hidden', 'false');
    hideToast();
    setTimeout(() => { try{ els.sheetConfirm.focus({preventScroll:true}); }catch(e){} }, 60);
  }
  function closeSheet(){
    els.overlay.classList.remove('open');
    els.overlay.setAttribute('aria-hidden', 'true');
    sheetItem = null;
  }
  function confirmSheet(){
    if(!sheetItem) return;
    const id = String(sheetItem.r);
    const qty = currentQty();
    const isNew = !selection.has(id);
    selection.set(id, qty);
    saveSelection();
    const name = sheetItem.cn;
    closeSheet();
    resultsCollapsed = false;
    renderAll();
    toast((isNew ? '已加入：' : '已更新：') + name + ' ×' + qty);
  }
  function removeFromSelection(id){
    const it = byId.get(String(id));
    if(!it || !selection.has(String(id))) return;
    selection.delete(String(id));
    saveSelection();
    renderAll();
    toast('已移除：' + it.cn);
  }
  function removeSheetItem(){
    if(!sheetItem) return;
    const it = sheetItem;
    selection.delete(String(it.r));
    saveSelection();
    closeSheet();
    renderAll();
    toast('已移除：' + it.cn);
  }
  function clearAll(){
    if(!selection.size) return;
    selection.clear(); saveSelection(); resultsCollapsed = false; renderAll(); toast('已清空原料清单');
  }

  /* ---------- events ---------- */
  els.cats.addEventListener('click', e => {
    const b = e.target.closest('.cat'); if(!b) return;
    selectFilter(b.dataset.filter);
  });
  els.cats.addEventListener('wheel', e => {
    if(Math.abs(e.deltaY) > Math.abs(e.deltaX)){
      els.cats.scrollLeft += e.deltaY;
      e.preventDefault();
    }
  }, {passive: false});
  els.catsMore.addEventListener('click', openFilterSheet);
  els.filterClose.addEventListener('click', closeFilterSheet);
  els.filterOverlay.addEventListener('click', e => { if(e.target === els.filterOverlay) closeFilterSheet(); });
  els.filterGrid.addEventListener('click', e => {
    const cell = e.target.closest('.fcell'); if(!cell) return;
    selectFilter(cell.dataset.filter); closeFilterSheet();
  });
  els.grid.addEventListener('click', e => {
    const act = e.target.closest('[data-action="clear-search"]');
    if(act){ clearSearch(); return; }
    const tile = e.target.closest('.tile'); if(!tile) return;
    if(els.search === document.activeElement) els.search.blur();
    openSheet(tile.dataset.id);
  });
  let searchRaf = 0;
  els.search.addEventListener('input', () => {
    const v = els.search.value;
    searchState[activeTab] = v;
    els.clearSearch.hidden = !v;
    if(activeTab === 'craft'){
      query = v;
      if(query.trim() && activeFilter !== 'all'){ activeFilter = 'all'; renderTabs(true); }
      cancelAnimationFrame(searchRaf);
      searchRaf = requestAnimationFrame(() => {
        renderGrid();
        els.gridWrap.scrollTop = 0;
      });
    } else if(activeTab === 'cook'){
      renderCookList(); els.cookWrap.scrollTop = 0;
    } else if(activeTab === 'ing'){
      renderIngList(); els.ingWrap.scrollTop = 0;
    } else if(activeTab === 'query'){
      renderQueryGrid(); qEls.main.scrollTop = 0;
    } else if(activeTab === 'cmd'){
      renderCmdSeg(); renderCmdList(); cmdEls.wrap.scrollTop = 0;
    }
  });
  els.clearSearch.addEventListener('click', () => clearSearch());
  function clearSearch(){
    searchState[activeTab] = '';
    els.search.value = ''; els.clearSearch.hidden = true;
    if(activeTab === 'craft'){ query = ''; renderGrid(); els.gridWrap.scrollTop = 0; }
    else if(activeTab === 'cook'){ renderCookList(); els.cookWrap.scrollTop = 0; }
    else if(activeTab === 'ing'){ renderIngList(); els.ingWrap.scrollTop = 0; }
    else if(activeTab === 'query'){ renderQueryGrid(); qEls.main.scrollTop = 0; }
    else if(activeTab === 'cmd'){ renderCmdSeg(); renderCmdList(); cmdEls.wrap.scrollTop = 0; }
    els.search.focus();
  }
  els.search.addEventListener('keydown', e => {
    if(e.key === 'Enter'){ e.preventDefault(); els.search.blur(); }
  });

  els.resHead.addEventListener('click', e => {
    if(e.target.closest('button')) return;
    toggleResults();
  });
  els.toggleBtn.addEventListener('click', toggleResults);
  function toggleResults(){
    if(!selection.size) return;
    resultsCollapsed = !resultsCollapsed;
    els.results.classList.toggle('collapsed', resultsCollapsed);
    els.toggleBtn.setAttribute('aria-expanded', String(!resultsCollapsed));
  }
  els.clearAll.addEventListener('click', e => { e.stopPropagation(); clearAll(); });
  els.selectedStrip.addEventListener('click', e => {
    const rm = e.target.closest('[data-remove]');
    if(rm){ removeFromSelection(rm.dataset.remove); return; }
    const ed = e.target.closest('[data-edit]');
    if(ed) openSheet(ed.dataset.edit);
  });
  els.resultSections.addEventListener('click', e => {
    // tapping material cards does nothing; kept for future extension
  });

  els.sheetClose.addEventListener('click', closeSheet);
  els.overlay.addEventListener('click', e => { if(e.target === els.overlay) closeSheet(); });
  els.sheetConfirm.addEventListener('click', confirmSheet);
  els.sheetRemove.addEventListener('click', removeSheetItem);
  els.qtyMinus.addEventListener('click', () => setQty(currentQty() - 1, false));
  els.qtyPlus.addEventListener('click', () => setQty(currentQty() + 1, false));
  els.qtyInput.addEventListener('input', () => {
    let v = els.qtyInput.value.replace(/[^\d]/g, '');
    if(v.length > 3) v = v.slice(0, 3);
    if(v !== els.qtyInput.value) els.qtyInput.value = v;
    updateLive();
  });
  els.qtyInput.addEventListener('blur', () => {
    if(els.qtyInput.value !== '') setQty(clampQty(els.qtyInput.value), false);
    else setQty(1, false);
  });
  els.qtyInput.addEventListener('keydown', e => {
    if(e.key === 'Enter'){ e.preventDefault(); els.qtyInput.blur(); confirmSheet(); }
  });
  els.quickQty.addEventListener('click', e => {
    const b = e.target.closest('button[data-q]'); if(!b) return;
    setQty(parseInt(b.dataset.q, 10), false);
  });

  function openInfo(){ hideToast(); els.infoOverlay.classList.add('open'); els.infoOverlay.setAttribute('aria-hidden', 'false'); }
  function closeInfo(){ els.infoOverlay.classList.remove('open'); els.infoOverlay.setAttribute('aria-hidden', 'true'); }
  els.infoBtn.addEventListener('click', openInfo);
  els.infoClose.addEventListener('click', closeInfo);
  els.infoOk.addEventListener('click', closeInfo);
  els.infoOverlay.addEventListener('click', e => { if(e.target === els.infoOverlay) closeInfo(); });

  document.addEventListener('keydown', e => {
    if(e.key === 'Escape'){
      const order = ['dishOverlay','ingOverlay','presetOverlay','choiceOverlay','overlay','filterOverlay','infoOverlay'];
      const top = order.find(id => { const el = document.getElementById(id); return el && el.classList.contains('open'); });
      if(!top) return;
      if(top === 'dishOverlay') closeDishSheet();
      else if(top === 'ingOverlay') closeIngSheet();
      else if(top === 'presetOverlay') closePresetSheet();
      else if(top === 'choiceOverlay') closeChoiceSheet();
      else if(top === 'overlay') closeSheet();
      else if(top === 'filterOverlay') closeFilterSheet();
      else if(top === 'infoOverlay') closeInfo();
    }
  });

  /* ================== v2: 4 main tabs, cooking, ingredients, query ================== */
  const COOK = DATA.cook || {ing:[], rec:[], core:[], tagOrder:[]};
  const cIng = COOK.ing, cRec = COOK.rec, cCore = COOK.core || [];
  const cIngMap = new Map(cIng.map(x => [x.id, x]));
  const cRecMap = new Map(cRec.map(x => [x.id, x]));
  const cRecOrder = new Map(cRec.map((r, i) => [r.id, i]));
  const TAG_KEYS = ['meat','monster','fish','fruit','veggie','egg','sweetener','dairy','frozen','inedible','magic','fat','seed','decoration','dried','precook'];
  const ATTR_LABEL = {meat:'肉度', monster:'怪物度', fish:'鱼度', fruit:'水果度', veggie:'蔬菜度', egg:'蛋度', sweetener:'甜味剂度', dairy:'乳制品度', frozen:'冰度', inedible:'不可食用度', magic:'魔法度', fat:'油脂度', seed:'种子度', decoration:'装饰度', dried:'干货度', precook:'预处理度'};
  const TAG_ORDER = (COOK.tagOrder && COOK.tagOrder.length ? COOK.tagOrder : TAG_KEYS).slice();
  cRec.forEach(r => {
    try { r._fn = new Function('names', 'tags', 'return (' + r.test + ')'); }
    catch(e){ r._fn = function(){ return false; }; }
  });

  function fmtN(n){ n = Number(n) || 0; return Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100); }
  function fmtProb(p){ return Math.round((Number(p) || 0) * 100) + '%'; }
  function signed(n){ n = Number(n) || 0; return (n > 0 ? '+' : '') + fmtN(n); }
  function perishLabel(d){ return d == null ? '永不腐烂' : fmtN(d) + ' 天'; }
  function statsCell(r){
    if(r.ined) return '<span class="s-none">玩家不可食用</span>';
    return `<span class="s-hp">血 ${signed(r.hp)}</span><span class="s-hu">饥 ${signed(r.hu)}</span><span class="s-sa">智 ${signed(r.sa)}</span>`;
  }
  function ingStatsCell(it){
    if(!it.ed) return '<span class="s-none">不可食用</span>';
    return `<span class="s-hp">血 ${signed(it.hp)}</span><span class="s-hu">饥 ${signed(it.hu)}</span><span class="s-sa">智 ${signed(it.sa)}</span>`;
  }
  function ingPerishCell(it){
    const a = it.pd == null ? (it.ed ? '永不腐烂' : '—') : fmtN(it.pd) + ' 天';
    const b = it.sp ? '→ ' + it.sp : '→ —';
    return `<span>${esc(a)}</span><span class="sp">${esc(b)}</span>`;
  }
  function tagChips(tg){
    let h = '';
    for(const k of TAG_ORDER){ const v = tg && tg[k]; if(v) h += `<span class="atag">${esc(ATTR_LABEL[k] || k)} ${fmtN(v)}</span>`; }
    return h || '<span class="s-none">无</span>';
  }
  function tagChipsText(tg){
    return TAG_ORDER.filter(k => tg && tg[k]).map(k => (ATTR_LABEL[k] || k) + ' ' + fmtN(tg[k])).join(' ');
  }
  function comboText(ids){
    const cnt = new Map();
    for(const id of ids) cnt.set(id, (cnt.get(id) || 0) + 1);
    return Array.from(cnt.entries()).map(([id, c]) => {
      const it = cIngMap.get(id);
      return (it ? it.cn : id) + ' ×' + c;
    }).join(' + ');
  }
  function comboHtml(ids){
    const cnt = new Map();
    for(const id of ids) cnt.set(id, (cnt.get(id) || 0) + 1);
    return Array.from(cnt.entries()).map(([id, c]) => {
      const it = cIngMap.get(id);
      return `<span><img src="${it ? it.ic : FALLBACK_ICON}" alt="">${esc(it ? it.cn : id)} ×${c}</span>`;
    }).join('');
  }

  /* ---------- pot simulation ---------- */
  function zeroTags(){ return {meat:0,monster:0,fish:0,fruit:0,veggie:0,egg:0,sweetener:0,dairy:0,frozen:0,inedible:0,magic:0,fat:0,seed:0,decoration:0,dried:0,precook:0}; }
  function potStats(ids){
    const names = {}, tags = zeroTags();
    for(const id of ids){
      const it = cIngMap.get(id); if(!it) continue;
      names[id] = (names[id] || 0) + 1;
      for(const k in it.tg){ if(it.tg[k]) tags[k] = Math.round(((tags[k] || 0) + it.tg[k]) * 1000) / 1000; }
    }
    return {names, tags};
  }
  function resolveWinners(names, tags, portable){
    let best = -Infinity, wins = [];
    for(let i = 0; i < cRec.length; i++){
      const r = cRec[i];
      if(!portable && r.w) continue;
      let ok = false;
      try { ok = r._fn(names, tags); } catch(e){ ok = false; }
      if(ok){
        if(r.pr > best){ best = r.pr; wins = [r]; }
        else if(r.pr === best){ wins.push(r); }
      }
    }
    return wins;
  }
  function computeBright(sel, portable){
    const entries = [];
    let total = 0;
    sel.forEach((cnt, id) => {
      if(!cIngMap.has(id)) return;
      const c = Math.min(4, cnt);
      if(c > 0){ entries.push([id, c]); total += c; }
    });
    if(total < 4) return [];
    const out = new Map();
    const combo = [];
    function rec(start, left){
      if(left === 0){
        const ids = combo.slice();
        const st = potStats(ids);
        const wins = resolveWinners(st.names, st.tags, portable);
        const prob = wins.length ? 1 / wins.length : 0;
        const key = ids.slice().sort().join('|');
        for(const r of wins){
          let rec = out.get(r.id);
          if(!rec){
            rec = {r, options: [], optKeys: new Set(), prob: 0, combo: ids.slice(), tie: false};
            out.set(r.id, rec);
          }
          if(!rec.optKeys.has(key)){
            rec.optKeys.add(key);
            if(rec.options.length < 40) rec.options.push({combo: ids.slice(), prob});
          }
          if(prob > rec.prob + 1e-9){
            rec.prob = prob; rec.combo = ids.slice(); rec.tie = prob < 0.999;
          }
        }
        return;
      }
      for(let i = start; i < entries.length; i++){
        const id = entries[i][0], max = entries[i][1];
        let used = 0;
        for(const x of combo) if(x === id) used++;
        if(used >= max) continue;
        combo.push(id);
        rec(i, left - 1);
        combo.pop();
      }
    }
    rec(0, 4);
    return Array.from(out.values()).map(x => { delete x.optKeys; return x; }).sort((a, b) => cRecOrder.get(a.r.id) - cRecOrder.get(b.r.id));
  }
  const qComboCache = new Map();
  let qToken = 0;
  function computeGray(sel, portable, brightSet, token, done){
    const inv = new Map();
    sel.forEach((c, id) => { if(cIngMap.has(id)) inv.set(id, Math.min(4, c)); });
    const ids = Array.from(inv.keys());
    const pairs = [];
    for(let i = 0; i < ids.length; i++){
      if(inv.get(ids[i]) >= 2) pairs.push([ids[i], ids[i]]);
      for(let j = i + 1; j < ids.length; j++) pairs.push([ids[i], ids[j]]);
    }
    const triples = [];
    for(let i = 0; i < ids.length; i++) for(let j = i; j < ids.length; j++) for(let k = j; k < ids.length; k++){
      const a = ids[i], b = ids[j], c = ids[k];
      if(a === b && b === c){ if(inv.get(a) < 3) continue; }
      else if(a === b){ if(inv.get(a) < 2) continue; }
      else if(b === c){ if(inv.get(b) < 2) continue; }
      triples.push([a, b, c]);
    }
    if(!pairs.length) { done([], []); return; }
    const core = cCore;
    const best = new Map();
    const prefix = portable ? 'P|' : 'N|';
    function evaluate(combo){
      const key = prefix + combo.slice().sort().join('|');
      let wins = qComboCache.get(key);
      if(wins === undefined){
        const st = potStats(combo);
        wins = resolveWinners(st.names, st.tags, portable).map(r => r.id);
        if(qComboCache.size > 260000) qComboCache.clear();
        qComboCache.set(key, wins);
      }
      if(!wins.length) return;
      const need = {};
      for(const id of combo) need[id] = (need[id] || 0) + 1;
      let miss = 0, kinds = 0;
      for(const id in need){
        const d = need[id] - (inv.get(id) || 0);
        if(d > 0){ miss += d; kinds++; if(miss > 2) return; }
      }
      if(miss < 1) return;
      const prob = 1 / wins.length;
      const tie = wins.length > 1;
      const comboKey = combo.slice().sort().join(',');
      for(const rid of wins){
        if(rid === 'wetgoop' || brightSet.has(rid)) continue;
        const prev = best.get(rid);
        let better = false;
        if(!prev) better = true;
        else if(miss < prev.miss) better = true;
        else if(miss === prev.miss){
          if(kinds < prev.kinds) better = true;
          else if(kinds === prev.kinds){
            if(prob > prev.prob + 1e-9) better = true;
            else if(Math.abs(prob - prev.prob) < 1e-9 && comboKey < prev.comboKey) better = true;
          }
        }
        if(better){
          const missing = [];
          for(const id in need){
            const d = need[id] - (inv.get(id) || 0);
            if(d > 0){ const it = cIngMap.get(id); missing.push({id, c: d, cn: it ? it.cn : id}); }
          }
          missing.sort((a, b) => a.cn.localeCompare(b.cn, 'zh'));
          best.set(rid, {miss, kinds, missing, combo: combo.slice(), tie, prob, comboKey});
        }
      }
    }
    let cancelled = false;
    for(const p of pairs){
      if(token !== qToken){ cancelled = true; break; }
      for(let a = 0; a < core.length; a++){
        const ca = core[a];
        for(let b = a; b < core.length; b++) evaluate([p[0], p[1], ca, core[b]]);
      }
    }
    if(!cancelled){
      for(const t of triples){
        if(token !== qToken){ cancelled = true; break; }
        for(let a = 0; a < core.length; a++) evaluate([t[0], t[1], t[2], core[a]]);
      }
    }
    if(cancelled) return;
    const g1 = [], g2 = [];
    best.forEach((v, rid) => {
      const r = cRecMap.get(rid); if(!r) return;
      (v.miss === 1 ? g1 : g2).push({r, combo: v.combo, missing: v.missing, tie: v.tie, prob: v.prob});
    });
    const cmp = (a, b) => cRecOrder.get(a.r.id) - cRecOrder.get(b.r.id);
    g1.sort(cmp); g2.sort(cmp);
    done(g1, g2);
  }

  /* ---------- main tabs ---------- */
  let activeTab = 'craft';
  const searchState = {craft:'', cook:'', ing:'', query:'', cmd:''};
  const TAB_INFO = {
    craft: {ph:'搜索物品 / 英文名 / 原料…'},
    cook:  {ph:'搜索料理 / 英文名 / 要求…'},
    ing:   {ph:'搜索食材 / 英文名 / 属性…'},
    query: {ph:'搜索食材名，加入我的食材…'},
    cmd:   {ph:'搜索命令 / 功能 / 说明…'}
  };
  const VIEWS = {craft: $('view-craft'), cook: $('view-cook'), ing: $('view-ing'), query: $('view-query'), cmd: $('view-cmd')};
  function switchTab(tab){
    if(!TAB_INFO[tab]) tab = 'craft';
    activeTab = tab;
    document.querySelectorAll('.mtab').forEach(b => {
      const on = b.dataset.tab === tab;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', String(on));
    });
    Object.keys(VIEWS).forEach(k => VIEWS[k].classList.toggle('active', k === tab));
    els.search.placeholder = TAB_INFO[tab].ph;
    els.search.value = searchState[tab] || '';
    els.clearSearch.hidden = !els.search.value;
    if(tab === 'cook') renderCookList();
    else if(tab === 'ing') renderIngList();
    else if(tab === 'query') renderQueryAll();
    else if(tab === 'cmd') renderCmdAll();
    hideToast();
  }
  document.querySelector('.main-tabs').addEventListener('click', e => {
    const b = e.target.closest('.mtab'); if(!b) return;
    switchTab(b.dataset.tab);
  });

  /* ---------- 烹饪 list ---------- */
  let cookFilter = 'all';
  let cookSort = 'default';
  let cookRole = 'all';
  const COOK_SORTS = [
    {k:'default', label:'默认顺序'},
    {k:'hp', label:'回血从高到低'},
    {k:'hu', label:'回饥饿从高到低'},
    {k:'sa', label:'回理智从高到低'},
    {k:'pd', label:'保质期从长到短'},
    {k:'ct', label:'烹饪时间从短到长'}
  ];
  const COOK_ROLES = [
    {k:'all', label:'不限'},
    {k:'player', label:'仅玩家可吃'},
    {k:'wigfrid', label:'薇格弗德（肉 + 甜点）'},
    {k:'wurt', label:'沃特（蔬菜 + 甜点）'}
  ];
  const FT_LABEL = {meat:'肉类', veggie:'蔬菜', goodies:'甜点', roughage:'粗粮', elemental:'元素'};
  function cookRoleOk(r){
    if(cookRole === 'all') return true;
    if(r.ined) return false;
    if(cookRole === 'player') return true;
    if(cookRole === 'wigfrid') return r.ft === 'meat' || r.ft === 'goodies';
    if(cookRole === 'wurt') return r.ft === 'veggie' || r.ft === 'goodies';
    return true;
  }
  function cookSortList(list){
    const arr = list.slice();
    const ord = (a, b) => cRecOrder.get(a.id) - cRecOrder.get(b.id);
    if(cookSort === 'hp') arr.sort((a, b) => b.hp - a.hp || b.hu - a.hu || ord(a, b));
    else if(cookSort === 'hu') arr.sort((a, b) => b.hu - a.hu || b.hp - a.hp || ord(a, b));
    else if(cookSort === 'sa') arr.sort((a, b) => b.sa - a.sa || b.hp - a.hp || ord(a, b));
    else if(cookSort === 'pd') arr.sort((a, b) => (b.pd == null ? Infinity : b.pd) - (a.pd == null ? Infinity : a.pd) || ord(a, b));
    else if(cookSort === 'ct') arr.sort((a, b) => a.ct - b.ct || ord(a, b));
    return arr;
  }
  function matchesSearch(hay, q){
    const tokens = norm(q).split(' ').filter(Boolean);
    for(const t of tokens) if(hay.indexOf(t) === -1) return false;
    return true;
  }
  function dishRowHtml(r){
    return `<button class="crow" data-dish="${esc(r.id)}">` +
      `<div class="c-icon"><img src="${r.ic}" alt="" loading="lazy" decoding="async"></div>` +
      `<div class="c-name"><b>${esc(r.cn)}</b><span>${esc(r.en)}</span>${r.w ? '<em class="wb">沃利专属</em>' : ''}</div>` +
      `<div class="c-stats">${statsCell(r)}</div>` +
      `<div class="c-keep"><span>${r.pd == null ? '永不腐烂' : fmtN(r.pd) + ' 天'}</span><span>烹饪 ${fmtN(r.ct)} 秒</span></div>` +
      `<div class="c-req"><span class="rq">${esc(r.req)}</span>${r.res ? `<span class="rs">${esc(r.res)}</span>` : ''}${r.eff ? `<span class="eff">${esc(r.eff)}</span>` : ''}</div>` +
      `</button>`;
  }
  function renderCookList(){
    const q = searchState.cook || '';
    let list = [];
    for(const r of cRec){
      if(cookFilter === 'normal' && r.w) continue;
      if(cookFilter === 'warly' && !r.w) continue;
      if(!cookRoleOk(r)) continue;
      if(q.trim()){
        const hay = norm(r.cn + ' ' + r.en + ' ' + r.req + ' ' + r.res + ' ' + r.eff + ' ' + (r.combos || []).map(comboText).join(' '));
        if(!matchesSearch(hay, q)) continue;
      }
      list.push(r);
    }
    list = cookSortList(list);
    const allN = cRec.length, wN = cRec.filter(r => r.w).length, nN = allN - wN;
    const potLabel = cookFilter === 'all' ? '全部料理' : (cookFilter === 'warly' ? '沃利便携锅专属' : '普通烹饪锅');
    const metaLeft = q.trim()
      ? `搜索 “<b>${esc(q.trim())}</b>” · <b>${list.length}</b> 道`
      : `${potLabel} · <b>${list.length}</b> 道`;
    const sortLbl = (COOK_SORTS.find(s => s.k === cookSort) || COOK_SORTS[0]).label;
    const roleLbl = (COOK_ROLES.find(s => s.k === cookRole) || COOK_ROLES[0]).label;
    els.cookSortLabel.textContent = sortLbl;
    els.cookRoleLabel.textContent = roleLbl;
    els.cookMeta.innerHTML = `<span>${metaLeft}</span><span class="hint">点一行看详情 / 示例配方</span>`;
    els.cookSeg.innerHTML =
      `<button class="seg${cookFilter==='all'?' active':''}" data-cf="all">全部 <small>${allN}</small></button>` +
      `<button class="seg${cookFilter==='normal'?' active':''}" data-cf="normal">普通烹饪锅 <small>${nN}</small></button>` +
      `<button class="seg${cookFilter==='warly'?' active':''}" data-cf="warly">沃利专属 <small>${wN}</small></button>`;
    els.cookList.innerHTML = list.length ? list.map(dishRowHtml).join('') :
      `<div class="no-results"><div class="big">🍲</div><p>没有找到符合条件的料理。<br>可以换个关键词，或调整锅具 / 忌口筛选。</p><button class="link-btn" data-action="clear-search-cook">清除搜索</button></div>`;
  }

  /* ---------- 食材属性 list ---------- */
  const ingTags = new Set();
  function renderIngSeg(){
    els.ingSeg.innerHTML = `<button class="seg${ingTags.size===0?' active':''}" data-tag="">全部 <small>${cIng.length}</small></button>` +
      TAG_ORDER.map(k => `<button class="seg${ingTags.has(k)?' active':''}" data-tag="${k}">${esc(ATTR_LABEL[k] || k)}</button>`).join('');
  }
  function ingRowHtml(it){
    return `<button class="irow" data-ing="${esc(it.id)}" aria-label="${esc(it.cn)} ${esc(it.en)}，查看可制作的料理">` +
      `<div class="c-icon"><img src="${it.ic}" alt="" loading="lazy" decoding="async"></div>` +
      `<div class="c-name"><b>${esc(it.cn)}</b><span>${esc(it.en)}</span></div>` +
      `<div class="c-stats">${ingStatsCell(it)}</div>` +
      `<div class="c-tags">${tagChips(it.tg)}</div>` +
      `<div class="c-keep">${ingPerishCell(it)}</div>` +
      `</button>`;
  }
  function renderIngList(){
    const q = searchState.ing || '';
    const list = cIng.filter(it => {
      for(const k of ingTags){ if(!(it.tg && it.tg[k] > 0)) return false; }
      if(q.trim()){
        const hay = norm(it.cn + ' ' + it.en + ' ' + tagChipsText(it.tg) + ' ' + (it.sp || ''));
        if(!matchesSearch(hay, q)) return false;
      }
      return true;
    });
    const tagsTxt = Array.from(ingTags).map(k => ATTR_LABEL[k] || k).join(' + ');
    const metaLeft = q.trim()
      ? `搜索 “<b>${esc(q.trim())}</b>” · <b>${list.length}</b> 种`
      : (ingTags.size ? `<b>${esc(tagsTxt)}</b> > 0 · ${list.length} 种` : `全部食材 · <b>${list.length}</b> 种`);
    els.ingMeta.innerHTML = `<span>${metaLeft}</span><span class="hint">点一行看可做的料理</span>`;
    renderIngSeg();
    els.ingList.innerHTML = list.length ? list.map(ingRowHtml).join('') :
      `<div class="no-results"><div class="big">🥕</div><p>没有找到符合条件的食材。</p><button class="link-btn" data-action="clear-search-ing">清除搜索</button></div>`;
  }

  /* ---------- dish detail sheet ---------- */
  function openDishSheet(id, ctx){
    const r = cRecMap.get(id); if(!r) return;
    $('dishName').dataset.rid = r.id;
    $('dishIcon').src = r.ic; $('dishIcon').alt = r.cn;
    $('dishName').textContent = r.cn; $('dishEn').textContent = r.en;
    $('dishTags').innerHTML = (r.w ? '<span class="tag multi">沃利专属 · 便携烹饪锅</span>' : '<span class="tag gold">普通烹饪锅</span>') +
      (r.ft && FT_LABEL[r.ft] ? `<span class="tag">${esc(FT_LABEL[r.ft])}</span>` : '') +
      (r.ined ? '<span class="tag">玩家不可食用</span>' : '') +
      `<span class="tag">优先级 ${fmtN(r.pr)}</span>`;
    $('dishStats').innerHTML =
      `<div class="dstat hp"><span class="k">生命</span><span class="v">${r.ined ? '—' : signed(r.hp)}</span></div>` +
      `<div class="dstat hu"><span class="k">饥饿</span><span class="v">${r.ined ? '—' : signed(r.hu)}</span></div>` +
      `<div class="dstat sa"><span class="k">理智</span><span class="v">${r.ined ? '—' : signed(r.sa)}</span></div>` +
      `<div class="dstat"><span class="k">保质期</span><span class="v">${perishLabel(r.pd)}</span></div>` +
      `<div class="dstat"><span class="k">烹饪时间</span><span class="v">${fmtN(r.ct)} 秒</span></div>`;
    $('dishReq').textContent = r.req || '—';
    $('dishResBox').style.display = r.res ? '' : 'none';
    $('dishRes').textContent = r.res || '';
    $('dishEffBox').style.display = r.eff ? '' : 'none';
    $('dishEff').textContent = r.eff || '';
    let note = '';
    if(ctx && ctx.fromQuery){
      if(ctx.options && ctx.options.length > 1){
        const opts = ctx.options.slice().sort((a, b) => b.prob - a.prob).slice(0, 12);
        note += `<div class="dish-box"><div class="bl">本次查询的可行组合 · 共 ${ctx.options.length} 种${ctx.options.length > 12 ? '（显示前 12 种）' : ''}</div>` +
          opts.map(o => `<div class="combo-line"><div class="ci">${comboHtml(o.combo)}</div>${o.prob < 0.999 ? `<span class="chance">随机 ${fmtProb(o.prob)}</span>` : ''}</div>`).join('') + `</div>`;
      } else if(ctx.combo && ctx.combo.length){
        note += `<div class="dish-box"><div class="bl">本次查询使用的 4 格组合${ctx.prob && ctx.prob < 0.999 ? `（同优先级随机 ${fmtProb(ctx.prob)}）` : ''}</div><div class="combo-line"><div class="ci">${comboHtml(ctx.combo)}</div></div></div>`;
      }
      if(ctx.missing && ctx.missing.length){
        note += `<div class="dish-box"><div class="bl">还差材料${ctx.prob && ctx.prob < 0.999 ? `（补齐后同优先级随机 ${fmtProb(ctx.prob)}）` : ''}</div><div class="bt miss-line"><b>${ctx.missing.map(m => esc((cIngMap.get(m.id) || {cn:m.id}).cn) + ' ×' + m.c).join(' + ')}</b></div></div>`;
      }
    }
    $('dishQueryNote').innerHTML = note;
    const combos = r.combos || [];
    const comboBox = $('dishComboBox');
    if(combos.length){
      comboBox.style.display = '';
      $('dishCombos').innerHTML = combos.map((c, i) =>
        `<div class="combo-line"><div class="ci">${comboHtml(c)}</div><button class="go" data-load-combo="${i}">带入查询</button></div>`).join('');
    } else { comboBox.style.display = 'none'; $('dishCombos').innerHTML = ''; }
    $('dishOverlay').style.zIndex = $('ingOverlay').classList.contains('open') ? '58' : '';
    $('dishOverlay').classList.add('open'); $('dishOverlay').setAttribute('aria-hidden', 'false');
    hideToast();
  }
  function closeDishSheet(){
    $('dishOverlay').classList.remove('open'); $('dishOverlay').setAttribute('aria-hidden', 'true');
  }

  /* ---------- ingredient detail sheet ---------- */
  function openIngSheet(id){
    const it = cIngMap.get(id); if(!it) return;
    $('ingSheetIcon').src = it.ic; $('ingSheetIcon').alt = it.cn;
    $('ingSheetName').textContent = it.cn; $('ingSheetEn').textContent = it.en;
    const tagsL = TAG_ORDER.filter(k => it.tg && it.tg[k] > 0);
    $('ingSheetTags').innerHTML = tagsL.slice(0, 3).map(k => `<span class="tag gold">${esc(ATTR_LABEL[k] || k)} ${fmtN(it.tg[k])}</span>`).join('') +
      (it.ed ? '<span class="tag">玩家可食用</span>' : '<span class="tag">不可直接食用</span>');
    const perish = it.pd == null ? (it.ed ? '永不腐烂' : '—') : fmtN(it.pd) + ' 天';
    $('ingSheetStats').innerHTML =
      `<div class="dstat hp"><span class="k">生命</span><span class="v">${it.ed ? signed(it.hp) : '—'}</span></div>` +
      `<div class="dstat hu"><span class="k">饥饿</span><span class="v">${it.ed ? signed(it.hu) : '—'}</span></div>` +
      `<div class="dstat sa"><span class="k">理智</span><span class="v">${it.ed ? signed(it.sa) : '—'}</span></div>` +
      `<div class="dstat"><span class="k">保质期</span><span class="v">${esc(perish)}</span></div>` +
      `<div class="dstat"><span class="k">腐烂产物</span><span class="v" style="font-size:10.5px">${esc(it.sp || '—')}</span></div>`;
    $('ingSheetAttrs').innerHTML = tagChips(it.tg);
    const dsh = it.dsh || {key: [], fill: []};
    const chip = rid => {
      const r = cRecMap.get(rid); if(!r) return '';
      return `<button class="dishchip" data-ingdish="${esc(rid)}"><img src="${r.ic}" alt="">${esc(r.cn)}</button>`;
    };
    $('ingKeyCnt').textContent = dsh.key.length + ' 道';
    $('ingKeyList').innerHTML = dsh.key.length ? dsh.key.map(chip).join('') : '<span class="dishchip empty">暂无需要它作为关键食材的料理</span>';
    $('ingFillCnt').textContent = dsh.fill.length + ' 道';
    const fillLimit = 24;
    $('ingFillList').innerHTML = dsh.fill.length
      ? dsh.fill.slice(0, fillLimit).map(chip).join('') + (dsh.fill.length > fillLimit ? `<span class="dishchip empty">…还有 ${dsh.fill.length - fillLimit} 道（多为通用填充）</span>` : '')
      : '<span class="dishchip empty">暂无可搭配的料理</span>';
    $('ingOverlay').classList.add('open'); $('ingOverlay').setAttribute('aria-hidden', 'false');
    hideToast();
  }
  function closeIngSheet(){
    $('ingOverlay').classList.remove('open'); $('ingOverlay').setAttribute('aria-hidden', 'true');
  }

  /* ---------- 烹饪查询 ---------- */
  const Q_STORE = 'dst_cook_query_v1';
  let qSel = loadQSel();
  let qPortable = false, qCollapsed = false, qGray2Open = false, qGrayTimer = 0;
  let qResult = {bright: [], gray1: [], gray2: [], computing: false};
  function loadQSel(){
    const m = new Map();
    try{
      const raw = localStorage.getItem(Q_STORE);
      if(raw){
        const obj = JSON.parse(raw);
        Object.keys(obj).forEach(k => { const v = parseInt(obj[k], 10); if(cIngMap.has(k) && v >= 1) m.set(k, Math.min(4, v)); });
      }
    }catch(e){}
    return m;
  }
  function saveQSel(){
    try{ const o = {}; qSel.forEach((v, k) => { o[k] = v; }); localStorage.setItem(Q_STORE, JSON.stringify(o)); }catch(e){}
  }
  function qCount(){ let n = 0; qSel.forEach(v => { n += v; }); return n; }
  function renderQueryStrip(){
    if(!qSel.size){
      qEls.summary.textContent = '未选择'; qEls.clear.hidden = true;
      qEls.strip.innerHTML = '<div class="empty-q">还没有选择食材。点下面的食材图标加入，每种最多 4 个。</div>';
      return;
    }
    let chips = '';
    qSel.forEach((n, id) => {
      const it = cIngMap.get(id); if(!it) return;
      chips += `<div class="sel-chip"><div class="chip-main"><img src="${it.ic}" alt=""><span class="nm">${esc(it.cn)}</span><span class="qt">×${n}</span></div>` +
        `<button class="chip-x" data-qrm="${esc(id)}" aria-label="移除 ${esc(it.cn)}">×</button></div>`;
    });
    qEls.summary.textContent = `${qSel.size} 种 · ${qCount()} 个`;
    qEls.clear.hidden = false;
    qEls.strip.innerHTML = chips;
  }
  function renderQueryGrid(){
    const q = searchState.query || '';
    const list = q.trim()
      ? cIng.filter(it => matchesSearch(norm(it.cn + ' ' + it.en + ' ' + tagChipsText(it.tg)), q))
      : cIng;
    qEls.meta.innerHTML = `<span>${q.trim() ? `搜索 “<b>${esc(q.trim())}</b>” · <b>${list.length}</b> 种` : `点食材加入 · 共 <b>${cIng.length}</b> 种`}</span><span class="hint">再点 +1，每种最多 4 个</span>`;
    if(!list.length){
      qEls.grid.innerHTML = `<div class="no-results"><div class="big">🔍</div><p>没有找到 “${esc(q.trim())}” 相关的食材。</p><button class="link-btn" data-action="clear-search-query">清除搜索</button></div>`;
      return;
    }
    qEls.grid.innerHTML = list.map(it => {
      const n = qSel.get(it.id) || 0;
      return `<div class="qtile-wrap">` +
        `<button class="tile qtile${n ? ' selected' : ''}" data-qing="${esc(it.id)}" aria-label="${esc(it.cn)} ${esc(it.en)}${n ? '，已选 ' + n + ' 个' : ''}">` +
        `<span class="qty-badge">×${n || ''}</span>` +
        `<img src="${it.ic}" alt="" loading="lazy" decoding="async">` +
        `<span class="tile-name">${esc(it.cn)}</span></button>` +
        (n ? `<button class="qtile-minus" data-qminus="${esc(it.id)}" aria-label="减少 ${esc(it.cn)}">−</button>` : '') +
        `</div>`;
    }).join('');
  }
  function qCardHtml(x, cls){
    const r = x.r;
    const pct = x.prob && x.prob < 0.999 ? ' 随机 ' + fmtProb(x.prob) : '';
    let plan = '';
    if(cls === 'bright'){
      const optN = x.options && x.options.length > 1 ? ` · 共 ${x.options.length} 种组合` : '';
      plan = `<div class="qcard-plan">方案：${esc(comboText(x.combo))}${pct ? ' · ' + pct.trim() : ''}${optN}</div>`;
    } else if(x.missing && x.missing.length){
      plan = `<div class="qcard-plan miss">还差：${x.missing.map(m => esc(m.cn) + ' ×' + m.c).join(' + ')}${pct ? '（补齐后' + pct + '）' : ''}</div>`;
    }
    return `<button class="qcard ${cls === 'bright' ? 'bright' : 'q-gray'}" data-qdish="${esc(r.id)}">` +
      `<img class="qi" src="${r.ic}" alt="" loading="lazy" decoding="async">` +
      `<div class="qcard-body">` +
        `<div class="qcard-top"><span class="qcard-name"><b>${esc(r.cn)}</b><span>${esc(r.en)}</span></span>` +
          (r.w ? '<span class="badge">沃利</span>' : '') +
          (cls === 'bright' ? '<span class="badge ok">可做</span>' : '<span class="badge missbadge">差材料</span>') +
          (x.prob && x.prob < 0.999 ? `<span class="badge tiemark">随机 ${fmtProb(x.prob)}</span>` : '') +
        `</div>` +
        `<div class="qcard-meta">${statsCell(r)}<span>保质期 ${perishLabel(r.pd)}</span><span>烹饪 ${fmtN(r.ct)} 秒</span></div>` +
        `<div class="qcard-req">要求：${esc(r.req)}${r.res ? '；' + esc(r.res) : ''}${r.eff ? ' · ' + esc(r.eff) : ''}</div>` +
        plan +
      `</div></button>`;
  }
  function renderQueryResults(){
    qEls.results.classList.toggle('collapsed', qCollapsed);
    qEls.toggle.setAttribute('aria-expanded', String(!qCollapsed));
    const b = qResult.bright, g1 = qResult.gray1, g2 = qResult.gray2;
    if(!qSel.size){
      qEls.resSummary.textContent = '尚未选择';
      qEls.secs.innerHTML = `<div class="empty-state"><span class="arrow">↑</span><span>选择你有的食材和数量，<br>能做的料理会亮着显示，差材料的会变灰。</span></div>`;
      return;
    }
    qEls.resSummary.textContent = `可做 ${b.length} 道` + (qResult.computing ? ' · 计算差材料…' : ((g1.length || g2.length) ? ` · 差1个 ${g1.length} · 差2个 ${g2.length}` : ''));
    let html = '';
    html += `<section class="q-sec"><div class="q-sec-head"><div class="qt"><i></i>现在可做</div><span class="cnt">${b.length} 道</span></div>` +
      (b.length ? `<div class="q-list">${b.map(x => qCardHtml(x, 'bright')).join('')}</div>` :
        `<div class="q-empty"><span class="arrow">·</span>${qResult.computing ? '正在计算差材料…' : (qCount() < 4 ? `当前已选 ${qCount()} 个食材，烹饪锅需要 4 个食材。` : '当前食材凑不出可做的料理（或都会变成潮湿黏糊）。')}</div>`) +
      `</section>`;
    if(g1.length){
      html += `<section class="q-sec"><div class="q-sec-head"><div class="qt"><i class="dim"></i>差 1 个材料</div><span class="cnt">${g1.length} 道</span></div><div class="q-list">${g1.map(x => qCardHtml(x, 'gray')).join('')}</div></section>`;
    }
    if(g2.length){
      html += `<section class="q-sec${qGray2Open ? '' : ' collapsed'}"><button class="q-sec-head" id="qGray2Head"><div class="qt"><i class="dim"></i>差 2 个材料</div><span class="cnt">${g2.length} 道 <span class="arrow">▾</span></span></button>` +
        (qGray2Open ? `<div class="q-list">${g2.map(x => qCardHtml(x, 'gray')).join('')}</div>` : '') + `</section>`;
    }
    if(!b.length && !g1.length && !g2.length && !qResult.computing){
      html += `<div class="q-empty">当前食材暂时做不出任何料理，也不太接近任何食谱。继续添加食材试试。</div>`;
    }
    if(g1.length || g2.length){
      html += `<div class="q-gray-note">灰色 = 还差少量材料（最多 2 个），按“补齐后能做出的料理”推算；可做料理按游戏内优先级裁决，同优先级并列时标注“随机”。</div>`;
    }
    qEls.secs.innerHTML = html;
  }
  function findQueryItem(rid){
    for(const arr of [qResult.bright, qResult.gray1, qResult.gray2]) for(const x of arr) if(x.r.id === rid) return x;
    return null;
  }
  function recomputeQuery(){
    renderQueryStrip();
    renderQueryGrid();
    const bright = computeBright(qSel, qPortable);
    const brightSet = new Set(bright.map(x => x.r.id));
    const token = ++qToken;
    clearTimeout(qGrayTimer);
    qResult = {bright, gray1: [], gray2: [], computing: qCount() >= 2};
    renderQueryResults();
    if(qCount() < 2){ qResult.computing = false; renderQueryResults(); return; }
    qGrayTimer = setTimeout(() => {
      if(token !== qToken) return;
      computeGray(qSel, qPortable, brightSet, token, (g1, g2) => {
        if(token !== qToken) return;
        qResult.gray1 = g1; qResult.gray2 = g2; qResult.computing = false;
        renderQueryResults();
      });
    }, 90);
  }
  function renderQueryAll(){ recomputeQuery(); }
  function qSetCount(id, n){
    if(!cIngMap.has(id)) return;
    if(n <= 0) qSel.delete(id);
    else qSel.set(id, Math.min(4, n));
    saveQSel();
    recomputeQuery();
  }

  /* ---------- choice sheet (sort / role) ---------- */
  let choicePick = null;
  function openChoiceSheet(title, lead, options, current, onPick){
    choicePick = onPick || null;
    $('choiceTitle').textContent = title;
    $('choiceLead').textContent = lead || '';
    $('choiceList').innerHTML = options.map(o =>
      `<button class="choice-item${o.k === current ? ' active' : ''}" data-ch="${esc(o.k)}"><span>${esc(o.label)}</span><span class="ck">✓</span></button>`).join('');
    $('choiceOverlay').classList.add('open'); $('choiceOverlay').setAttribute('aria-hidden', 'false');
    hideToast();
  }
  function closeChoiceSheet(){
    $('choiceOverlay').classList.remove('open'); $('choiceOverlay').setAttribute('aria-hidden', 'true');
    choicePick = null;
  }
  $('choiceList').addEventListener('click', e => {
    const b = e.target.closest('[data-ch]'); if(!b) return;
    const k = b.dataset.ch, fn = choicePick;
    closeChoiceSheet();
    if(fn) fn(k);
  });
  $('choiceClose').addEventListener('click', closeChoiceSheet);
  $('choiceOverlay').addEventListener('click', e => { if(e.target === $('choiceOverlay')) closeChoiceSheet(); });

  /* ---------- saved pantry presets ---------- */
  const PRESET_KEY = 'dst_cook_presets_v1';
  let presets = loadPresets();
  function loadPresets(){
    try{
      const raw = localStorage.getItem(PRESET_KEY);
      if(raw){
        const arr = JSON.parse(raw);
        if(Array.isArray(arr)) return arr.filter(p => p && typeof p.n === 'string' && p.d && typeof p.d === 'object').slice(0, 40);
      }
    }catch(e){}
    return [];
  }
  function savePresets(){ try{ localStorage.setItem(PRESET_KEY, JSON.stringify(presets)); }catch(e){} }
  function openPresetSheet(){
    hideToast(); renderPresetList();
    $('presetName').value = '';
    $('presetOverlay').classList.add('open'); $('presetOverlay').setAttribute('aria-hidden', 'false');
  }
  function closePresetSheet(){
    $('presetOverlay').classList.remove('open'); $('presetOverlay').setAttribute('aria-hidden', 'true');
  }
  function renderPresetList(){
    const box = $('presetList');
    if(!presets.length){
      box.innerHTML = '<div class="preset-empty">还没有保存的方案。先在「我的食材」里选好食材，再输入名字保存；之后出门前 / 开冰箱时可以一键载入。</div>';
      return;
    }
    box.innerHTML = presets.map((p, i) => {
      const entries = Object.entries(p.d).filter(([id, n]) => cIngMap.has(id) && n > 0);
      const total = entries.reduce((s, [, n]) => s + n, 0);
      const prev = entries.slice(0, 6).map(([id, n]) => { const it = cIngMap.get(id); return `<span><img src="${it.ic}" alt="">${esc(it.cn)} ×${n}</span>`; }).join('');
      const more = entries.length > 6 ? `<span>…共 ${entries.length} 种</span>` : '';
      return `<div class="preset-item"><div class="preset-top"><div><div class="preset-name">${esc(p.n)}</div><div class="preset-sub">${entries.length} 种 · ${total} 个食材</div></div>` +
        `<div class="preset-actions"><button class="preset-load" data-pl="${i}">载入</button><button class="preset-del" data-pd="${i}">删除</button></div></div>` +
        `<div class="preset-previews">${prev}${more}</div></div>`;
    }).join('');
  }
  function savePresetFromInput(){
    if(!qSel.size){ toast('先选择食材，再保存方案'); return; }
    const input = $('presetName');
    const name = (input.value || '').trim() || ('方案 ' + (presets.length + 1));
    const d = {};
    qSel.forEach((n, id) => { if(cIngMap.has(id) && n > 0) d[id] = Math.min(4, n); });
    const idx = presets.findIndex(p => p.n === name);
    if(idx >= 0) presets[idx] = {n: name, d};
    else { presets.unshift({n: name, d}); if(presets.length > 40) presets.length = 40; }
    savePresets(); input.value = ''; renderPresetList();
    toast('已保存方案：' + name);
  }
  $('presetSave').addEventListener('click', savePresetFromInput);
  $('presetName').addEventListener('keydown', e => { if(e.key === 'Enter'){ e.preventDefault(); savePresetFromInput(); } });
  $('presetList').addEventListener('click', e => {
    const loadB = e.target.closest('[data-pl]');
    if(loadB){
      const p = presets[parseInt(loadB.dataset.pl, 10)]; if(!p) return;
      const m = new Map();
      Object.keys(p.d).forEach(id => { const n = parseInt(p.d[id], 10); if(cIngMap.has(id) && n >= 1) m.set(id, Math.min(4, n)); });
      qSel = m; saveQSel(); closePresetSheet(); recomputeQuery();
      toast('已载入方案：' + p.n);
      return;
    }
    const delB = e.target.closest('[data-pd]');
    if(delB){
      const i = parseInt(delB.dataset.pd, 10);
      const p = presets[i]; if(!p) return;
      presets.splice(i, 1); savePresets(); renderPresetList();
      toast('已删除方案：' + p.n);
    }
  });
  $('presetClose').addEventListener('click', closePresetSheet);
  $('presetOverlay').addEventListener('click', e => { if(e.target === $('presetOverlay')) closePresetSheet(); });

  /* ---------- comfortable type toggle ---------- */
  const DENSITY_KEY = 'dst_density_v1';
  function applyDensity(on){
    $('app').classList.toggle('comfy', !!on);
    const b = $('densityBtn');
    b.setAttribute('aria-pressed', String(!!on));
    b.title = on ? '当前：大字（点按切换标准）' : '当前：标准字（点按切换大字）';
  }
  function initDensity(){
    let on = false;
    try{ on = localStorage.getItem(DENSITY_KEY) === '1'; }catch(e){}
    applyDensity(on);
  }
  $('densityBtn').addEventListener('click', () => {
    const on = !$('app').classList.contains('comfy');
    applyDensity(on);
    try{ localStorage.setItem(DENSITY_KEY, on ? '1' : '0'); }catch(e){}
    hideToast();
  });

  /* ---------- query / cooking DOM refs ---------- */
  els.cookMeta = $('cookMeta'); els.cookSeg = $('cookSeg'); els.cookList = $('cookList'); els.cookWrap = $('cookWrap');
  els.cookSortLabel = $('cookSortLabel'); els.cookRoleLabel = $('cookRoleLabel');
  els.cookSortBtn = $('cookSortBtn'); els.cookRoleBtn = $('cookRoleBtn');
  els.ingMeta = $('ingMeta'); els.ingSeg = $('ingSeg'); els.ingList = $('ingList'); els.ingWrap = $('ingWrap');
  const qEls = {
    summary: $('qBagSummary'), clear: $('qClear'), strip: $('qStrip'), portable: $('qPortable'),
    meta: $('qMeta'), grid: $('qGrid'), main: $('queryMain'),
    results: $('qResults'), resHead: $('qResHead'), resSummary: $('qResSummary'), toggle: $('qToggleBtn'),
    body: $('qResultsBody'), secs: $('qResultSections')
  };

  /* ---------- wire events for new tabs ---------- */
  els.cookList.addEventListener('click', e => {
    const clr = e.target.closest('[data-action="clear-search-cook"]');
    if(clr){ searchState.cook = ''; els.search.value = ''; els.clearSearch.hidden = true; renderCookList(); return; }
    const row = e.target.closest('.crow'); if(!row) return;
    if(els.search === document.activeElement) els.search.blur();
    openDishSheet(row.dataset.dish);
  });
  els.cookSeg.addEventListener('click', e => {
    const b = e.target.closest('.seg'); if(!b) return;
    cookFilter = b.dataset.cf; renderCookList();
  });
  els.cookSortBtn.addEventListener('click', () => {
    openChoiceSheet('烹饪排序', '按你关心的数值重新排列料理列表。', COOK_SORTS, cookSort, k => { cookSort = k; renderCookList(); els.cookWrap.scrollTop = 0; });
  });
  els.cookRoleBtn.addEventListener('click', () => {
    openChoiceSheet('角色忌口', '按官方食物类型筛选：薇格弗德只吃肉类与甜点，沃特只吃蔬菜与甜点。', COOK_ROLES, cookRole, k => { cookRole = k; renderCookList(); els.cookWrap.scrollTop = 0; });
  });
  els.ingList.addEventListener('click', e => {
    const clr = e.target.closest('[data-action="clear-search-ing"]');
    if(clr){ searchState.ing = ''; els.search.value = ''; els.clearSearch.hidden = true; renderIngList(); return; }
    const row = e.target.closest('.irow'); if(!row) return;
    if(els.search === document.activeElement) els.search.blur();
    openIngSheet(row.dataset.ing);
  });
  els.ingSeg.addEventListener('click', e => {
    const b = e.target.closest('.seg'); if(!b) return;
    const k = b.dataset.tag;
    if(!k) ingTags.clear();
    else if(ingTags.has(k)) ingTags.delete(k);
    else ingTags.add(k);
    renderIngList();
  });
  $('ingClose').addEventListener('click', closeIngSheet);
  $('ingOverlay').addEventListener('click', e => { if(e.target === $('ingOverlay')) closeIngSheet(); });
  $('ingKeyList').addEventListener('click', e => { const b = e.target.closest('[data-ingdish]'); if(b) openDishSheet(b.dataset.ingdish, null); });
  $('ingFillList').addEventListener('click', e => { const b = e.target.closest('[data-ingdish]'); if(b) openDishSheet(b.dataset.ingdish, null); });
  $('qPresetsBtn').addEventListener('click', openPresetSheet);
  qEls.grid.addEventListener('click', e => {
    const clr = e.target.closest('[data-action="clear-search-query"]');
    if(clr){ searchState.query = ''; els.search.value = ''; els.clearSearch.hidden = true; renderQueryGrid(); return; }
    const mn = e.target.closest('[data-qminus]');
    if(mn){ const id = mn.dataset.qminus; qSetCount(id, (qSel.get(id) || 0) - 1); return; }
    const tile = e.target.closest('[data-qing]'); if(!tile) return;
    const id = tile.dataset.qing;
    const cur = qSel.get(id) || 0;
    if(cur >= 4){ toast('每种食材最多放 4 个'); return; }
    qSetCount(id, cur + 1);
  });
  qEls.strip.addEventListener('click', e => {
    const rm = e.target.closest('[data-qrm]'); if(!rm) return;
    qSetCount(rm.dataset.qrm, 0);
  });
  qEls.clear.addEventListener('click', () => {
    if(!qSel.size) return;
    qSel.clear(); saveQSel(); recomputeQuery(); toast('已清空我的食材');
  });
  qEls.portable.addEventListener('change', () => {
    qPortable = !!qEls.portable.checked;
    qComboCache.clear();
    recomputeQuery();
  });
  qEls.toggle.addEventListener('click', e => { e.stopPropagation(); toggleQResults(); });
  qEls.resHead.addEventListener('click', e => { if(e.target.closest('button')) return; toggleQResults(); });
  function toggleQResults(){
    qCollapsed = !qCollapsed;
    qEls.results.classList.toggle('collapsed', qCollapsed);
    qEls.toggle.setAttribute('aria-expanded', String(!qCollapsed));
  }
  qEls.secs.addEventListener('click', e => {
    const g2h = e.target.closest('#qGray2Head');
    if(g2h){ qGray2Open = !qGray2Open; renderQueryResults(); return; }
    const card = e.target.closest('[data-qdish]'); if(!card) return;
    const x = findQueryItem(card.dataset.qdish);
    openDishSheet(card.dataset.qdish, x ? {fromQuery: true, combo: x.combo, missing: x.missing, options: x.options, prob: x.prob} : null);
  });
  $('dishClose').addEventListener('click', closeDishSheet);
  $('dishOverlay').addEventListener('click', e => { if(e.target === $('dishOverlay')) closeDishSheet(); });
  $('dishCombos').addEventListener('click', e => {
    const b = e.target.closest('[data-load-combo]'); if(!b) return;
    const rid = $('dishName').dataset.rid;
    const r = cRecMap.get(rid); if(!r) return;
    const combo = (r.combos || [])[parseInt(b.dataset.loadCombo, 10)];
    if(!combo) return;
    qSel = new Map();
    for(const id of combo){ if(cIngMap.has(id)) qSel.set(id, (qSel.get(id) || 0) + 1); }
    saveQSel();
    closeDishSheet();
    switchTab('query');
    toast('已带入：' + comboText(combo));
  });

  /* ---------- resizable bottom panels ---------- */
  const RES_H_KEY = 'dst_panel_h_v1';
  function initResizer(bar){
    const panel = bar.closest('.results'); if(!panel || !bar) return;
    const key = bar.dataset.resize;
    function save(h){
      try{
        const raw = localStorage.getItem(RES_H_KEY);
        const obj = raw ? JSON.parse(raw) : {};
        obj[key] = Math.round(h);
        localStorage.setItem(RES_H_KEY, JSON.stringify(obj));
      }catch(e){}
    }
    try{
      const raw = localStorage.getItem(RES_H_KEY);
      if(raw){
        const obj = JSON.parse(raw);
        if(obj[key]){
          const maxH = Math.max(160, window.innerHeight * 0.74);
          const h = Math.max(92, Math.min(maxH, obj[key]));
          panel.style.height = h + 'px';
        }
      }
    }catch(e){}
    let dragging = false, startY = 0, startH = 0, curH = 0;
    bar.addEventListener('pointerdown', e => {
      if(e.pointerType === 'mouse' && e.button !== 0) return;
      dragging = true; startY = e.clientY; startH = panel.getBoundingClientRect().height; curH = startH;
      bar.classList.add('dragging');
      panel.classList.remove('collapsed');
      if(key === 'craft'){ resultsCollapsed = false; els.toggleBtn.setAttribute('aria-expanded', 'true'); }
      else { qCollapsed = false; qEls.toggle.setAttribute('aria-expanded', 'true'); }
      try{ bar.setPointerCapture(e.pointerId); }catch(err){}
      e.preventDefault(); hideToast();
    });
    bar.addEventListener('pointermove', e => {
      if(!dragging) return;
      const maxH = Math.max(170, Math.min(window.innerHeight - 140, window.innerHeight * 0.76));
      let h = startH + (startY - e.clientY);
      h = Math.max(92, Math.min(maxH, h));
      curH = h;
      panel.style.height = h + 'px';
      e.preventDefault();
    });
    function end(e){
      if(!dragging) return;
      dragging = false; bar.classList.remove('dragging');
      try{ bar.releasePointerCapture(e.pointerId); }catch(err){}
      save(curH);
    }
    bar.addEventListener('pointerup', end);
    bar.addEventListener('pointercancel', end);
  }
  initResizer(document.querySelector('#results .resize-bar'));
  initResizer(document.querySelector('#qResults .resize-bar'));

  /* ---------- commands (v2.1) ---------- */
  const CMDS = DATA.commands || {editions:{}};
  const CMD_ED_KEY = 'dst_cmd_edition_v1';
  const CMD_CAT_KEY = 'dst_cmd_cat_v1';
  const CMD_FAV_KEY = 'dst_cmd_favs_v1';
  const cmdEls = {
    wrap: $('cmdWrap'), edition: $('cmdEdition'), meta: $('cmdMeta'),
    seg: $('cmdSeg'), list: $('cmdList'), foot: $('cmdFoot')
  };
  const cmdState = {ed:'dst', cat:{dst:'simple', sp:'simple'}, favs:new Set()};
  const cmdVals = new Map(); // item id -> { paramKey: typedValue } (kept for the session)
  const cmdItemById = new Map();
  Object.keys(CMDS.editions || {}).forEach(ed => {
    (CMDS.editions[ed].items || []).forEach(it => cmdItemById.set(it.id, it));
  });

  function initCmdState(){
    try{
      const ed = localStorage.getItem(CMD_ED_KEY);
      if(ed && CMDS.editions[ed]) cmdState.ed = ed;
    }catch(e){}
    if(!CMDS.editions[cmdState.ed]){
      const ks = Object.keys(CMDS.editions || {});
      cmdState.ed = ks.includes('dst') ? 'dst' : (ks[0] || 'dst');
    }
    try{
      const raw = localStorage.getItem(CMD_CAT_KEY);
      if(raw){
        const o = JSON.parse(raw);
        Object.keys(CMDS.editions || {}).forEach(ed => {
          if(o && typeof o[ed] === 'string') cmdState.cat[ed] = o[ed];
        });
      }
    }catch(e){}
    Object.keys(CMDS.editions || {}).forEach(ed => {
      const cats = CMDS.editions[ed].cats || [];
      if(cmdState.cat[ed] !== 'fav' && !cats.some(c => c.k === cmdState.cat[ed])) cmdState.cat[ed] = (cats[0] && cats[0].k) || 'simple';
    });
    try{
      const raw = localStorage.getItem(CMD_FAV_KEY);
      if(raw){
        const arr = JSON.parse(raw);
        if(Array.isArray(arr)) arr.forEach(id => { if(cmdItemById.has(id)) cmdState.favs.add(id); });
      }
    }catch(e){}
  }
  function saveCmdState(){
    try{ localStorage.setItem(CMD_ED_KEY, cmdState.ed); }catch(e){}
    try{ localStorage.setItem(CMD_CAT_KEY, JSON.stringify(cmdState.cat)); }catch(e){}
    try{ localStorage.setItem(CMD_FAV_KEY, JSON.stringify(Array.from(cmdState.favs))); }catch(e){}
  }

  function cmdInputUnits(text){
    let u = 0;
    for(const ch of String(text || '')){
      const c = ch.codePointAt(0);
      const wide = (c >= 0x2E80 && c <= 0x9FFF) || (c >= 0xF900 && c <= 0xFAFF) || (c >= 0xFF00 && c <= 0xFFEF);
      u += wide ? 2.05 : 1;
    }
    return u;
  }
  function cmdInputWidth(p, val){
    const base = val ? cmdInputUnits(val) : cmdInputUnits(p && p.ph ? p.ph : p ? p.k : '');
    return Math.max(5.5, Math.min(20, Math.ceil(base) + 1.6));
  }
  function cmdTemplateHtml(it){
    const pm = new Map((it.p || []).map(p => [p.k, p]));
    const vals = cmdVals.get(it.id) || {};
    const parts = String(it.cmd || '').split(/\{\{(\w+)\}\}/);
    let html = '';
    for(let i = 0; i < parts.length; i++){
      if(i % 2 === 0){
        if(parts[i]) html += `<span>${esc(parts[i])}</span>`;
      } else {
        const k = parts[i];
        const p = pm.get(k) || {k, ph:k};
        const val = vals[k] || '';
        const w = cmdInputWidth(p, val);
        html += `<input class="cmd-input" data-param="${esc(k)}" value="${esc(val)}" placeholder="${esc(p.ph || k)}" aria-label="${esc(p.ph || k)}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" style="width:${w.toFixed(1)}ch">`;
      }
    }
    return html;
  }
  function cmdCardHtml(it){
    const on = cmdState.favs.has(it.id);
    return `<article class="cmd-card" data-cmd-id="${esc(it.id)}">` +
      `<div class="cmd-head"><div class="cmd-title-wrap"><h3 class="cmd-title">${esc(it.title)}</h3><div class="cmd-en">${esc(it.en || '')}</div></div>` +
      `<button class="cmd-star${on ? ' on' : ''}" type="button" data-cmd-fav="${esc(it.id)}" aria-label="${on ? '取消收藏' : '收藏'} ${esc(it.title)}" aria-pressed="${on}">` +
      `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2l2.7 5.5 6.1.9-4.4 4.3 1 6-5.4-2.8-5.4 2.8 1-6-4.4-4.3 6.1-.9z"/></svg></button></div>` +
      (it.desc ? `<p class="cmd-desc">${esc(it.desc)}</p>` : '') +
      `<div class="cmd-code-row"><div class="cmd-code">${cmdTemplateHtml(it)}</div>` +
      `<button class="cmd-copy" type="button" data-cmd-copy="${esc(it.id)}" aria-label="复制 ${esc(it.title)}">` +
      `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="11" height="12" rx="2"/><path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v9A2.5 2.5 0 0 0 6.5 18H8"/></svg><span>复制</span></button></div>` +
      (it.note ? `<div class="cmd-note">${esc(it.note)}</div>` : '') +
      `</article>`;
  }
  function renderCmdEdition(){
    const eds = Object.keys(CMDS.editions || {});
    cmdEls.edition.innerHTML = eds.map(ed => {
      const e = CMDS.editions[ed];
      const on = ed === cmdState.ed;
      return `<button class="ed-btn${on ? ' active' : ''}" type="button" data-ed="${esc(ed)}" role="tab" aria-selected="${on}">${esc(e.label || ed)}<small>${(e.items || []).length}</small></button>`;
    }).join('');
  }
  function renderCmdSeg(){
    const e = CMDS.editions[cmdState.ed];
    if(!e){ cmdEls.seg.innerHTML = ''; return; }
    const items = e.items || [];
    const searching = !!searchState.cmd.trim();
    const cur = searching ? '' : cmdState.cat[cmdState.ed];
    const favCount = items.filter(it => cmdState.favs.has(it.id)).length;
    let html = `<button class="seg${cur === 'fav' ? ' active' : ''}" type="button" data-cc="fav" aria-pressed="${cur === 'fav'}"><span class="star-glyph">★</span>收藏<small>${favCount}</small></button>`;
    (e.cats || []).forEach(c => {
      const n = items.filter(it => it.cat === c.k).length;
      html += `<button class="seg${cur === c.k ? ' active' : ''}" type="button" data-cc="${esc(c.k)}" aria-pressed="${cur === c.k}">${esc(c.label)}<small>${n}</small></button>`;
    });
    cmdEls.seg.innerHTML = html;
  }
  function visibleCmdItems(){
    const e = CMDS.editions[cmdState.ed];
    if(!e) return [];
    const items = e.items || [];
    const q = searchState.cmd.trim();
    if(q){
      const tokens = norm(q).split(' ').filter(Boolean);
      const catMap = new Map((e.cats || []).map(c => [c.k, c.label]));
      return items.filter(it => {
        const hay = norm([it.title, it.en || '', it.desc || '', it.note || '', it.cmd || '',
          (it.p || []).map(p => p.ph).join(' '), catMap.get(it.cat) || ''].join(' '));
        for(const t of tokens) if(hay.indexOf(t) === -1) return false;
        return true;
      });
    }
    const cat = cmdState.cat[cmdState.ed];
    if(cat === 'fav') return items.filter(it => cmdState.favs.has(it.id));
    return items.filter(it => it.cat === cat);
  }
  function renderCmdList(){
    const e = CMDS.editions[cmdState.ed];
    if(!e){ cmdEls.list.innerHTML = ''; return; }
    const list = visibleCmdItems();
    const q = searchState.cmd.trim();
    const cat = cmdState.cat[cmdState.ed];
    const catObj = (e.cats || []).find(c => c.k === cat);
    const catLabel = cat === 'fav' ? '收藏' : (catObj ? catObj.label : '');
    let meta;
    if(q){
      meta = `<span class="cmd-meta-l">搜索 “<b>${esc(q)}</b>” · <b>${list.length}</b> 条</span><span class="hint">${esc(e.label)} · 全部分类</span>`;
    } else if(cat === 'fav'){
      meta = `<span class="cmd-meta-l"><b>收藏</b> · ${list.length} 条</span><span class="hint">点命令右上角 ★ 收藏</span>`;
    } else {
      meta = `<span class="cmd-meta-l"><b>${esc(e.label)} · ${esc(catLabel)}</b> · ${list.length} 条</span><span class="hint">填参数后点「复制」</span>`;
    }
    cmdEls.meta.innerHTML = meta;
    if(!list.length){
      if(q){
        cmdEls.list.innerHTML = `<div class="cmd-empty"><div class="big">🔍</div>没有找到 “${esc(q)}” 相关的命令。<br>试试功能名（如 传送）、命令（如 c_spawn）或说明关键词。<br><button class="link-btn" type="button" data-action="clear-cmd-search">清除搜索</button></div>`;
      } else if(cat === 'fav'){
        cmdEls.list.innerHTML = `<div class="cmd-empty"><div class="big">☆</div>还没有收藏命令。<br>点任意命令右上角的星星，常用命令会出现在这里。</div>`;
      } else {
        cmdEls.list.innerHTML = `<div class="cmd-empty"><div class="big">&gt;_</div>这个分类暂时没有命令。</div>`;
      }
      return;
    }
    cmdEls.list.innerHTML = list.map(cmdCardHtml).join('');
  }
  function renderCmdAll(){
    renderCmdEdition();
    renderCmdSeg();
    renderCmdList();
  }
  function clearCmdSearch(refocus){
    searchState.cmd = '';
    if(activeTab === 'cmd'){ els.search.value = ''; els.clearSearch.hidden = true; }
    renderCmdSeg();
    renderCmdList();
    if(refocus) els.search.focus();
  }

  function cmdFallbackCopy(text){
    try{
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;padding:0;border:0;opacity:0;font-size:16px';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, text.length);
      const ok = document.execCommand('copy');
      ta.remove();
      return !!ok;
    }catch(e){ return false; }
  }
  function cmdCopyText(text, done){
    if(navigator.clipboard && window.isSecureContext){
      navigator.clipboard.writeText(text).then(() => done(true)).catch(() => done(cmdFallbackCopy(text)));
    } else {
      done(cmdFallbackCopy(text));
    }
  }
  function cmdCopyFeedback(it, text, btn, ok){
    if(!ok){
      toast('复制失败，请长按命令文本手动复制');
      return;
    }
    if(btn){
      const label = btn.querySelector('span');
      btn.classList.add('copied');
      if(label) label.textContent = '已复制';
      clearTimeout(btn._copyTimer);
      btn._copyTimer = setTimeout(() => {
        btn.classList.remove('copied');
        if(label) label.textContent = '复制';
      }, 1400);
    }
    toast('已复制：' + (text.length > 34 ? text.slice(0, 34) + '…' : text));
  }

  cmdEls.edition.addEventListener('click', e => {
    const b = e.target.closest('.ed-btn[data-ed]'); if(!b) return;
    const ed = b.dataset.ed;
    if(!CMDS.editions[ed] || ed === cmdState.ed) return;
    cmdState.ed = ed;
    saveCmdState();
    renderCmdAll();
    cmdEls.wrap.scrollTop = 0;
  });
  cmdEls.seg.addEventListener('click', e => {
    const b = e.target.closest('.seg[data-cc]'); if(!b) return;
    cmdState.cat[cmdState.ed] = b.dataset.cc;
    saveCmdState();
    if(searchState.cmd.trim()) clearCmdSearch(false);
    else { renderCmdSeg(); renderCmdList(); }
    cmdEls.wrap.scrollTop = 0;
  });
  cmdEls.list.addEventListener('input', e => {
    const inp = e.target.closest('.cmd-input'); if(!inp) return;
    const card = inp.closest('.cmd-card'); if(!card) return;
    const id = card.dataset.cmdId;
    const it = cmdItemById.get(id); if(!it) return;
    const k = inp.dataset.param;
    let vals = cmdVals.get(id);
    if(!vals){ vals = {}; cmdVals.set(id, vals); }
    vals[k] = inp.value;
    const p = (it.p || []).find(x => x.k === k) || {k, ph:k};
    const w = cmdInputWidth(p, inp.value).toFixed(1) + 'ch';
    card.querySelectorAll('.cmd-input').forEach(other => {
      if(other.dataset.param !== k) return;
      if(other !== inp) other.value = inp.value;
      other.classList.remove('missing');
      other.style.width = w;
    });
  });
  cmdEls.list.addEventListener('click', e => {
    const clr = e.target.closest('[data-action="clear-cmd-search"]');
    if(clr){ clearCmdSearch(true); return; }
    const favBtn = e.target.closest('[data-cmd-fav]');
    if(favBtn){
      const id = favBtn.dataset.cmdFav;
      const it = cmdItemById.get(id);
      let added;
      if(cmdState.favs.has(id)){ cmdState.favs.delete(id); added = false; toast('已取消收藏'); }
      else { cmdState.favs.add(id); added = true; toast('已收藏：' + (it ? it.title : '')); }
      saveCmdState();
      renderCmdSeg();
      if(!searchState.cmd.trim() && cmdState.cat[cmdState.ed] === 'fav'){
        renderCmdList();
      } else {
        favBtn.classList.toggle('on', added);
        favBtn.setAttribute('aria-pressed', String(added));
        favBtn.setAttribute('aria-label', (added ? '取消收藏' : '收藏') + ' ' + (it ? it.title : ''));
      }
      return;
    }
    const copyBtn = e.target.closest('[data-cmd-copy]');
    if(!copyBtn) return;
    const card = copyBtn.closest('.cmd-card');
    const it = cmdItemById.get(copyBtn.dataset.cmdCopy);
    if(!it || !card) return;
    const vals = cmdVals.get(it.id) || {};
    const params = it.p || [];
    const missing = params.filter(p => !(String(vals[p.k] || '').trim()) && p.val == null);
    if(missing.length){
      card.querySelectorAll('.cmd-input.missing').forEach(x => x.classList.remove('missing'));
      let firstInput = null;
      missing.forEach(p => {
        card.querySelectorAll('.cmd-input').forEach(inp => {
          if(inp.dataset.param === p.k){
            inp.classList.add('missing');
            if(!firstInput) firstInput = inp;
          }
        });
      });
      if(firstInput) firstInput.focus();
      toast('请先填写：' + (missing[0].ph || missing[0].k));
      return;
    }
    const text = String(it.cmd || '').replace(/\{\{(\w+)\}\}/g, (m, k) => {
      const p = params.find(x => x.k === k);
      let v = String(vals[k] || '').trim();
      if(!v && p && p.val != null) v = String(p.val);
      return v || m;
    });
    cmdCopyText(text, ok => cmdCopyFeedback(it, text, copyBtn, ok));
  });

  /* ---------- boot new module ---------- */
  initDensity();
  const cmdDstN = (CMDS.editions.dst && CMDS.editions.dst.items.length) || 0;
  const cmdSpN = (CMDS.editions.sp && CMDS.editions.sp.items.length) || 0;
  if(DATA.meta){
    const ver = '数据版本 v' + DATA.meta.version + ' · 更新于 ' + DATA.meta.updated;
    $('infoVersion').textContent = ver + ' · 配方 ' + DATA.meta.counts.cookRecipes + ' 道 / 食材 ' + DATA.meta.counts.cookIngredients + ' 种 / 制作物品 ' + DATA.meta.counts.craftItems + ' 件 / 命令 联机 ' + cmdDstN + ' 条 · 单机 ' + cmdSpN + ' 条';
    $('cookFoot').textContent = '— ' + ver + ' —';
    $('ingFoot').textContent = '— ' + ver + ' —';
    $('cmdFoot').textContent = '— ' + ver + ' · 联机版 ' + cmdDstN + ' 条 / 单机版 ' + cmdSpN + ' 条 —';
  }
  initCmdState();
  renderCmdAll();
  renderIngSeg();
  renderQueryStrip();
  renderQueryGrid();
  renderQueryResults();

  /* ---------- boot ---------- */
  renderAll();
})();
