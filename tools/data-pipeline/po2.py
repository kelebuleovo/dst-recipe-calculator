import re, json
SRC = r"C:/Users/Administrator/AppData/Local/Temp/dstsrc/dst-scripts-main"
txt = open(SRC + "/languages/chinese_s.po", encoding='utf-8').read()
blocks = txt.split('\n\n')
names = {}
for b in blocks:
    m = re.search(r'msgctxt "(STRINGS\.NAMES\.[A-Z0-9_]+)"\nmsgid "(.*?)"\nmsgstr "(.*?)"', b, re.S)
    if m:
        key = m.group(1).split('.')[-1]
        def unesc(x):
            return x.replace('\\"', '"').replace('\\n', '\n').replace('\\\\', '\\')
        names[key] = {'en': unesc(m.group(2)), 'cn': unesc(m.group(3))}
print('names', len(names))
json.dump(names, open('names.json', 'w', encoding='utf-8'), ensure_ascii=False)
for k in ['MEATBALLS', 'BERRIES', 'CARROT', 'MEAT', 'SMALLMEAT', 'ICE', 'HONEY', 'EGG', 'TALLBIRDEGG', 'DRAGONFRUIT', 'CAVE_BANANA', 'POMEGRANATE', 'KELP', 'BARNACLE', 'FIG', 'TRUNK_SUMMER', 'ROCK_AVOCADO_FRUIT_RIPE', 'ANCIENTFRUIT_NIGHTVISION', 'FROGLEGS_COOKED', 'MEAT_DRIED', 'OCEANFISH_SMALL_1_INV', 'RED_CAP', 'MOON_CAP', 'WOBSTER_SHELLER_LAND', 'PLANTMEAT', 'FROGLEGS', 'MANDRAKE']:
    print(k, names.get(k))
