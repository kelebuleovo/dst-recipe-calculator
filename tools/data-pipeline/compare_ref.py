import json, sys
sys.stdout.reconfigure(encoding='utf-8')
lua = {r['id']: r for r in json.load(open('recipes_lua.json', encoding='utf-8'))}
ref = {r['id']: r for r in json.load(open('ref_recipes.json', encoding='utf-8'))}
print('only lua', set(lua) - set(ref), 'only ref', set(ref) - set(lua))
for k in lua:
    a, b = lua[k], ref[k]
    diffs = []
    for f, rf in [('health', 'health'), ('hunger', 'hunger'), ('sanity', 'sanity'), ('perishDays', 'perishDays'), ('cookTimeSec', 'cookTimeSec'), ('priority', 'priority')]:
        av, bv = a.get(f), b.get(rf)
        if av is None or bv is None:
            if (av is None) != (bv is None):
                diffs.append((f, av, bv))
        elif abs(av - bv) > 0.01:
            diffs.append((f, av, bv))
    if a['cn'] != b['nameZh'] or a['en'] != b['nameEn']:
        diffs.append(('name', a['cn'] + '/' + a['en'], b['nameZh'] + '/' + b['nameEn']))
    if a['warly'] != b['warlyOnly']:
        diffs.append(('warly', a['warly'], b['warlyOnly']))
    if diffs:
        print(k, diffs)
