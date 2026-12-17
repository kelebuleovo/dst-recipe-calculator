import json, sys, io, base64, urllib.request, urllib.parse, concurrent.futures, os
from PIL import Image
sys.stdout.reconfigure(encoding='utf-8')
recs = json.load(open('recipes_lua.json', encoding='utf-8'))
out = json.load(open('cook_icons.json'))
def get(url, tries=3):
    for _ in range(tries):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req, timeout=40) as r:
                return r.read()
        except Exception:
            pass
    return None
def to_webp(data, size=64, q=80):
    im = Image.open(io.BytesIO(data)).convert('RGBA')
    if im.size != (size, size):
        im = im.resize((size, size), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, 'WEBP', quality=q, method=4)
    return buf.getvalue()
def fetch(r):
    rid = r['id']
    url = 'https://cdn.jsdelivr.net/gh/starryChina/DontStarve-recipes@main/public/icons/recipes/' + rid + '.png'
    data = get(url)
    if not data or data[:4] != b'\x89PNG':
        return rid, None
    return rid, 'data:image/webp;base64,' + base64.b64encode(to_webp(data)).decode()
with concurrent.futures.ThreadPoolExecutor(6) as ex:
    res = list(ex.map(fetch, recs))
new = {}
fails = []
for rid, uri in res:
    if uri: new[rid] = uri
    else: fails.append(rid)
print('fetched', len(new), 'fails', fails)
out['rec'] = new
json.dump(out, open('cook_icons.json', 'w'))
print('bytes', os.path.getsize('cook_icons.json'))
