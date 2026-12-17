import re, json, sys, math
sys.stdout.reconfigure(encoding='utf-8')
SRC = r"C:/Users/Administrator/AppData/Local/Temp/dstsrc/dst-scripts-main"

# ---------- TUNING constants ----------
tl = open(SRC + '/tuning.lua', encoding='utf-8').read()
env = {'seg_time': 30, 'total_day_time': 480, 'day_segs': 10, 'dusk_segs': 4, 'night_segs': 2,
       'day_time': 300, 'dusk_time': 120, 'night_time': 60, 'calories_per_day': 75, 'perish_warp': 1,
       'wilson_health': 150, 'wilson_hunger': 150, 'wilson_sanity': 200, 'multiplayer_armor_durability_modifier': 0.7,
       'multiplayer_attack_modifier': 1}
tun = {}
for m in re.finditer(r'^\s*([A-Z][A-Z0-9_]*)\s*=\s*([^,\n]+),?', tl, re.M):
    name, expr = m.group(1), m.group(2).strip()
    if name in env or not re.fullmatch(r'[\w\s.+\-*/()]+', expr):
        continue
    try:
        val = eval(expr, {'__builtins__': {}}, {**env, **tun})
        if isinstance(val, (int, float)):
            tun[name] = val
    except Exception:
        pass
env.update(tun)
print('tuning parsed', len(tun), 'BASE_COOK_TIME', tun.get('BASE_COOK_TIME'), 'PERISH_FAST days', tun.get('PERISH_FAST', 0) / 480)

def num(expr):
    e = expr.strip()
    if e in ('nil',): return None
    e = e.replace('TUNING.', '')
    if not re.fullmatch(r'[\w\s.+\-*/()]+', e):
        raise ValueError('bad expr ' + expr)
    return eval(e, {'__builtins__': {}}, env)

# ---------- block extraction ----------
def extract_blocks(path):
    s = open(path, encoding='utf-8').read()
    lines = s.split('\n')
    keys = []
    for i, l in enumerate(lines):
        m = re.match(r'^\s*([a-z_0-9]+)\s*=\s*(?:\{\s*)?$', l)
        if m:
            # next non-empty line begins with '{'
            j = i + 1
            while j < len(lines) and not lines[j].strip():
                j += 1
            if j < len(lines) and lines[j].strip().startswith('{'):
                keys.append((m.group(1), i, j))
    # dedupe nested false positives: keys must be at top-level table indentation equal to first key
    if not keys:
        return []
    out = []
    start_index = {i: (k, j) for k, i, j in keys}
    # build char offsets
    offs = [0]
    for l in lines:
        offs.append(offs[-1] + len(l) + 1)
    for idx, (k, li, lj) in enumerate(keys):
        start = offs[lj]
        # brace match from start
        depth = 0; i = start; n = len(s)
        while i < n:
            c = s[i]
            if c == '{': depth += 1
            elif c == '}':
                depth -= 1
                if depth == 0: break
            i += 1
        body = s[start:i+1]
        # only keep blocks that contain test = function
        if 'test' in body and ('function' in body):
            out.append((k, body))
    return out

files = [('preparedfoods.lua', 'normal'), ('preparedfoods_warly.lua', 'warly'), ('preparednonfoods.lua', 'nonfood')]
all_blocks = []
for fn, kind in files:
    bs = extract_blocks(SRC + '/' + fn)
    print(fn, len(bs), [k for k, _ in bs][:6])
    for k, body in bs:
        all_blocks.append((k, body, kind))
print('total blocks', len(all_blocks))

# perishtime overrides
wf = open(SRC + '/wintersfeastcookedfoods.lua', encoding='utf-8').read()
wf_cook = {m.group(1): float(m.group(2)) for m in re.finditer(r'([a-z_0-9]+)\s*=\s*\{\s*cooktime\s*=\s*([\d.]+)', wf)}

# po strings for oneat_desc
txt = open(SRC + '/languages/chinese_s.po', encoding='utf-8').read()
po = {}
for b in txt.split('\n\n'):
    m = re.search(r'msgctxt "(STRINGS\.UI\.COOKBOOK\.\w+)"\nmsgid "(.*?)"\nmsgstr "(.*?)"', b, re.S)
    if m:
        po[m.group(1).split('.')[-1]] = {'en': m.group(2), 'cn': m.group(3)}
en_names = json.load(open('names.json', encoding='utf-8'))
# english NAMES msgid from po for recipe names
en_names_map = {}
for b in txt.split('\n\n'):
    m = re.search(r'msgctxt "STRINGS\.NAMES\.([A-Z0-9_]+)"\nmsgid "(.*?)"\nmsgstr "(.*?)"', b, re.S)
    if m:
        en_names_map[m.group(1)] = (m.group(2), m.group(3))

def lua_test_to_js(expr):
    e = expr.strip()
    # replace lua operators (word boundaries)
    e = re.sub(r'\bnot\b', '!', e)
    e = re.sub(r'\band\b', '&&', e)
    e = re.sub(r'\bor\b', '||', e)
    e = e.replace('~=', '!=')
    e = re.sub(r'(?<![=!<>])==(?!=)', '===', e)
    e = re.sub(r'(?<![<!>])!=(?!=)', '!==', e)
    e = re.sub(r'\btrue\b', 'true', e)
    return e

recipes = []
for k, body, kind in all_blocks:
    tm = re.search(r'test\s*=\s*function\s*\([^)]*\)(.*?)\bend\b', body, re.S)
    tb = tm.group(1) if tm else ''
    rm = re.search(r'\breturn\b(.*)', tb, re.S)
    test_lua = ' '.join(rm.group(1).split()) if rm else ''
    # strip trailing comment
    test_lua = re.sub(r'--.*$', '', test_lua).strip()
    def getf(name):
        m = re.search(r'\b' + name + r'\s*=\s*([^,\n]+)', body)
        return m.group(1).strip() if m else None
    pri = float(getf('priority') or 0)
    ft = re.search(r'foodtype\s*=\s*FOODTYPE\.(\w+)', body)
    health = num(getf('health')) if getf('health') else 0
    hunger = num(getf('hunger')) if getf('hunger') else 0
    sanity = num(getf('sanity')) if getf('sanity') else 0
    pt_expr = getf('perishtime')
    perishtime = num(pt_expr) if pt_expr else None
    cpt = getf('cookpot_perishtime')
    cookpot_perishtime = num(cpt) if cpt is not None else None
    cooktime = float(getf('cooktime') or 1)
    tags = re.search(r'tags\s*=\s*\{([^}]*)\}', body)
    taglist = re.findall(r'"([^"]+)"', tags.group(1)) if tags else []
    temp = re.search(r'temperature\s*=\s*TUNING\.([A-Z_]+)', body)
    tempdur = re.search(r'temperatureduration\s*=\s*TUNING\.([A-Z_]+)', body)
    oad = re.search(r'oneat_desc\s*=\s*STRINGS\.UI\.COOKBOOK\.(\w+)', body)
    prefabs = re.search(r'^\s*prefabs\s*=\s*\{([^}]*)\}', body, re.M)
    cdm = re.search(r'card_def\s*=\s*\{\s*ingredients\s*=\s*\{(.*?)\}\s*\}', body, re.S)
    card = [(a, int(b)) for a, b in re.findall(r'\{\s*"([^"]+)"\s*,\s*(\d+)\s*\}', cdm.group(1))] if cdm else []
    overridebuild = getf('overridebuild')
    name_key = k.upper()
    if kind == 'nonfood':
        nm_en, nm_cn = en_names_map.get(name_key, (k, k))
    else:
        nm = en_names.get(name_key)
        nm_en, nm_cn = (nm['en'], nm['cn']) if nm else (k, k)
    rec = {
        'id': k, 'cn': nm_cn, 'en': nm_en, 'warly': kind == 'warly', 'nonfood': kind == 'nonfood',
        'foodtype': ft.group(1).lower() if ft else None,
        'health': round(health, 3), 'hunger': round(hunger, 3), 'sanity': round(sanity, 3),
        'perishDays': (None if perishtime is None else round(perishtime / 480, 3)),
        'cookpotPerish0': cookpot_perishtime == 0,
        'cooktimeMult': cooktime,
        'cookTimeSec': round(20 * cooktime, 2),
        'wfCooktime': wf_cook.get(k),
        'priority': pri,
        'tags': taglist,
        'temperature': tun.get(temp.group(1)) if temp else None,
        'tempDuration': tun.get(tempdur.group(1)) if tempdur else None,
        'oneatEn': po.get(oad.group(1), {}).get('en') if oad else None,
        'oneatCn': po.get(oad.group(1), {}).get('cn') if oad else None,
        'prefabs': re.findall(r'"([^"]+)"', prefabs.group(1)) if prefabs else [],
        'card': card,
        'overridebuild': overridebuild.strip('"') if overridebuild else None,
        'testLua': test_lua,
        'testJs': lua_test_to_js(test_lua),
    }
    recipes.append(rec)

json.dump(recipes, open('recipes_lua.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for r in recipes[:5]:
    print(r['id'], r['cn'], r['health'], r['hunger'], r['sanity'], r['perishDays'], r['cookTimeSec'], r['priority'], r['testJs'])
print('count', len(recipes))
# quick check all testJs look sane
for r in recipes:
    if not r['testJs'] or 'function' in r['testJs'] or ' end' in r['testJs']:
        print('SUSPECT', r['id'], r['testJs'])
