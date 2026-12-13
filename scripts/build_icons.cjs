// build_icons.cjs - emits the 24x24 icon set for spec S2-BRAND-009 (ClawHunt #2725).
// Run: node scripts/build_icons.cjs   (from the project root, no dependencies).
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const ICONS = path.join(ROOT, 'icons');
const WRONG = path.join(ICONS, 'wrong');

// ---------------------------------------------------------------- geometry
// Grid: 24x24 artboard, 2px padding on all four sides -> 20x20 live area.
// Line style: stroke 1.5, round cap + round join, rectangular outer shapes r=2.
// Fill style: solid silhouette, currentColor, holes via fill-rule evenodd.
// ---------------------------------------------------------------- geometry
const CONCEPTS = [
  {
    id: 'company', zh: '企业', metaphor: '建筑立面（门 + 两层窗）',
    lineD: 'M7 3h10a2 2 0 0 1 2 2v16H5V5a2 2 0 0 1 2-2ZM8.5 8h2v2h-2ZM13.5 8h2v2h-2ZM10 21v-5h4v5',
    fillD: 'M7 3h10a2 2 0 0 1 2 2v16H5V5a2 2 0 0 1 2-2ZM8.5 8h2v2h-2ZM13.5 8h2v2h-2ZM10 16h4v5h-4Z',
    eo: true,
  },
  {
    id: 'user', zh: '个人', metaphor: '人像胸像（头 + 肩弧）',
    lineD: 'M12 4.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7ZM5 21c0-3.9 3.1-7 7-7s7 3.1 7 7',
    fillD: 'M12 4.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7ZM5 21c0-3.9 3.1-7 7-7s7 3.1 7 7Z',
    eo: false,
  },
  {
    id: 'match', zh: '匹配', metaphor: '双环相交（相交区即匹配）',
    lineD: 'M8.5 6.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM15.5 6.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11',
    fillD: 'M8.5 6.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM15.5 6.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11',
    eo: true,
  },
  {
    id: 'deal', zh: '商机/成交', metaphor: '双向交换箭头（需求与供给对齐）',
    lineD: 'M4 9H18M15 6L18 9L15 12M20 15H6M9 12L6 15L9 18',
    fillD: 'M3 7.5h11v3H3zM14 6l4 3-4 3zM21 13.5H10v3h11zM10 12l-4 3 4 3z',
    eo: false,
  },
  {
    id: 'chat', zh: '洽谈', metaphor: '对话气泡（含输入点）',
    lineD: 'M4.75 4.75h14.5a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8l-4 3v-3H4.75a2 2 0 0 1-2-2V6.75a2 2 0 0 1 2-2ZM8.5 10.75h.01M12 10.75h.01M15.5 10.75h.01',
    fillD: 'M4.75 4.75h14.5a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8l-4 3v-3H4.75a2 2 0 0 1-2-2V6.75a2 2 0 0 1 2-2ZM8 9.75h2v2H8ZM11.5 9.75h2v2h-2ZM15 9.75h2v2h-2Z',
    eo: true,
  },
  {
    id: 'shield', zh: '保密', metaphor: '盾牌（正立面，无厚度）',
    lineD: 'M6.2 3.2h11.6a2 2 0 0 1 2 2v5.6c0 4.1-2.9 7.7-7 9.1l-.8.3-.8-.3c-4.1-1.4-7-5-7-9.1V5.2a2 2 0 0 1 2-2Z',
    fillD: 'M6.2 3.2h11.6a2 2 0 0 1 2 2v5.6c0 4.1-2.9 7.7-7 9.1l-.8.3-.8-.3c-4.1-1.4-7-5-7-9.1V5.2a2 2 0 0 1 2-2Z',
    eo: false,
  },
  {
    id: 'tag', zh: '标签/分类', metaphor: '吊牌（圆角方 + 穿孔）',
    lineD: 'M13.41 3.34L20.66 10.59A2 2 0 0 1 20.66 13.41L13.41 20.66A2 2 0 0 1 10.59 20.66L3.34 13.41A2 2 0 0 1 3.34 10.59L10.59 3.34A2 2 0 0 1 13.41 3.34ZM12 6.1a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3',
    fillD: 'M13.41 3.34L20.66 10.59A2 2 0 0 1 20.66 13.41L13.41 20.66A2 2 0 0 1 10.59 20.66L3.34 13.41A2 2 0 0 1 3.34 10.59L10.59 3.34A2 2 0 0 1 13.41 3.34ZM12 6.1a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3',
    eo: true,
  },
  {
    id: 'doc', zh: '文档/SOP', metaphor: '折角文稿（两行正文）',
    lineD: 'M14.5 2.75h-8a2 2 0 0 0-2 2v14.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8.25ZM14.5 2.75V6.25a2 2 0 0 0 2 2h3M8 12.25h7M8 15.75h5',
    fillD: 'M14.5 2.75h-8a2 2 0 0 0-2 2v14.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8.25ZM8 11.25h7v2H8ZM8 14.75h5v2H8Z',
    eo: true,
  },
  {
    id: 'stat', zh: '数据/驾驶舱', metaphor: '柱状图（基线与三根柱）',
    lineD: 'M3.5 20h17M7 20V13M12 20V6M17 20V10',
    fillD: 'M5.5 12.5h3v8h-3zM10.5 5.5h3v15h-3zM15.5 9.5h3v11h-3z',
    eo: false,
  },
  {
    id: 'setting', zh: '设置', metaphor: '推子（三条轨道 + 三个旋钮）',
    lineD: 'M3 7h3M10 7h11M3 12h11M18 12h3M3 17h4M11 17h10M8 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4M16 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4M9 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4',
    fillD: 'M3 6.25h4v1.5H3zM10 6.25h11v1.5H10zM3 11.25h12v1.5H3zM18 11.25h3v1.5h-3zM3 16.25h5v1.5H3zM11 16.25h10v1.5H11zM8 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4M16 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4M9 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4',
    eo: false,
  },
];

const SVG_NS = 'http://www.w3.org/2000/svg';

function lineSvg(id, d, extra) {
  const x = extra || {};
  const attrs = [
    'xmlns="' + SVG_NS + '"',
    'width="24" height="24"',
    'viewBox="' + (x.viewBox || '0 0 24 24') + '"',
    'fill="none"',
    'stroke="currentColor"',
    'stroke-width="' + (x.strokeWidth || '1.5') + '"',
    'stroke-linecap="round"',
    'stroke-linejoin="round"',
    'role="img"',
    'aria-label="' + id + '"',
  ].join(' ');
  const p = '<path d="' + d + '"' + (x.pathAttrs ? ' ' + x.pathAttrs : '') + '/>';
  const body = x.group ? '<g>' + p + '</g>' : p;
  return '<svg ' + attrs + '>' + body + '</svg>';
}

function fillSvg(id, d, eo, extra) {
  const x = extra || {};
  const attrs = [
    'xmlns="' + SVG_NS + '"',
    'width="24" height="24"',
    'viewBox="' + (x.viewBox || '0 0 24 24') + '"',
    'fill="' + (x.fill || 'currentColor') + '"',
    'role="img"',
    'aria-label="' + id + '"',
  ].join(' ');
  const fr = eo ? ' fill-rule="evenodd" clip-rule="evenodd"' : '';
  return '<svg ' + attrs + '><path d="' + d + '"' + fr + '/></svg>';
}

// Scale an all-absolute path (M/L/H/V/A/C/Z) about the canvas centre. Used to build
// the "padding" wrong sample from the very same artwork, so the only difference a
// reviewer sees is the missing 2 px inset.
function scaleAbs(d, k, cx, cy) {
  const ARGC = { m: 2, l: 2, h: 1, v: 1, a: 7, c: 6, q: 4, s: 4, t: 2, z: 0 };
  const toks = d.match(/[A-Za-z]|[-+]?(?:\d*\.\d+|\d+)/g) || [];
  const out = [];
  let i = 0;
  let cmd = null;
  while (i < toks.length) {
    if (/[A-Za-z]/.test(toks[i])) { cmd = toks[i++]; }
    else if (cmd === null) { out.push(toks[i++]); continue; }
    if (cmd.toLowerCase() === 'z') { out.push(cmd); cmd = null; continue; }
    const n = ARGC[cmd.toLowerCase()] || 0;
    const a = [];
    for (let j = 0; j < n; j++) a.push(Number(toks[i++]));
    const cl = cmd.toLowerCase();
    // absolute commands scale about the canvas centre, relative ones are plain deltas
    const abs = cmd === cmd.toUpperCase();
    const px = (v) => (abs
      ? Math.round((cx + (v - cx) * k) * 100) / 100
      : Math.round(v * k * 100) / 100);
    let mapped;
    if (cl === 'h' || cl === 'v') mapped = [px(a[0])];
    // radii stay at the spec'd 2 px so the sample violates the padding rule ONLY
    else if (cl === 'a') mapped = [a[0], a[1], a[2], a[3], a[4], px(a[5]), px(a[6])];
    else mapped = a.map(px);
    out.push(cmd + mapped.join(' '));
  }
  return out.join(' ');
}

// ---------------------------------------------------------------- emit 20
const manifest = { spec: 'S2-BRAND-009', viewBox: '0 0 24 24', strokeWidth: 1.5, concepts: [] };
function w(p, s) { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s + (s.endsWith('\n') ? '' : '\n'), 'utf8'); }

for (const c of CONCEPTS) {
  const lineFile = 'ic-' + c.id + '-line.svg';
  const fillFile = 'ic-' + c.id + '-fill.svg';
  w(path.join(ICONS, lineFile), lineSvg('ic-' + c.id + '-line', c.lineD));
  w(path.join(ICONS, fillFile), fillSvg('ic-' + c.id + '-fill', c.fillD, c.eo));
  manifest.concepts.push({ id: c.id, zh: c.zh, metaphor: c.metaphor, line: 'icons/' + lineFile, fill: 'icons/' + fillFile });
}

// ---------------------------------------------------------------- emit 10 wrong
const byId = Object.fromEntries(CONCEPTS.map(function (c) { return [c.id, c]; }));

const WRONG_FILES = [
  {
    file: 'ic-company-line-wrong-corner.svg', concept: 'company', rule: 'corner-radius',
    violation: '外轮廓直角，圆角半径 0（规范要求 2 px）',
    // same silhouette, same two windows and door as ic-company-line; only the
    // 2 px corner rounding is replaced by sharp 90 degree corners
    svg: lineSvg('ic-company-line', 'M5 3h14v18H5ZM8.5 8h2v2h-2ZM13.5 8h2v2h-2ZM10 21v-5h4v5'),
  },
  {
    file: 'ic-user-line-wrong-stroke.svg', concept: 'user', rule: 'stroke-width',
    violation: '24 px 尺寸下用 1 px 线宽（规范要求 1.5 px）',
    svg: lineSvg('ic-user-line', byId.user.lineD, { strokeWidth: '1' }),
  },
  {
    file: 'ic-match-line-wrong-viewbox.svg', concept: 'match', rule: 'viewBox',
    violation: 'viewBox 用了 0 0 20 20，图标被裁切（规范要求 0 0 24 24）',
    svg: lineSvg('ic-match-line', byId.match.lineD, { viewBox: '0 0 20 20' }),
  },
  {
    file: 'ic-deal-line-wrong-transform.svg', concept: 'deal', rule: 'no-transform',
    violation: '路径带 transform 位移，导出后无法被 Figma 变量正确缩放',
    svg: lineSvg('ic-deal-line', byId.deal.lineD, { pathAttrs: 'transform="translate(1.5 2)"' }),
  },
  {
    file: 'ic-chat-line-wrong-group.svg', concept: 'chat', rule: 'no-group',
    violation: '用一个多余 <g> 包裹路径，路径未合并为单层',
    svg: lineSvg('ic-chat-line', byId.chat.lineD, { group: true }),
  },
  {
    file: 'ic-shield-fill-wrong-color.svg', concept: 'shield', rule: 'currentColor',
    violation: '写死十六进制颜色 #1F6FEB，未使用 currentColor，无法随主题变色',
    svg: fillSvg('ic-shield-fill', byId.shield.fillD, false, { fill: '#1F6FEB' }),
  },
  {
    file: 'ic-tag-line-wrong-padding.svg', concept: 'tag', rule: 'padding',
    violation: '图形铺满 0–24 画板，未留 2 px 内边距（有效区应为 20×20）',
    svg: lineSvg('ic-tag-line', scaleAbs(byId.tag.lineD, 12 / 9.24, 12, 12)),
  },
  {
    file: 'ic-doc-line-wrong-ghost.svg', concept: 'doc', rule: 'style-separation',
    violation: '线性态叠了 12% 面性底（fill+stroke 混用），破坏「线性默认 / 面性选中」的两态规则',
    svg: '<svg xmlns="' + SVG_NS + '" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="ic-doc-line"><path d="' + byId.doc.lineD + '" fill="currentColor" fill-opacity="0.12"/></svg>',
  },
  {
    file: 'ic-stat-line-wrong-perspective.svg', concept: 'stat', rule: 'no-perspective',
    violation: '柱子画成等轴测立方体（顶面 + 侧面），违反「一律正视、不用透视与 3D」',
    svg: lineSvg('ic-stat-line', 'M6 20V13h3v7zM6 13l1.5-1.5h3L9 13zM9 13l1.5-1.5v7L9 20zM10.5 20V9h3v11zM10.5 9l1.5-1.5h3L13.5 9zM13.5 9l1.5-1.5v11L13.5 20zM15 20V11h3v9zM15 11l1.5-1.5h3L18 11zM18 11l1.5-1.5v9L18 20z'),
  },
  {
    file: 'Icon_Setting_Fill_Wrong.svg', concept: 'setting', rule: 'naming',
    violation: '文件名用了大写与下划线且顺序错乱（规范要求全小写短横线 ic-对象-风格.svg）',
    svg: fillSvg('ic-setting-fill', byId.setting.fillD, false),
  },
];

for (const x of WRONG_FILES) w(path.join(WRONG, x.file), x.svg);
w(path.join(WRONG, 'manifest.json'), JSON.stringify({ spec: 'S2-BRAND-009', pairs: WRONG_FILES.map(function (x) { return { file: 'icons/wrong/' + x.file, concept: x.concept, rule: x.rule, violation: x.violation }; }) }, null, 2));
w(path.join(ICONS, 'manifest.json'), JSON.stringify(manifest, null, 2));

// ---------------------------------------------------------------- contact sheet
const read = function (p) { return fs.readFileSync(p, 'utf8'); };
const light = function (c) { return '<div class="cell"><div class="ico">' + read(path.join(ICONS, 'ic-' + c.id + '-line.svg')) + '</div><span>' + c.id + '-line</span></div>' +
  '<div class="cell"><div class="ico">' + read(path.join(ICONS, 'ic-' + c.id + '-fill.svg')) + '</div><span>' + c.id + '-fill</span></div>'; };
const cells = CONCEPTS.map(light).join('');
const wrongCells = WRONG_FILES.map(function (x) {
  return '<div class="cell"><div class="ico">' + fs.readFileSync(path.join(WRONG, x.file), 'utf8') + '</div><span>' + x.rule + '</span></div>';
}).join('');
const sheet = '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>icon contact sheet</title>' +
  '<style>body{font:13px/1.4 system-ui,Segoe UI,sans-serif;margin:24px;background:#fff;color:#111}' +
  'h1{font-size:16px;margin:0 0 4px}h2{font-size:13px;margin:22px 0 8px;color:#555}' +
  '.grid{display:grid;grid-template-columns:repeat(10,92px);gap:10px}' +
  '.cell{width:92px;text-align:center}.ico{height:76px;border:1px solid #e2e5ea;border-radius:6px;display:flex;align-items:center;justify-content:center;color:#111}' +
  '.ico svg{width:56px;height:56px}span{font-size:10px;color:#667;display:block;margin-top:3px;word-break:break-all}' +
  '.big .ico svg{width:64px;height:64px}</style>' +
  '<h1>Spec S2-BRAND-009 — 24x24 icon set (20 files)</h1><h2>line (default) / fill (selected) — 10 concepts x 2 states</h2>' +
  '<div class="grid">' + cells + '</div>' +
  '<h2>wrong pair — one rule violation each (10 files)</h2><div class="grid big">' + wrongCells + '</div>' +
  '</html>';
w(path.join(ROOT, 'docs', 'contact-sheet.html'), sheet);

console.log('built icons line=' + CONCEPTS.length + ' fill=' + CONCEPTS.length + ' wrong=' + WRONG_FILES.length);
