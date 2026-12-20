#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
核对 src/data/commands.json 与 Don't Starve Wiki 控制台命令页面。

用法（在仓库根目录）：
    python -I tools/data-pipeline/verify_commands.py
    python -I tools/data-pipeline/verify_commands.py --offline-dir <保存了 wiki html 的目录>

数据来源：
    https://dontstarve.wiki.gg/wiki/Console/Don%27t_Starve_Together_Commands
    https://dontstarve.wiki.gg/wiki/Console/Commands

依赖：Python 3.10+、beautifulsoup4（读取 HTML）。只读网络，不修改任何文件。
检查内容：
  1. 两个版本的控制台页面都能解析出命令条目（联机版 102 条、单机版 80 条）。
  2. 每个 wiki 条目标题都能在 commands.json 的对应版本中找到（`en` 字段）。
  3. commands.json 中每个条目的 `en` 都来自 wiki 对应版本（防止手写错标题）。
  4. 联机版 / 单机版分类数与条目数打印出来，方便和上次结果比较。
已知的重复条目不要求单独出现：wiki 的 Network/Server Commands 里重复列出了
"Drop a player's inventory items"、"Move another player"、"Despawn a player's
character ..."，数据中已合并到「其他玩家命令」里的同名条目。
"""
import argparse
import json
import os
import re
import sys
import unicodedata
import urllib.request

from bs4 import BeautifulSoup

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DATA = os.path.join(ROOT, 'src', 'data', 'commands.json')

PAGES = {
    'dst': ('https://dontstarve.wiki.gg/wiki/Console/Don%27t_Starve_Together_Commands',
            'wiki_console_dst.html'),
    'sp': ('https://dontstarve.wiki.gg/wiki/Console/Commands',
           'wiki_console_sp.html'),
}
UA = ('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
      '(KHTML, like Gecko) Chrome/131.0 Safari/537.36')
# wiki 中重复列在其他分类的同名条目（xlxs 已去重，只保留一条）
DUPLICATE_ENTRIES = {
    'dst': {
        'Drop a player\'s inventory items',
        'Move another player',
        'Despawn a player\'s character (returns to selection screen for repicking)',
    },
    'sp': set(),
}


def clean(t):
    t = unicodedata.normalize('NFC', str(t or ''))
    t = t.replace('​', '').replace('﻿', '').replace('\xa0', ' ').replace('‑', '-')
    return re.sub(r'\s+', ' ', t).strip()


def load_html(ed, offline_dir):
    url, filename = PAGES[ed]
    if offline_dir:
        path = os.path.join(offline_dir, filename)
        if not os.path.exists(path):
            raise SystemExit(f'离线目录缺少 {path}')
        return open(path, encoding='utf-8', errors='replace').read()
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=40) as resp:
        return resp.read().decode('utf-8', errors='replace')


def parse_entries(html):
    soup = BeautifulSoup(html, 'html.parser')
    content = soup.select_one('#mw-content-text')
    root = content.select_one('.mw-parser-output') or content
    out = []
    cat = None
    cur = None
    started = False
    for el in root.find_all(recursive=False):
        if el.name == 'h2':
            t = clean(el.get_text(' ', strip=True))
            if 'Trivia' in t:
                break
            if 'Simple commands' in t:
                started = True
                cat = 'Simple commands'
            elif started:
                cat = t
            continue
        if not started:
            continue
        if el.name == 'ul':
            lis = el.find_all('li', recursive=False)
            if len(lis) == 1 and len(clean(lis[0].get_text(' ', strip=True))) < 90:
                cur = {'cat': cat, 'title': clean(lis[0].get_text(' ', strip=True)), 'codes': []}
                out.append(cur)
        elif el.name == 'pre':
            if cur is not None:
                cur['codes'].append(clean(el.get_text()))
        elif el.name == 'div' and 'mw-highlight' in (el.get('class') or []):
            if cur is not None:
                cur['codes'].append(clean(el.get_text()))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--offline-dir', help='存放 wiki_console_dst.html / wiki_console_sp.html 的目录（不联网）')
    args = ap.parse_args()
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')

    data = json.load(open(DATA, encoding='utf-8'))
    editions = data.get('editions', {})
    ok = True
    for ed, label in [('dst', '联机版'), ('sp', '单机版')]:
        entries = parse_entries(load_html(ed, args.offline_dir))
        titles = [e['title'] for e in entries]
        items = editions.get(ed, {}).get('items', [])
        data_titles = {it.get('en') for it in items}
        missing = sorted({t for t in titles if t not in data_titles and t not in DUPLICATE_ENTRIES[ed]})
        extra = sorted(t for t in data_titles if t not in set(titles))
        cats = editions.get(ed, {}).get('cats', [])
        print(f'[{label}] wiki 条目 {len(entries)}（去重后 {len(set(titles))}） · 数据 {len(items)} 条 · 分类 {len(cats)} 个')
        for c in cats:
            n = sum(1 for it in items if it.get('cat') == c['k'])
            print(f'    {c["k"]:8} {c["label"]}  {n}')
        if missing:
            ok = False
            print('  ✗ wiki 中有、数据中缺少对应 en 的条目：')
            for t in missing:
                print('     -', t)
        if extra:
            ok = False
            print('  ✗ 数据中的 en 不在 wiki 条目里：')
            for t in extra:
                print('     -', t)
        if not missing and not extra:
            print('  ✓ wiki 标题覆盖一致')
    if not ok:
        print('\n核对未通过。若 wiki 页面新增/改写了条目，请同步更新 src/data/commands.json。')
        sys.exit(1)
    print('\n核对通过：commands.json 的英文条目标题与 wiki 页面一致。')
    print('提示：本次只核对条目标题覆盖；文案/参数改动请人工对照 wiki 页面。')


if __name__ == '__main__':
    main()
