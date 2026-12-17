import json, sys, re
sys.stdout.reconfigure(encoding='utf-8')
recs = json.load(open('recipes_lua.json', encoding='utf-8'))
ref = {r['id']: r for r in json.load(open('ref_recipes.json', encoding='utf-8'))}

def fix_terms(s):
    if not s: return s
    s = s.replace('总菜度', '总蔬菜度').replace('菜度', '蔬菜度')
    s = s.replace('总果度', '总水果度').replace('果度', '水果度')
    s = s.replace('甜度', '甜味剂度')
    s = s.replace('乳度', '乳制品度')
    s = s.replace('不可食用物总数 ≤', '不可食用度 ≤').replace('不可食用物 ≤', '不可食用度 ≤')
    s = s.replace('肉、怪、鱼', '肉、怪物、鱼').replace('肉、怪', '肉、怪物')
    return s

req_override = {
    'fishtacos': '鱼度 > 0 + 玉米 / 爆米花鱼 / 玉米鳕鱼 ≥ 1',
    'unagi': '（苔藓 或 海带叶）≥ 1 + 鳗鱼（活鳗鱼 / 熟鳗鱼 / 活鳗）≥ 1',
    'lobsterbisque': '龙虾 ≥ 1 + 冰度 > 0',
    'lobsterdinner': '龙虾 ≥ 1 + 黄油 ≥ 1 + 肉度 ≥ 1 + 鱼度 ≥ 1',
    'powcake': '树枝 ≥ 1 + 蜂蜜 ≥ 1 + 玉米 / 爆米花鱼 / 玉米鳕鱼 ≥ 1',
    'trailmix': '桦栗果（生 / 烤）≥ 1 + 种子度 ≥ 1 + 浆果类 ≥ 1 + 水果度 ≥ 1.0',
    'shroombait': '生月亮蘑菇 ≥ 2 + 生怪物肉 ≥ 1',
    'turkeydinner': '生鸟腿 ≥ 2 + 肉度 > 1 +（蔬菜度 ≥ 0.5 或 水果度 > 0）',
    'beefalotreat': '不可食用度 ≥ 1 + 种子度 ≥ 1 + 必忘我 ≥ 1',
    'beefalofeed': '不可食用度 > 0',
    'guacamole': '活鼹鼠 ≥ 1 +（仙人掌肉 或 成熟石果）≥ 1',
    'barnaclesushi': '藤壶 ≥ 1 + 海带叶 ≥ 1（生或熟）+ 蛋度 ≥ 1.0',
    'moqueca': '洋葱 ≥ 1 + 番茄 ≥ 1 + 鱼度 > 0',
    'bonesoup': '骨头碎片 恰好 2 个 + 洋葱 ≥ 1',
    'bunnystew': '0 < 肉度 < 1.0 + 冰度 ≥ 2.0',
    'waffles': '黄油 ≥ 1 + 浆果类 ≥ 1 + 蛋度 ≥ 1.0',
    'nightmarepie': '噩梦燃料 恰好 2 个 + 土豆 ≥ 1 + 洋葱 ≥ 1',
}
res_override = {
    'lobsterdinner': '不能放冰',
    'beefalofeed': '不能放肉、怪物、鱼、蛋、油脂、乳制品或魔法物品',
    'beefalotreat': '不能放肉、怪物、鱼、蛋、油脂、乳制品或魔法物品',
    'bonesoup': '不可食用度 < 3（最多 2 个骨头碎片，第 4 格不能再放树枝等）',
    'sweettea': '不能放肉、怪物、鱼、蔬菜、蛋、油脂、乳制品或不可食用物',
    'guacamole': '不能放任何水果；仙人掌肉 / 石果须为生的',
    'beefalofeed#': '',
}
eff_override = {
    'batnosehat': '头部装备：佩戴后 4 分钟内缓慢回复约 187.5 饥饿（期间共降约 5 理智）；玩家不可食用',
    'dustmeringue': '喂食洞穴尘蛾，引导尘蛾修补铥矿建筑；玩家不可食用',
    'beefalofeed': '仅皮弗娄牛可食用（约 +100 饱食 / +15 生命），驯牛专用',
    'beefalotreat': '仅皮弗娄牛可食用（约回复 300 点牛生命）',
    'jellybean': '永不腐烂；每锅产出 3 颗。瞬间 +2 生命，并在 2 分钟内持续恢复共约 120 生命',
    'sweettea': '升温（+40° 持续 5 秒）；瞬间 +15 理智，并在 1 分钟内持续恢复共约 30 理智',
    'powcake': '保质期约 18750 天，专门用于猪人 / 火鸡 / 兔人引诱陷阱',
}

out = {}
for r in recs:
    rid = r['id']
    rf = ref.get(rid, {})
    req = req_override.get(rid, fix_terms(rf.get('requirementsText')))
    res = res_override.get(rid, fix_terms(rf.get('restrictionsText'))) or ''
    eff = eff_override.get(rid, fix_terms(rf.get('specialEffect'))) or ''
    note = fix_terms(rf.get('statsNote')) or ''
    # auto effects from temperature when ref lacks one
    if not eff and r.get('temperature'):
        eff = ('升温' if r['temperature'] > 0 else '降温') + f"（{'+' if r['temperature']>0 else ''}{r['temperature']}° 持续 {r['tempDuration']} 秒）"
    out[rid] = {'req': req, 'res': res, 'eff': eff, 'note': note}
print('missing req', [k for k, v in out.items() if not v['req']])
json.dump(out, open('cook_text.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for r in recs:
    v = out[r['id']]
    print(r['id'], '|', v['req'], '|', v['res'], '|', v['eff'])
