import json, re, sys
sys.stdout.reconfigure(encoding='utf-8')
ing = json.load(open('ingredients_tags.json', encoding='utf-8'))
names = json.load(open('names.json', encoding='utf-8'))
missing = []
have = []
for k in ing['order']:
    key = k.upper()
    if key in names and names[key]['cn']:
        have.append((k, names[key]['en'], names[key]['cn']))
    else:
        missing.append(k)
print('have', len(have), 'missing', len(missing))
print('MISSING:', missing)
for k, en, cn in have:
    print(k, '|', en, '|', cn)
