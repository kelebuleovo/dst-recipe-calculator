import json, sys
sys.stdout.reconfigure(encoding='utf-8')
lua = {r['id']: r for r in json.load(open('recipes_lua.json', encoding='utf-8'))}
ref = {r['id']: r for r in json.load(open('ref_recipes.json', encoding='utf-8'))}
for k in lua:
    a, b = lua[k], ref[k]
    d = []
    for f, rf in [('health','health'),('hunger','hunger'),('sanity','sanity'),('perishDays','perishDays'),('cookTimeSec','cookTimeSec'),('priority','priority')]:
        av, bv = a.get(f), b.get(rf)
        if (av is None) != (bv is None) or (av is not None and abs(av-bv) > 0.01):
            d.append(f'{f}:{av}|{bv}')
    if d: print(k, a['cn'], '; '.join(d))
print('--- special fields')
for k in ['powcake','jellybean','sweettea','batnosehat','dustmeringue','shroomcake','beefalofeed','beefalotreat','wetgoop','nightmarepie','glowberrymousse','voltgoatjelly','monstertartare','frogfishbowl','gazpacho','bonesoup']:
    r=lua[k]
    print(k, r['cn'], 'perish', r['perishDays'], 'cook', r['cookTimeSec'], 'pri', r['priority'], 'tags', r['tags'], 'temp', r['temperature'], r['tempDuration'], 'oneat', r['oneatCn'], 'prefabs', r['prefabs'], 'perish0', r['cookpotPerish0'])
