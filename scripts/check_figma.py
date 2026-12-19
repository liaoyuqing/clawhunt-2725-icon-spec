#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""ClawHunt #2725 - Figma page deliverable self-check (AC1).

Verifies:
  * figma/icon-spec-2725.fig is a real Figma archive (zip with canvas.fig + thumbnail.png)
  * docs/checks/figma-real-run.json records a successful build of page '09 图标规范'
  * the recorded page has the grid template / 4 key shapes / stroke-corner frames,
    10 ic-* component sets (Style=line|fill), 10 compare cards and the 3 doc tables + line rules
  * figma-plugin/code.js passes `node --check` and builds the same named structures
  * figma-plugin/manifest.json stays local (editorType figma, no networkAccess)

Usage: python scripts/check_figma.py
Exit 0 only when every assertion holds; last line: FIGMA OK (...)
"""
import json, subprocess, sys, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
failures = []
def check(cond, msg):
    if not cond: failures.append(msg)
    return bool(cond)

fig = ROOT / 'figma' / 'icon-spec-2725.fig'
check(fig.exists(), 'figma/icon-spec-2725.fig is missing')
entries = []
if fig.exists():
    check(fig.stat().st_size > 200000, 'fig file too small (%d bytes)' % fig.stat().st_size)
    try:
        with zipfile.ZipFile(fig) as z:
            entries = z.namelist()
            check(z.testzip() is None, 'fig archive CRC check failed')
    except Exception as e:
        failures.append('fig is not a valid zip: %s' % e)
for name in ['canvas.fig', 'thumbnail.png']:
    check(name in entries, 'fig archive missing ' + name)

report_path = ROOT / 'docs' / 'checks' / 'figma-real-run.json'
check(report_path.exists(), 'docs/checks/figma-real-run.json is missing')
report = {}
if report_path.exists():
    report = json.loads(report_path.read_text(encoding='utf-8'))
res = report.get('result', {})
pages = res.get('pages', [])
frames = res.get('frames', [])
sets = res.get('component_sets', [])
cards = res.get('compare_cards', [])
counts = res.get('counts', {})
check(res.get('page') == '09 图标规范', 'recorded page is not 09 图标规范')
check(len(pages) == 1 and pages[0].get('name') == '09 图标规范', 'recorded page list mismatch')
check(len(frames) >= 18, 'expected >=18 top-level frames, got %d' % len(frames))
frame_names = [f.get('name', '') for f in frames]
for n in ['grid/template-24', 'grid/key-shapes', 'grid/stroke-corner',
          'ic-对象 组件集 · 10 × Style=line|fill', 'compare/01-company',
          'compare/10-setting', 'doc/metaphor · 概念→隐喻',
          'doc/naming · 命名规则表', 'doc/checklist · 导出检查清单',
          'doc/line-rules · 线宽与导出硬约束']:
    check(n in frame_names, 'recorded page missing frame: ' + n)
compare_cards = [n for n in frame_names if n.startswith('compare/')]
check(len(compare_cards) == 10, 'expected 10 compare cards, got %d' % len(compare_cards))
check(len(sets) == 10, 'expected 10 component sets, got %d' % len(sets))
for s in sets:
    check(s.get('name', '').startswith('ic-'), 'component set name not ic-*: %r' % s.get('name'))
    check(s.get('variants') == ['Style=line', 'Style=fill'], 'bad variants for %r' % s.get('name'))
check(len(cards) == 10 and set(cards) == set(compare_cards), 'compare_cards list mismatch')
check(res.get('errors') == [], 'plugin recorded errors: %r' % res.get('errors'))
for k, v in [('frames', len(frames)), ('sets', len(sets)), ('cards', len(cards)), ('icons', 10),
             ('wrong', 10), ('checklist', 15), ('naming', 13), ('metaphors', 10)]:
    check(counts.get(k) == v, 'counts.%s expected %d got %r' % (k, v, counts.get(k)))

code_path = ROOT / 'figma-plugin' / 'code.js'
check(code_path.exists(), 'figma-plugin/code.js is missing')
code = code_path.read_text(encoding='utf-8') if code_path.exists() else ''
for needle in ['09 图标规范', "'Style=line'", "'Style=fill'", 'combineAsVariants',
               'createNodeFromSvg', 'createComponentFromNode', 'compare/',
               'grid/template-24', 'doc/checklist', 'ic-']:
    check(needle in code, 'plugin code missing: ' + needle)
check('fetch(' not in code and 'XMLHttpRequest' not in code and 'localhost' not in code,
      'plugin code must stay offline (no fetch/XHR/localhost)')
if code_path.exists():
    rc = subprocess.run(['node', '--check', str(code_path)]).returncode
    check(rc == 0, 'node --check failed rc=%d' % rc)
manifest = json.loads((ROOT / 'figma-plugin' / 'manifest.json').read_text(encoding='utf-8'))
check(manifest.get('main') == 'code.js' and manifest.get('editorType') == ['figma'], 'manifest mismatch')
check('networkAccess' not in manifest, 'manifest must not request network access')

print('fig archive     : %d bytes, entries=%s' % (fig.stat().st_size if fig.exists() else 0, entries))
print('recorded page   : %s, frames=%d, component sets=%d, compare cards=%d' % (res.get('page'), len(frames), len(sets), len(compare_cards)))
print('plugin code     : %d bytes, manifest=%s' % (len(code.encode('utf-8')), manifest.get('name')))
if failures:
    print('')
    for f in failures:
        print('FAIL ' + f)
    print('FIGMA FAILED (%d problems)' % len(failures))
    sys.exit(1)
print('FIGMA OK (page=09 图标规范 frames=%d sets=%d variants=20 cards=%d checklist=15 naming=13 metaphors=10)' % (len(frames), len(sets), len(compare_cards)))