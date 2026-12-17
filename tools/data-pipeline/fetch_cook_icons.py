import json, sys, io, base64, urllib.request, urllib.parse, concurrent.futures
from PIL import Image
sys.stdout.reconfigure(encoding='utf-8')
items = json.load(open('ingredients_final.json', encoding='utf-8'))
recs = json.load(open('recipes_lua.json', encoding='utf-8'))
ref = json.load(open('ref_recipes.json', encoding='utf-8'))
ref_ing = {r['id']: r for r in json.load(open('ref_ingredients.json', encoding='utf-8'))}

def get(url, headers=None, tries=3):
    last = None
    for _ in range(tries):
        try:
            req = urllib.request.Request(url, headers=headers or {'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req, timeout=40) as r:
                return r.read()
        except Exception as e:
            last = e
    return None

def wsrv(file):
    url = 'https://wsrv.nl/?url=' + urllib.parse.quote('dontstarve.wiki.gg/images/' + file, safe='')
    return get(url)

def gh_icon(path):
    url = 'https://api.github.com/repos/starryChina/DontStarve-recipes/contents/' + path
    return get(url, {'User-Agent': 'Mozilla/5.0', 'Accept': 'application/vnd.github.raw'})

def to_webp(data, size=64, q=80):
    im = Image.open(io.BytesIO(data)).convert('RGBA')
    if im.size != (size, size):
        im = im.resize((size, size), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, 'WEBP', quality=q, method=4)
    return buf.getvalue()

def fetch_ing(it):
    iid = it['id']
    # user-provided name override for asparagus_cooked
    fname = it['en'].replace(' ', '_') + '.png'
    if iid == 'asparagus_cooked':
        fname = 'Cooked_Asparagus.png'
    data = wsrv(fname)
    src = 'wsrv:' + fname
    if not data or data[:4] != b'\x89PNG':
        # try ref wikiFile
        fam = iid
        for suf in ('_cooked', '_dried', '_inv'):
            if fam.endswith(suf): fam = fam[:-len(suf)]
        if fam in ref_ing:
            alt = ref_ing[fam]['wikiFile']
            data = wsrv(alt)
            src = 'wsrv-fallback:' + alt
    if not data or data[:4] != b'\x89PNG':
        # try github repo icons
        data = gh_icon('public/icons/ingredients/' + iid + '.png')
        src = 'gh:' + iid
    if not data or data[:4] != b'\x89PNG':
        return iid, None, src
    return iid, to_webp(data), src

def fetch_rec(r):
    rid = r['id']
    data = gh_icon('public/icons/recipes/' + rid + '.png')
    src = 'gh:' + rid
    if not data or data[:4] != b'\x89PNG':
        return rid, None, src
    return rid, to_webp(data), src

out = {'ing': {}, 'rec': {}}
with concurrent.futures.ThreadPoolExecutor(6) as ex:
    ires = list(ex.map(fetch_ing, items))
    rres = list(ex.map(fetch_rec, recs))
fails = []
for iid, b, src in ires:
    if b is None: fails.append(('ing', iid, src))
    else: out['ing'][iid] = 'data:image/webp;base64,' + base64.b64encode(b).decode()
for rid, b, src in rres:
    if b is None: fails.append(('rec', rid, src))
    else: out['rec'][rid] = 'data:image/webp;base64,' + base64.b64encode(b).decode()
print('ing icons', len(out['ing']), 'rec icons', len(out['rec']), 'fails', fails)
json.dump(out, open('cook_icons.json', 'w'))
import os
print('icons json bytes', os.path.getsize('cook_icons.json'))
print('sample avg ing', sum(len(v) for v in out['ing'].values()) // max(1, len(out['ing'])), 'rec', sum(len(v) for v in out['rec'].values()) // max(1, len(out['rec'])))
