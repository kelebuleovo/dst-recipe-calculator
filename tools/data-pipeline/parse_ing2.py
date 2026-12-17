import re, json
SRC = r"C:/Users/Administrator/AppData/Local/Temp/dstsrc/dst-scripts-main"
s = open(SRC + "/cooking.lua", encoding='utf-8').read()
# strip line comments
lines = []
for ln in s.split('\n'):
    # naive strip -- outside quotes
    out = []
    inq = None
    i = 0
    while i < len(ln):
        c = ln[i]
        if inq:
            out.append(c)
            if c == inq: inq = None
        elif c in '"\'':
            inq = c; out.append(c)
        elif ln[i:i+2] == '--':
            break
        else:
            out.append(c)
        i += 1
    lines.append(''.join(out))
s = '\n'.join(lines)

# resolve simple local list variables: local name = { "a", "b" }
vars = {}
for m in re.finditer(r'local\s+(\w+)\s*=\s*\{([^{}]*)\}', s):
    vars[m.group(1)] = re.findall(r'"([^"]+)"', m.group(2))

def eval_tags(t):
    tags = {}
    for k, v in re.findall(r'([a-z]+)\s*=\s*([\d.]+|true|false)', t):
        tags[k] = float(v) if v not in ('true', 'false') else (1.0 if v == 'true' else 0.0)
    return tags

ing = {}
order = []
def add(name, tags, cooked=False, dried=False):
    if name not in ing:
        order.append(name)
    ing[name] = {'tags': tags, 'cooked': cooked, 'dried': dried}

for m in re.finditer(r'AddIngredientValues\(\s*(\{[^}]*\}|\w+)\s*,\s*\{([^}]*)\}\s*(?:,\s*(true|false))?\s*(?:,\s*(true|false))?\s*\)', s, re.S):
    arg = m.group(1)
    names = re.findall(r'"([^"]+)"', arg) if arg.startswith('{') else vars.get(arg, [])
    tags = eval_tags(m.group(2))
    cancook = m.group(3) == 'true'
    candry = m.group(4) == 'true'
    for n in names:
        add(n, dict(tags))
        if cancook:
            add(n + '_cooked', dict(tags, precook=1.0), cooked=True)
        if candry:
            add(n + '_dried', dict(tags, dried=1.0), dried=True)

of = open(SRC + "/prefabs/oceanfishdef.lua", encoding='utf-8').read()
consts = {}
for m in re.finditer(r'(COOKER_INGREDIENT_\w+)\s*=\s*\{([^}]*)\}', of):
    consts[m.group(1)] = eval_tags(m.group(2))
# each block starting "\toceanfish_xxx = {" ; find following cooker_ingredient_value before next block
blocks = re.split(r'\n\s*(oceanfish_\w+)\s*=\s*\{', of)
for i in range(1, len(blocks), 2):
    name = blocks[i]; body = blocks[i+1]
    vm = re.search(r'cooker_ingredient_value\s*=\s*(\{[^}]*\}|\w+)', body)
    if not vm: continue
    val = vm.group(1)
    tags = eval_tags(val) if val.startswith('{') else consts.get(val)
    if tags is None: continue
    add(name + '_inv', dict(tags))

# filter out odd entries
bad = [k for k in order if k.startswith('_') or k.endswith('_inv_inv')]
print('total', len(order), 'bad', bad)
for k in order:
    print(k, ing[k]['tags'])
json.dump({'order': order, 'ing': ing}, open('ingredients_tags.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
