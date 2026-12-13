#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""ClawHunt #2725 - spec page self-check (AC1 / AC2 / AC3).

Counts the machine-readable markers baked into spec/icon-spec.html by
scripts/build_spec.cjs and asserts the minimums the client asked for:
  * export checklist   >= 8  items   (li.check)
  * naming rule table  >= 5  examples (tr.naming)
  * concept -> metaphor table >= 10 rows (tr.metaphor)
  * 10 line/fill/wrong comparison cards (article.card)
It also proves the PDF export exists and that the page still carries the
four key shapes, the grid template and the export contract text.

Usage:  python scripts/check_spec.py
Exit 0 only when every assertion holds; the last line is
"SPEC OK (checklist=15 naming=13 metaphors=10)".
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HTML = ROOT / "spec" / "icon-spec.html"
PDF = ROOT / "spec" / "icon-spec.pdf"

failures = []


def check(cond, msg):
    if not cond:
        failures.append(msg)
    return bool(cond)


check(HTML.exists(), "spec/icon-spec.html is missing - run node scripts/build_spec.cjs")
if not HTML.exists():
    print("SPEC FAILED (no html)")
    sys.exit(1)

html = HTML.read_text(encoding="utf-8")

checklist = re.findall(r'<li class="check" data-id="(C\d+)">', html)
naming = re.findall(r'<tr class="naming">', html)
metaphors = re.findall(r'<tr class="metaphor">', html)
cards = re.findall(r'<div class="icon-card" id="card-([a-z]+)">', html)

check(len(checklist) >= 8, "export checklist must list at least 8 items, found %d" % len(checklist))
check(len(naming) >= 5, "naming rule table must show at least 5 examples, found %d" % len(naming))
check(len(metaphors) >= 10, "concept -> metaphor table must have at least 10 rows, found %d" % len(metaphors))
check(len(cards) == 10, "expected 10 comparison cards, found %d" % len(cards))

check(checklist == ["C%02d" % (i + 1) for i in range(len(checklist))],
      "checklist ids are not a continuous C01..Cnn run: " + ",".join(checklist))

# AC1 pieces
for needle, label in [
    ("网格模板", "grid template figure"),
    ("20 × 20 px", "20x20 safe area label"),
    ("24 px 画板基准线宽 1.5 px", "1.5 px base stroke rule"),
    ("端点与拐角一律圆头圆角", "round cap + join rule"),
    ("stroke-linecap", "linecap attribute shown"),
    ("线宽规则", "stroke width table"),
    ("1.25", "16 px stroke compensation value"),
    ("外圆角 r = 2 px", "2 px outer corner radius"),
    ('id="shape-circle"', "circle template"),
    ('id="shape-square"', "square template"),
    ('id="shape-h-rect"', "landscape rectangle template"),
    ('id="shape-v-rect"', "portrait rectangle template"),
]:
    check(needle in html, "missing %s (%s)" % (label, needle))

CONCEPTS = ["company", "user", "match", "deal", "chat",
            "shield", "tag", "doc", "stat", "setting"]
for c in CONCEPTS:
    check(("card-" + c) in html, "no comparison card for concept " + c)
    check(("ic-%s-line.svg" % c) in html, "card %s never names its line svg" % c)
    check(("ic-%s-fill.svg" % c) in html, "card %s never names its fill svg" % c)

check(html.count("icons/wrong/") >= 10, "expected >=10 links to icons/wrong/*.svg")

for needle in ["currentColor", "0 0 24 24", "无 transform", "路径合并",
               "ic-company-line", "ic-company-fill"]:
    check(needle in html, "export/naming contract text missing: " + needle)

check(PDF.exists(), "spec/icon-spec.pdf is missing - run node scripts/build_pdf.cjs")
pdf_bytes = PDF.stat().st_size if PDF.exists() else 0
check(pdf_bytes > 100000, "pdf looks empty (%d bytes)" % pdf_bytes)
pages = None
try:
    import fitz  # PyMuPDF, optional: only used to report the page count
    doc = fitz.open(str(PDF))
    pages = doc.page_count
    text = "".join(doc[i].get_text() for i in range(pages))
    for needle in ["导出检查清单", "命名规则", "概念 → 图形隐喻", "C01"]:
        check(needle in text, "pdf text missing: " + needle)
    doc.close()
except ImportError:
    pages = None

print("checklist items : %d  (%s .. %s)" % (len(checklist), checklist[0], checklist[-1]))
print("naming examples : %d" % len(naming))
print("metaphor rows   : %d" % len(metaphors))
print("comparison cards: %d  (%s)" % (len(cards), ", ".join(cards)))
print("spec html       : %d bytes" % len(html.encode("utf-8")))
print("spec pdf        : %d bytes, %s pages"
      % (pdf_bytes, pages if pages is not None else "n/a (PyMuPDF not installed)"))

if failures:
    print("")
    for f in failures:
        print("FAIL " + f)
    print("SPEC FAILED (%d problems)" % len(failures))
    sys.exit(1)

print("SPEC OK (checklist=%d naming=%d metaphors=%d)" % (len(checklist), len(naming), len(metaphors)))
