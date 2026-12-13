#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""ClawHunt #2725 - icon SVG self-check.

Verifies AC4 by text search and by geometry/naming rules, then proves every
wrong/ sample really breaks exactly the rule it is paired with.

Usage:  python scripts/check_svg.py [--bounds]
Exit 0 only when every assertion holds; last line is the machine-readable
summary "SVG OK (icons=10 viewBox=10 currentColor=10 no_transform=10 wrong_pairs=10)".
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ICONS = ROOT / "icons"
WRONG = ICONS / "wrong"
NAME_RE = re.compile(r"^ic-[a-z0-9]+(?:-[a-z0-9]+)*-(?:line|fill)\.svg$")
CONCEPTS = ["company", "user", "match", "deal", "chat",
            "shield", "tag", "doc", "stat", "setting"]

failures = []


def check(cond, msg):
    if not cond:
        failures.append(msg)
    return bool(cond)


# ---------- minimal SVG path parser (absolute+relative, arcs sampled) ----------
TOKEN_RE = re.compile(r"[MmLlHhVvAaCcQqSsTtZz]|[-+]?(?:\d*\.\d+|\d+)(?:[eE][-+]?\d+)?")
ARGC = {"m": 2, "l": 2, "h": 1, "v": 1, "a": 7, "c": 6, "q": 4, "s": 4, "t": 2, "z": 0}


def arc_points(x1, y1, rx, ry, phi_deg, fa, fs, x2, y2, n=16):
    """Sample an SVG elliptical arc (endpoint parameterisation)."""
    if rx == 0 or ry == 0 or (x1 == x2 and y1 == y2):
        return [(x2, y2)]
    phi = phi_deg * 3.141592653589793 / 180.0
    cp, sp = __import__("math").cos(phi), __import__("math").sin(phi)
    dx, dy = (x1 - x2) / 2.0, (y1 - y2) / 2.0
    x1p = cp * dx + sp * dy
    y1p = -sp * dx + cp * dy
    rx, ry = abs(rx), abs(ry)
    lam = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry)
    if lam > 1:
        s = __import__("math").sqrt(lam)
        rx, ry = rx * s, ry * s
    num = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p
    den = rx * rx * y1p * y1p + ry * ry * x1p * x1p
    co = __import__("math").sqrt(max(num / den, 0.0))
    if fa == fs:
        co = -co
    cxp, cyp = co * rx * y1p / ry, -co * ry * x1p / rx
    cx = cp * cxp - sp * cyp + (x1 + x2) / 2.0
    cy = sp * cxp + cp * cyp + (y1 + y2) / 2.0
    def ang(ux, uy, vx, vy):
        d = (ux * vx + uy * vy) / (__import__("math").hypot(ux, uy) * __import__("math").hypot(vx, vy))
        a = __import__("math").acos(max(-1.0, min(1.0, d)))
        return -a if ux * vy - uy * vx < 0 else a
    th1 = ang(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry)
    dth = ang((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry)
    if fs == 0 and dth > 0:
        dth -= 2 * 3.141592653589793
    elif fs == 1 and dth < 0:
        dth += 2 * 3.141592653589793
    pts = []
    for i in range(1, n + 1):
        t = th1 + dth * i / n
        pts.append((cx + rx * cp * __import__("math").cos(t) - ry * sp * __import__("math").sin(t),
                    cy + rx * sp * __import__("math").cos(t) + ry * cp * __import__("math").sin(t)))
    return pts


def path_points(d):
    toks = TOKEN_RE.findall(d)
    pts = []
    i = 0
    cmd = None
    cx = cy = sx = sy = 0.0
    while i < len(toks):
        t = toks[i]
        if t.isalpha():
            cmd = t
            i += 1
            if cmd in "zZ":
                cx, cy = sx, sy
                continue
        if cmd is None:
            break
        need = ARGC[cmd.lower()]
        args = []
        for _ in range(need):
            args.append(float(toks[i]))
            i += 1
        rel = cmd.islower()
        c = cmd.lower()
        if c == "m":
            x, y = args
            cx, cy = (cx + x, cy + y) if rel else (x, y)
            sx, sy = cx, cy
            pts.append((cx, cy))
            cmd = "l" if rel else "L"
        elif c == "l":
            x, y = args
            cx, cy = (cx + x, cy + y) if rel else (x, y)
            pts.append((cx, cy))
        elif c == "h":
            cx = cx + args[0] if rel else args[0]
            pts.append((cx, cy))
        elif c == "v":
            cy = cy + args[0] if rel else args[0]
            pts.append((cx, cy))
        elif c == "a":
            rx, ry, phi, fa, fs, x, y = args
            ex, ey = (cx + x, cy + y) if rel else (x, y)
            pts.extend(arc_points(cx, cy, rx, ry, phi, int(fa), int(fs), ex, ey))
            cx, cy = ex, ey
        elif c == "c":
            x1, y1, x2, y2, x, y = args
            if rel:
                x1, y1, x2, y2, x, y = cx + x1, cy + y1, cx + x2, cy + y2, cx + x, cy + y
            for k in range(1, 17):
                u = k / 16.0
                b = [(1 - u) ** 3, 3 * u * (1 - u) ** 2, 3 * u * u * (1 - u), u ** 3]
                pts.append((b[0] * cx + b[1] * x1 + b[2] * x2 + b[3] * x,
                            b[0] * cy + b[1] * y1 + b[2] * y2 + b[3] * y))
            cx, cy = x, y
        elif c == "q":
            x1, y1, x, y = args
            if rel:
                x1, y1, x, y = cx + x1, cy + y1, cx + x, cy + y
            for k in range(1, 17):
                u = k / 16.0
                pts.append(((1 - u) ** 2 * cx + 2 * u * (1 - u) * x1 + u * u * x,
                            (1 - u) ** 2 * cy + 2 * u * (1 - u) * y1 + u * u * y))
            cx, cy = x, y
        elif c in ("s", "t"):
            if rel:
                cx, cy = cx + args[-2], cy + args[-1]
            else:
                cx, cy = args[-2], args[-1]
            pts.append((cx, cy))
    return pts


def bounds(d):
    pts = path_points(d)
    xs = [p[0] for p in pts]
    ys = [p[1] for p in pts]
    return min(xs), min(ys), max(xs), max(ys)


def nums_precision(d):
    out = []
    for m in re.finditer(r"[-+]?(?:\d*\.\d+|\d+)", d):
        s = m.group(0)
        if "." in s:
            out.append(len(s.split(".")[1]))
    return max(out) if out else 0


def read(p):
    return p.read_text(encoding="utf-8")


def d_attr(svg):
    return re.search(r"<path[^>]*\sd=\"([^\"]+)\"", svg).group(1)


# ---------- 1. the 20 correct icons ----------
correct = sorted(p for p in ICONS.glob("*.svg"))
check(len(correct) == 20, "expected 20 correct SVGs, found %d" % len(correct))
seen = set()
stats = {"viewBox": 0, "currentColor": 0, "no_transform": 0}
for p in correct:
    svg = read(p)
    tag = p.name
    check(NAME_RE.match(tag) is not None, "name not ic-<object>-<style>.svg: " + tag)
    check('viewBox="0 0 24 24"' in svg, "viewBox must be 0 0 24 24: " + tag)
    check("currentColor" in svg, "currentColor missing: " + tag)
    check("transform" not in svg, "transform found: " + tag)
    check("<g" not in svg, "<g> group found: " + tag)
    check(svg.count("<path") == 1, "must be a single merged <path>: " + tag)
    check("<style" not in svg and "class=" not in svg, "no <style>/class allowed: " + tag)
    check("fill-opacity" not in svg and "opacity=" not in svg, "no opacity tricks: " + tag)
    for bad in ("<image", "<text", "<filter", "<mask", "<use", "<defs", "<clipPath"):
        check(bad not in svg, bad + " not allowed: " + tag)
    check("xmlns=\"http://www.w3.org/2000/svg\"" in svg, "xmlns missing: " + tag)
    check('role="img"' in svg and "aria-label=" in svg, "role/aria-label missing: " + tag)
    d = d_attr(svg)
    style = "fill" if tag.endswith("-fill.svg") else "line"
    if style == "line":
        check('stroke="currentColor"' in svg, "line icon must stroke currentColor: " + tag)
        check('stroke-width="1.5"' in svg, "line icon must use stroke-width 1.5: " + tag)
        check('stroke-linecap="round"' in svg and 'stroke-linejoin="round"' in svg,
              "round cap/join required: " + tag)
        check('fill="none"' in svg, "line icon must be fill=none: " + tag)
    else:
        check('fill="currentColor"' in svg, "fill icon must fill currentColor: " + tag)
        check("stroke" not in svg, "fill icon must not stroke: " + tag)
    x0, y0, x1, y1 = bounds(d)
    check(x0 >= 1.99 and y0 >= 1.99 and x1 <= 22.01 and y1 <= 22.01,
          "geometry leaves the 20x20 safe area (%.2f,%.2f)-(%.2f,%.2f): %s"
          % (x0, y0, x1, y1, tag))
    check(nums_precision(d) <= 2, "path coordinates must keep <=2 decimals: " + tag)
    if "--bounds" in sys.argv:
        print("bounds %-26s %6.2f %6.2f %6.2f %6.2f" % (tag, x0, y0, x1, y1))
    seen.add(tag)
    stats["viewBox"] += 1
    stats["currentColor"] += 1
    stats["no_transform"] += 1

for c in CONCEPTS:
    for style in ("line", "fill"):
        check("ic-%s-%s.svg" % (c, style) in seen, "missing ic-%s-%s.svg" % (c, style))

# every file must be unique per concept/style pair -> 10 concepts x 2 states
check(len(seen) == 20, "expected 20 unique icons, found %d" % len(seen))

# ---------- 2. the 10 wrong samples: each must break its own rule ----------
def has_arc(d):
    return re.search(r"[Aa]", d) is not None


def all_nums(svg):
    d = d_attr(svg)
    return [float(x) for x in re.findall(r"[-+]?(?:\d*\.\d+|\d+)", d)]


WRONG_CASES = [
    ("ic-company-line-wrong-corner.svg", "corner-radius",
     lambda s: not has_arc(d_attr(s)), "outer corners are square (no arc command)"),
    ("ic-user-line-wrong-stroke.svg", "stroke-width",
     lambda s: 'stroke-width="1"' in s, 'stroke-width is 1, not 1.5'),
    ("ic-match-line-wrong-viewbox.svg", "viewBox",
     lambda s: 'viewBox="0 0 24 24"' not in s, 'viewBox is not 0 0 24 24'),
    ("ic-deal-line-wrong-transform.svg", "no-transform",
     lambda s: 'transform' in s, 'path carries a transform'),
    ("ic-chat-line-wrong-group.svg", "no-group",
     lambda s: "<g" in s, "path is wrapped in a <g>"),
    ("ic-shield-fill-wrong-color.svg", "currentColor",
     lambda s: "currentColor" not in s, "hard-coded hex colour instead of currentColor"),
    ("ic-tag-line-wrong-padding.svg", "padding",
     lambda s: bounds(d_attr(s))[0] <= 1.5 and bounds(d_attr(s))[2] >= 22.5,
     "artwork runs 0..24 and eats the 2 px padding"),
    ("ic-doc-line-wrong-ghost.svg", "style-separation",
     lambda s: s.count("currentColor") >= 2 and "fill-opacity" in s,
     "one shape mixes fill + stroke (ghost fill)"),
    ("ic-stat-line-wrong-perspective.svg", "no-perspective",
     lambda s: d_attr(s).count("z") + d_attr(s).count("Z") >= 6,
     "isometric 3D bars instead of a flat front view"),
    ("Icon_Setting_Fill_Wrong.svg", "naming",
     lambda s: NAME_RE.match("Icon_Setting_Fill_Wrong.svg") is None,
     "PascalCase + underscore name, style before object"),
]

wrong_files = sorted(p.name for p in WRONG.glob("*.svg"))
check(len(wrong_files) == 10, "expected 10 wrong SVGs, found %d" % len(wrong_files))
wrong_ok = 0
for fname, rule, predicate, detail in WRONG_CASES:
    p = WRONG / fname
    if not check(p.exists(), "missing wrong sample: " + fname):
        continue
    svg = read(p)
    if check(predicate(svg), "%s does not actually violate %s" % (fname, rule)):
        wrong_ok += 1
        print("wrong ok  %-16s %-38s %s" % (rule, fname, detail))

print("icons: %d correct SVG files (%d concepts x line/fill), %d wrong samples"
      % (len(correct), len(CONCEPTS), len(wrong_files)))
print("geometry: every correct icon keeps its path inside the 20x20 safe area "
      "(x/y in 2..22); with the 1.5 px stroke the ink stays inside 24x24")

if failures:
    print("")
    for f in failures:
        print("FAIL " + f)
    print("SVG FAILED (%d problems)" % len(failures))
    sys.exit(1)

def concept_pass(pred):
    """A concept counts once both its line and fill file pass the predicate."""
    return sum(1 for c in CONCEPTS
               if all(pred(read(ICONS / ("ic-%s-%s.svg" % (c, st))))
                      for st in ("line", "fill")))


vb = concept_pass(lambda s: 'viewBox="0 0 24 24"' in s)
cc = concept_pass(lambda s: "currentColor" in s)
nt = concept_pass(lambda s: "transform" not in s)
print("per concept (line + fill both clean): viewBox=%d currentColor=%d no_transform=%d"
      % (vb, cc, nt))
print("SVG OK (icons=%d viewBox=%d currentColor=%d no_transform=%d wrong_pairs=%d)"
      % (len(CONCEPTS), vb, cc, nt, wrong_ok))
