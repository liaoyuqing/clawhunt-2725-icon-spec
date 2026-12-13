'use strict';
// build_spec.cjs - fills spec/_template.html with generated figures + icon data -> spec/icon-spec.html
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const read = function (p) { return fs.readFileSync(path.join(ROOT, p), 'utf8').trim(); };
const esc = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };

const mf = JSON.parse(read('icons/manifest.json'));
const wrong = JSON.parse(read('icons/wrong/manifest.json'));
const wrongByConcept = {};
wrong.pairs.forEach(function (p) { wrongByConcept[p.concept] = p; });

// ------------------------------------------------------------------ figures
function gridFigure() {
  var s = [];
  var x0 = 46, y0 = 34, u = 10; // 10 px per grid unit
  s.push('<svg viewBox="0 0 330 330" width="330" height="330" role="img" aria-label="24x24 网格模板">');
  s.push('<rect x="' + x0 + '" y="' + y0 + '" width="' + (24 * u) + '" height="' + (24 * u) + '" fill="#fff" stroke="#111318" stroke-width="1.5"/>');
  for (var i = 1; i < 6; i++) {
    var px = x0 + i * 4 * u, py = y0 + i * 4 * u;
    s.push('<line x1="' + px + '" y1="' + y0 + '" x2="' + px + '" y2="' + (y0 + 24 * u) + '" stroke="#e8ebf1" stroke-width="1"/>');
    s.push('<line x1="' + x0 + '" y1="' + py + '" x2="' + (x0 + 24 * u) + '" y2="' + py + '" stroke="#e8ebf1" stroke-width="1"/>');
  }
  s.push('<rect x="' + (x0 + 2 * u) + '" y="' + (y0 + 2 * u) + '" width="' + (20 * u) + '" height="' + (20 * u) + '" fill="none" stroke="#1f6feb" stroke-width="1.5" stroke-dasharray="7 5"/>');
  var cx = x0 + 12 * u, cy = y0 + 12 * u;
  s.push('<line x1="' + cx + '" y1="' + y0 + '" x2="' + cx + '" y2="' + (y0 + 24 * u) + '" stroke="#1f6feb" stroke-width="1" stroke-dasharray="3 5"/>');
  s.push('<line x1="' + x0 + '" y1="' + cy + '" x2="' + (x0 + 24 * u) + '" y2="' + cy + '" stroke="#1f6feb" stroke-width="1" stroke-dasharray="3 5"/>');
  // corner radius callout, sits inside the artboard above the live area
  s.push('<path d="M' + (x0 + 2 * u) + ' ' + (y0 + 2 * u + 2 * u) + ' A' + (2 * u) + ' ' + (2 * u) + ' 0 0 1 ' + (x0 + 2 * u + 2 * u) + ' ' + (y0 + 2 * u) + '" fill="none" stroke="#c0392b" stroke-width="2"/>');
  s.push('<text x="' + (x0 + 2 * u + 2.6 * u) + '" y="' + (y0 + 1.3 * u) + '" font-size="11" fill="#c0392b" font-family="ui-monospace,Consolas,monospace">r = 2 px</text>');
  // live-area dimension, inside the artboard
  s.push('<text x="' + cx + '" y="' + (cy - 0.9 * u) + '" font-size="10.5" fill="#1f6feb" text-anchor="middle" font-family="ui-monospace,Consolas,monospace">20 x 20 有效区</text>');
  // artboard dimension labels, outside
  s.push('<line x1="' + x0 + '" y1="' + (y0 - 8) + '" x2="' + (x0 + 24 * u) + '" y2="' + (y0 - 8) + '" stroke="#c3c9d4" stroke-width="1"/>');
  s.push('<text x="' + (x0 + 12 * u) + '" y="' + (y0 - 13) + '" font-size="11" fill="#5b6472" text-anchor="middle" font-family="ui-monospace,Consolas,monospace">24 px</text>');
  s.push('<line x1="' + (x0 - 8) + '" y1="' + y0 + '" x2="' + (x0 - 8) + '" y2="' + (y0 + 24 * u) + '" stroke="#c3c9d4" stroke-width="1"/>');
  s.push('<text x="' + (x0 - 13) + '" y="' + (y0 + 12 * u) + '" font-size="11" fill="#5b6472" text-anchor="middle" transform="rotate(-90 ' + (x0 - 13) + ' ' + (y0 + 12 * u) + ')" font-family="ui-monospace,Consolas,monospace">24 px</text>');
  // legend
  var ly = y0 + 24 * u + 26;
  s.push('<rect x="' + x0 + '" y="' + (ly - 8) + '" width="14" height="10" fill="none" stroke="#1f6feb" stroke-width="1.5" stroke-dasharray="4 3"/>');
  s.push('<text x="' + (x0 + 20) + '" y="' + ly + '" font-size="10.5" fill="#5b6472" font-family="ui-monospace,Consolas,monospace">2 px 内边距 / 20x20 有效区</text>');
  s.push('<rect x="' + (x0 + 186) + '" y="' + (ly - 8) + '" width="14" height="10" fill="none" stroke="#e8ebf1" stroke-width="1"/>');
  s.push('<text x="' + (x0 + 206) + '" y="' + ly + '" font-size="10.5" fill="#5b6472" font-family="ui-monospace,Consolas,monospace">4 px 参考线</text>');
  s.push('</svg>');
  return '<figure>' + s.join('') + '<figcaption>网格模板：24 px 画板 · 2 px 内边距 · 20×20 有效区 · r = 2 px 外轮廓圆角</figcaption></figure>';
}

function shapeFigure(id, label, area, inner, cap) {
  var svg = '<svg viewBox="0 0 24 24" width="112" height="112">' +
    '<rect x="0.6" y="0.6" width="22.8" height="22.8" fill="none" stroke="#dfe3ea" stroke-width="0.6" stroke-dasharray="1.6 1.6"/>' +
    inner + '</svg>';
  return '<figure id="' + id + '">' + svg + '<figcaption><b>' + label + '</b><br>' + area + ' px2<br><span style="color:#98a1ae">' + cap + '</span></figcaption></figure>';
}

function shapeFigures() {
  var st = ' fill="none" stroke="#1f6feb" stroke-width="1.5"';
  return [
    shapeFigure('shape-circle', '圆形 ø20', '314.16', '<circle cx="12" cy="12" r="10"' + st + '/>', '人物 / 状态'),
    shapeFigure('shape-square', '正方形 18', '324.00', '<rect x="3" y="3" width="18" height="18" rx="2"' + st + '/>', '容器 / 图片'),
    shapeFigure('shape-h-rect', '横向矩形 20×16', '320.00', '<rect x="2" y="4" width="20" height="16" rx="2"' + st + '/>', '建筑 / 面板'),
    shapeFigure('shape-v-rect', '纵向矩形 16×20', '320.00', '<rect x="4" y="2" width="16" height="20" rx="2"' + st + '/>', '文档 / 手机'),
  ].join('');
}

function strokeFigure() {
  var box = ' fill="none" stroke="#111318" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';
  var svg = '<svg viewBox="0 0 300 150" width="316" height="158" role="img" aria-label="线宽与圆角标注">' +
    '<text x="0" y="12" font-size="10" fill="#5b6472" font-family="ui-monospace,Consolas,monospace">cap / join = round</text>' +
    '<line x1="8" y1="34" x2="60" y2="34" stroke="#1f6feb" stroke-width="1.5" stroke-linecap="round"/>' +
    '<line x1="8" y1="52" x2="60" y2="52" stroke="#1f6feb" stroke-width="6" stroke-linecap="round" opacity="0.25"/>' +
    '<path d="M8 78 H44 A10 10 0 0 0 54 68 V52" stroke="#1f6feb" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<text x="62" y="38" font-size="10" fill="#5b6472" font-family="ui-monospace,Consolas,monospace">1.5 px</text>' +
    '<text x="62" y="56" font-size="10" fill="#5b6472" font-family="ui-monospace,Consolas,monospace">6 px = 4 x stroke</text>' +
    '<text x="8" y="100" font-size="10" fill="#5b6472" font-family="ui-monospace,Consolas,monospace">r = 2 px outer / 1.25 px inner</text>' +
    '<rect x="168" y="24" width="112" height="112" fill="none" stroke="#dfe3ea" stroke-width="0.8" stroke-dasharray="2 2"/>' +
    '<path d="M176 72 V44 A16 16 0 0 1 192 28 H220"' + box + '/>' +
    '<path d="M176 72 V44 A16 16 0 0 1 192 28" fill="none" stroke="#c0392b" stroke-width="2"/>' +
    '<text x="196" y="22" font-size="10" fill="#c0392b" font-family="ui-monospace,Consolas,monospace">r = 2 (16 px @ x8)</text>' +
    '<line x1="176" y1="120" x2="272" y2="120" stroke="#1f6feb" stroke-width="1.5" stroke-linecap="round"/>' +
    '<text x="176" y="136" font-size="10" fill="#5b6472" font-family="ui-monospace,Consolas,monospace">stroke centered on path</text>' +
    '</svg>';
  return '<figure>' + svg + '<figcaption>线宽 1.5 px · 圆头圆角 · 外圆角 r = 2 px</figcaption></figure>';
}

function styleFigure() {
  function shot(file, cap) { return '<div class="shot">' + read(file) + '<div class="cap">' + cap + '</div></div>'; }
  return '<div class="grid2" style="flex:1 1 560px;gap:12px">' +
    '<div><div class="trio" style="grid-template-columns:1fr 1fr">' + shot('icons/ic-doc-line.svg', 'ic-doc-line（默认态）') + shot('icons/ic-doc-fill.svg', 'ic-doc-fill（选中态）') + '</div></div>' +
    '<div><div class="trio" style="grid-template-columns:1fr 1fr">' + shot('icons/ic-chat-line.svg', 'ic-chat-line（默认态）') + shot('icons/ic-chat-fill.svg', 'ic-chat-fill（选中态）') + '</div></div>' +
    '</div>';
}

function iconCards() {
  return mf.concepts.map(function (c, i) {
    var w = wrongByConcept[c.id];
    var num = String(i + 1).padStart(2, '0');
    return '<div class="icon-card" id="card-' + c.id + '">' +
      '<div class="hd"><b>' + num + ' ' + c.zh + '</b><span class="mono">ic-' + c.id + '</span><span>隐喻：' + c.metaphor + '</span></div>' +
      '<div class="trio">' +
        '<div class="shot">' + read(c.line) + '<div class="cap"><b class="ok">正确</b> ' + path.basename(c.line) + '</div></div>' +
        '<div class="shot">' + read(c.fill) + '<div class="cap"><b class="ok">正确</b> ' + path.basename(c.fill) + '</div></div>' +
        '<div class="shot">' + read(w.file) + '<div class="cap"><b class="bad">错误</b> ' + path.basename(w.file) + '</div></div>' +
      '</div>' +
      '<div class="violation"><b>' + w.rule + '</b> — ' + w.violation + '<br><span class="mono" style="font-size:11.5px">' + w.file + '</span></div>' +
    '</div>';
  }).join('');
}

// ------------------------------------------------------------------ tables
var METAPHORS = [
  ['企业 company', '建筑立面', '圆角矩形 (20×16) + 两扇窗 + 门洞留白', '地球、办公楼群、含字母的楼体'],
  ['个人 user', '人像胸像', '头部圆 ø7 + 肩部半圆弧，胸像不露全躯干', '西装半身像、真实头像照片'],
  ['匹配 match', '双环相交', '两个 ø11 圆相交，重叠区即「匹配」', '拼图块、靶心、心形'],
  ['商机/成交 deal', '双向交换箭头', '两条反向箭头，上下各一条，长度 14 px', '握手、钞票、¥ 符号、礼盒'],
  ['洽谈 chat', '对话气泡', '圆角气泡 + 三角尾巴 + 3 个输入点', '两个气泡、电话听筒、@ 符号'],
  ['保密 shield', '盾牌', '盾形正视轮廓，无厚度、无内部锁孔', '盾 + 锁组合、钥匙、指纹'],
  ['标签/分类 tag', '吊牌', '圆角方 + 穿孔，45° 斜置但不加 transform', '价格牌、丝带奖章、书签'],
  ['文档/SOP doc', '折角文稿', '纵向矩形 16×20 + 右上折角 + 两行正文', '书本、文件夹堆叠、多页叠放'],
  ['数据/驾驶舱 stat', '柱状图', '水平基线 + 三根不等高竖柱', '饼图、仪表盘指针、3D 柱、折线'],
  ['设置 setting', '推子', '三条轨道 + 三个旋钮，位置错开表示可调', '齿轮（与系统「设置」混淆）、扳手'],
];

var NAMING = [
  ['ic-company-line.svg', true, '标准两段式：对象 + 风格'],
  ['ic-company-fill.svg', true, '同一对象的面性态，对象词保持一致'],
  ['ic-user-line.svg', true, '单音节对象，最短合法名'],
  ['ic-doc-line.svg', true, '缩写对象全库统一，不再出现 document'],
  ['ic-stat-fill.svg', true, '面性态可单独交付'],
  ['ic-setting-line.svg', true, '长词不拆、不加序号'],
  ['ic-company-light.svg', false, '风格枚举只有 line / fill，light 不是合法值'],
  ['ic-Company-Line.svg', false, '出现大写，违反全小写'],
  ['company_line.svg', false, '缺 ic- 前缀，且用了下划线'],
  ['ic-company-line-v2.svg', false, '版本号不进入文件名，版本走 Git / Figma 历史'],
  ['ic-company-line@24.svg', false, '尺寸不进入文件名，尺寸走导出预设'],
  ['ic-match-selected.svg', false, '状态词不属于风格枚举，选中态用 fill'],
  ['icon-company-line.svg', false, '前缀必须是 ic-，不是 icon-'],
];

var CHECKLIST = [
  ['C01', 'viewBox 必须为 <code>0 0 24 24</code>', '文本检索 viewBox="0 0 24 24"'],
  ['C02', '颜色只用 <code>currentColor</code>；不得出现 #rrggbb、rgb()、命名色', '文本检索 + 正则'],
  ['C03', '不得出现 <code>transform</code> 属性（translate/scale/rotate/matrix/skew）', '文本检索'],
  ['C04', '不得出现 <code>&lt;g&gt;</code> 分组；路径合并为单个 <code>&lt;path&gt;</code>', '计数 path 元素 = 1'],
  ['C05', '线性态 <code>fill="none"</code>；面性态 <code>fill="currentColor"</code>；两态不得混用', '文本检索'],
  ['C06', '<code>stroke-width="1.5"</code>，<code>stroke-linecap</code> 与 <code>stroke-linejoin</code> 均为 <code>round</code>', '文本检索'],
  ['C07', '矩形外轮廓圆角 r = 2 px，不得直角外框（r = 0）', '目视 + 路径弧命令检查'],
  ['C08', '图元包围盒落在 2..22 内，四周留白 ≥ 2 px', '脚本解析坐标求 bbox'],
  ['C09', '坐标保留 ≤ 2 位小数，不使用科学计数法', '正则'],
  ['C10', '不带 <code>style=""</code>、不带内联 <code>&lt;style&gt;</code> 或 class', '文本检索'],
  ['C11', '不含 <code>&lt;image&gt;</code> / <code>&lt;text&gt;</code> / <code>&lt;filter&gt;</code> / <code>&lt;mask&gt;</code> / <code>&lt;use&gt;</code>', '文本检索'],
  ['C12', '无第三方商标近似（全部自绘，附商标检索与目视比对记录）', '人工'],
  ['C13', '文件名匹配 <code>^ic-[a-z0-9]+(-[a-z0-9]+)*-(line|fill)\.svg$</code>', '正则'],
  ['C14', '单文件 ≤ 2 KB，可直接粘贴进 Figma 成为矢量层', '文件大小 + 目视'],
  ['C15', '根节点含 <code>xmlns</code>，并带 <code>role="img"</code> 与 <code>aria-label</code>', '文本检索'],
];

var METAPHOR_ROWS = METAPHORS.map(function (r) { return '<tr class="metaphor"><td class="n">' + r[0] + '</td><td><b>' + r[1] + '</b></td><td>' + r[2] + '</td><td>' + r[3] + '</td></tr>'; }).join('');
var NAMING_ROWS = NAMING.map(function (r) { return '<tr class="naming"><td class="mono">' + r[0] + '</td><td class="' + (r[1] ? 'ok' : 'bad') + '">' + (r[1] ? '合规' : '不合规') + '</td><td>' + r[2] + '</td></tr>'; }).join('');
var CHECKLIST_ITEMS = CHECKLIST.map(function (r) { return '<li class="check" data-id="' + r[0] + '"><span class="id">' + r[0] + '</span>' + r[1] + ' <span class="how">· ' + r[2] + '</span></li>'; }).join('');

// ------------------------------------------------------------------ code blocks
var sampleLine = read('icons/ic-company-line.svg');
var sampleFill = read('icons/ic-company-fill.svg');
var usage = [
  '<!-- 1) 直接内联：颜色由父级 color 决定，默认 line，选中换 fill -->',
  '<button class="nav-item" style="color:#3b4350">',
  '  <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">',
  '    <path d="M7 3h10a2 2 0 0 1 2 2v16H5V5a2 2 0 0 1 2-2ZM8.5 8h2v2h-2ZM13.5 8h2v2h-2ZM10 21v-5h4v5"',
  '          fill="none" stroke="currentColor" stroke-width="1.5"',
  '          stroke-linecap="round" stroke-linejoin="round"/>',
  '  </svg>',
  '  企业空间',
  '</button>',
  '',
  '/* 2) 选中态：只换文件（line -> fill），不换颜色变量 */',
  '.nav-item.is-active .ico-line { display:none }',
  '.nav-item.is-active .ico-fill { display:block }',
  '.nav-item.is-active { color:#1f6feb }',
].join('\n');

var FILETREE = [
  '2725/',
  '├─ icons/                10 × line + 10 × fill（正确版，共 20 个 SVG）',
  '│  ├─ manifest.json      概念 → 文件 → 隐喻清单',
  '│  └─ wrong/             10 个错误版 + manifest.json（逐条违规说明）',
  '├─ spec/',
  '│  ├─ icon-spec.html     本规范页（自包含，双击即看）',
  '│  ├─ icon-spec.pdf      同样的 A4 版',
  '│  └─ _template.html     生成用模板',
  '├─ figma/README.md       Figma 页面结构 + 10 分钟导入步骤',
  '├─ scripts/',
  '│  ├─ build_icons.cjs    几何参数 → 30 个 SVG（本规范的「可执行版」）',
  '│  ├─ build_spec.cjs     模板 + 图标 → spec/icon-spec.html',
  '│  ├─ build_preview.cjs  大图预览（视觉 QA）',
  '│  ├─ check_svg.py       AC4 与结构断言（20 正确 + 10 错误）',
  '│  └─ check_spec.py      规范页完整性断言',
  '├─ docs/checks/          自检日志与截图（真实运行输出）',
  '├─ README.md             安装、运行、逐条测试与预期输出',
  '└─ REVIEW.md             验收条款逐条对照与实测值',
].join('\n');

var REPRO = [
  '# 1. 重新生成 30 个 SVG（无依赖）', 'node scripts/build_icons.cjs',
  '# 2. 重新生成规范页', 'node scripts/build_spec.cjs',
  '# 3. AC4 与结构自检（Python 仅用标准库）', 'python scripts/check_svg.py',
  '# 4. 规范页完整性自检', 'python scripts/check_spec.py',
  '# 预期：两条 OK 末行 + exit 0',
].join('\n');

var tpl = fs.readFileSync(path.join(ROOT, 'spec', '_template.html'), 'utf8');
var stamp = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
var map = {
  GRID_FIGURE: gridFigure(),
  SHAPE_FIGURES: shapeFigures(),
  STROKE_FIGURE: strokeFigure(),
  STYLE_FIGURE: styleFigure(),
  ICON_CARDS: iconCards(),
  METAPHOR_ROWS: METAPHOR_ROWS,
  NAMING_ROWS: NAMING_ROWS,
  CHECKLIST_ITEMS: CHECKLIST_ITEMS,
  EXPORT_SAMPLE_LINE: esc(sampleLine),
  EXPORT_SAMPLE_FILL: esc(sampleFill),
  USAGE_SAMPLE: esc(usage),
  FILETREE: esc(FILETREE),
  REPRO: esc(REPRO),
  BUILD_STAMP: stamp,
  GRID_UNIT: '4 px',
};
var out = tpl;
Object.keys(map).forEach(function (k) { out = out.split('{{' + k + '}}').join(map[k]); });
var left = out.match(/\{\{[A-Z0-9_]+\}\}/g);
if (left) { console.error('UNFILLED PLACEHOLDERS: ' + left.join(',')); process.exit(1); }
fs.writeFileSync(path.join(ROOT, 'spec', 'icon-spec.html'), out, 'utf8');
console.log('spec written bytes=' + Buffer.byteLength(out) + ' metaphors=' + METAPHORS.length + ' naming=' + NAMING.length + ' checklist=' + CHECKLIST.length + ' cards=' + mf.concepts.length);
