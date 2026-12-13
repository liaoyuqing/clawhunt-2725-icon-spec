// Icon Spec Builder (2725)
// 在 Figma 桌面版里一键建出「Icon Spec」页面：网格模板、4 种关键形状、线宽与圆角标注、
// 10 个概念 x line/fill 的图标组件集、15 项导出检查清单。
// 纯 Figma Plugin API，零依赖、不联网（manifest 未申请 networkAccess）。

var BRAND = { hex: "#111318" };
var COLOR_TEXT = "#111318";
var COLOR_MUTED = "#8A93A3";
var COLOR_LINE = "#C7CCD4";
var COLOR_BG = "#FFFFFF";

var ICONS = [
  { id: 'company', eo: true,
    line: 'M7 3h10a2 2 0 0 1 2 2v16H5V5a2 2 0 0 1 2-2ZM8.5 8h2v2h-2ZM13.5 8h2v2h-2ZM10 21v-5h4v5',
    fill: 'M7 3h10a2 2 0 0 1 2 2v16H5V5a2 2 0 0 1 2-2ZM8.5 8h2v2h-2ZM13.5 8h2v2h-2ZM10 16h4v5h-4Z' },
  { id: 'user', eo: false,
    line: 'M12 4.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7ZM5 21c0-3.9 3.1-7 7-7s7 3.1 7 7',
    fill: 'M12 4.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7ZM5 21c0-3.9 3.1-7 7-7s7 3.1 7 7Z' },
  { id: 'match', eo: true,
    line: 'M8.5 6.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM15.5 6.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11',
    fill: 'M8.5 6.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM15.5 6.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11' },
  { id: 'deal', eo: false,
    line: 'M4 9H18M15 6L18 9L15 12M20 15H6M9 12L6 15L9 18',
    fill: 'M3 7.5h11v3H3zM14 6l4 3-4 3zM21 13.5H10v3h11zM10 12l-4 3 4 3z' },
  { id: 'chat', eo: true,
    line: 'M4.75 4.75h14.5a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8l-4 3v-3H4.75a2 2 0 0 1-2-2V6.75a2 2 0 0 1 2-2ZM8.5 10.75h.01M12 10.75h.01M15.5 10.75h.01',
    fill: 'M4.75 4.75h14.5a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8l-4 3v-3H4.75a2 2 0 0 1-2-2V6.75a2 2 0 0 1 2-2ZM8 9.75h2v2H8ZM11.5 9.75h2v2h-2ZM15 9.75h2v2h-2Z' },
  { id: 'shield', eo: false,
    line: 'M6.2 3.2h11.6a2 2 0 0 1 2 2v5.6c0 4.1-2.9 7.7-7 9.1l-.8.3-.8-.3c-4.1-1.4-7-5-7-9.1V5.2a2 2 0 0 1 2-2Z',
    fill: 'M6.2 3.2h11.6a2 2 0 0 1 2 2v5.6c0 4.1-2.9 7.7-7 9.1l-.8.3-.8-.3c-4.1-1.4-7-5-7-9.1V5.2a2 2 0 0 1 2-2Z' },
  { id: 'tag', eo: true,
    line: 'M13.41 3.34L20.66 10.59A2 2 0 0 1 20.66 13.41L13.41 20.66A2 2 0 0 1 10.59 20.66L3.34 13.41A2 2 0 0 1 3.34 10.59L10.59 3.34A2 2 0 0 1 13.41 3.34ZM12 6.1a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3',
    fill: 'M13.41 3.34L20.66 10.59A2 2 0 0 1 20.66 13.41L13.41 20.66A2 2 0 0 1 10.59 20.66L3.34 13.41A2 2 0 0 1 3.34 10.59L10.59 3.34A2 2 0 0 1 13.41 3.34ZM12 6.1a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3' },
  { id: 'doc', eo: true,
    line: 'M14.5 2.75h-8a2 2 0 0 0-2 2v14.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8.25ZM14.5 2.75V6.25a2 2 0 0 0 2 2h3M8 12.25h7M8 15.75h5',
    fill: 'M14.5 2.75h-8a2 2 0 0 0-2 2v14.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8.25ZM8 11.25h7v2H8ZM8 14.75h5v2H8Z' },
  { id: 'stat', eo: false,
    line: 'M3.5 20h17M7 20V13M12 20V6M17 20V10',
    fill: 'M5.5 12.5h3v8h-3zM10.5 5.5h3v15h-3zM15.5 9.5h3v11h-3z' },
  { id: 'setting', eo: false,
    line: 'M3 7h3M10 7h11M3 12h11M18 12h3M3 17h4M11 17h10M8 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4M16 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4M9 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4',
    fill: 'M3 6.25h4v1.5H3zM10 6.25h11v1.5H10zM3 11.25h12v1.5H3zM18 11.25h3v1.5h-3zM3 16.25h5v1.5H3zM11 16.25h10v1.5H11zM8 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4M16 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4M9 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4' }
];

var CHECKLIST = [
  ['C01', 'viewBox 必须为 0 0 24 24', '文本检索'],
  ['C02', '颜色只用 currentColor；不得出现 #rrggbb、rgb()、命名色', '文本检索 + 正则'],
  ['C03', '不得出现 transform 属性（translate/scale/rotate/matrix/skew）', '文本检索'],
  ['C04', '不得出现 g 分组；路径合并为单个 path', '计数 path 元素 = 1'],
  ['C05', '线性态 fill=none；面性态 fill=currentColor；两态不得混用', '文本检索'],
  ['C06', 'stroke-width=1.5，stroke-linecap 与 stroke-linejoin 均为 round', '文本检索'],
  ['C07', '矩形外轮廓圆角 r = 2 px，不得直角外框（r = 0）', '目视 + 路径弧命令检查'],
  ['C08', '图元包围盒落在 2..22 内，四周留白 ≥ 2 px', '脚本解析坐标求 bbox'],
  ['C09', '坐标保留 ≤ 2 位小数，不使用科学计数法', '正则'],
  ['C10', '不带 style=""、不带内联 style 元素或 class', '文本检索'],
  ['C11', '不含 image / text / filter / mask / use', '文本检索'],
  ['C12', '无第三方商标近似（全部自绘，附商标检索与目视比对记录）', '人工'],
  ['C13', '文件名匹配 ^ic-[a-z0-9]+(-[a-z0-9]+)*-(line|fill)\.svg$', '正则'],
  ['C14', '单文件 ≤ 2 KB，可直接粘贴进 Figma 成为矢量层', '文件大小 + 目视'],
  ['C15', '根节点含 xmlns，并带 role="img" 与 aria-label', '文本检索']
];

function rgb(hex) {
  var h = hex.replace("#", "");
  return {
    r: parseInt(h.substring(0, 2), 16) / 255,
    g: parseInt(h.substring(2, 4), 16) / 255,
    b: parseInt(h.substring(4, 6), 16) / 255,
  };
}

function paint(hex) {
  return [{ type: "SOLID", color: rgb(hex) }];
}

function svgLine(d) {
  return "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" " +
    "stroke=\"#111318\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"" + d + "\"/></svg>";
}

function svgFill(d, eo) {
  return "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" " +
    "fill=\"#111318\"><path fill-rule=\"" + (eo ? "evenodd" : "nonzero") + "\" d=\"" + d + "\"/></svg>";
}

var FONT = { family: "Inter", style: "Regular" };

async function ensureFont() {
  var candidates = [
    { family: "Inter", style: "Regular" },
    { family: "Inter", style: "Medium" },
    { family: "Roboto", style: "Regular" },
    { family: "Arial", style: "Regular" },
  ];
  for (var i = 0; i < candidates.length; i++) {
    try {
      await figma.loadFontAsync(candidates[i]);
      FONT = candidates[i];
      return FONT;
    } catch (e) {
      // 试下一个字体
    }
  }
  throw new Error("没有可加载的字体（试了 Inter / Roboto / Arial）");
}

function makeFrame(page, name, x, y, w, h) {
  var f = figma.createFrame();
  f.name = name;
  f.x = x;
  f.y = y;
  f.resize(w, h);
  f.fills = paint(COLOR_BG);
  f.strokes = paint(COLOR_LINE);
  f.strokeWeight = 1;
  page.appendChild(f);
  return f;
}

function makeText(parent, str, x, y, size, hex) {
  var t = figma.createText();
  t.fontName = FONT;
  t.characters = str;
  t.fontSize = size;
  t.fills = paint(hex);
  t.x = x;
  t.y = y;
  parent.appendChild(t);
  return t;
}

function makeRect(parent, name, x, y, w, h, opts) {
  var o = opts || {};
  var r = figma.createRectangle();
  r.name = name;
  r.x = x;
  r.y = y;
  r.resize(w, h);
  r.fills = o.fill ? paint(o.fill) : [];
  if (o.stroke) {
    r.strokes = paint(o.stroke);
    r.strokeWeight = o.strokeWeight || 1;
  } else {
    r.strokes = [];
  }
  if (o.radius) r.cornerRadius = o.radius;
  parent.appendChild(r);
  return r;
}

function buildGrid(page) {
  var f = makeFrame(page, "01 / Grid", 0, 0, 320, 260);
  makeText(f, "01 / 网格模板 · 24 × 24 px 画板", 16, 16, 13, COLOR_TEXT);
  var ox = 32;
  var oy = 56;
  makeRect(f, "board 24x24", ox, oy, 24, 24, { stroke: COLOR_LINE, strokeWeight: 1 });
  makeRect(f, "safe 20x20 (2 px inset)", ox + 2, oy + 2, 20, 20, { stroke: COLOR_MUTED, strokeWeight: 1 });
  makeRect(f, "guide v 2", ox + 2, oy, 1, 24, { fill: COLOR_LINE });
  makeRect(f, "guide v 22", ox + 22, oy, 1, 24, { fill: COLOR_LINE });
  makeRect(f, "guide h 2", ox, oy + 2, 24, 1, { fill: COLOR_LINE });
  makeRect(f, "guide h 22", ox, oy + 22, 24, 1, { fill: COLOR_LINE });
  makeText(f, "24 px 画板 · 四周 2 px 内边距 · 20 × 20 有效区", 16, oy + 44, 11, COLOR_MUTED);
  makeText(f, "关键形状对齐到 0.5 px 栅格；有效区 = 画板 - 2 × 内边距", 16, oy + 66, 11, COLOR_MUTED);
  return f;
}

function buildShapes(page) {
  var f = makeFrame(page, "02 / Shapes", 360, 0, 420, 260);
  makeText(f, "02 / 4 种关键形状（全部落在 20 × 20 有效区内，1:1 实尺寸）", 16, 16, 13, COLOR_TEXT);
  var oy = 64;
  var circle = figma.createEllipse();
  circle.name = "shape ø20 circle";
  circle.x = 32; circle.y = oy; circle.resize(20, 20);
  circle.fills = []; circle.strokes = paint(COLOR_TEXT); circle.strokeWeight = 1.5;
  f.appendChild(circle);
  makeText(f, "ø20 圆 · 314.16 px²", 20, oy + 32, 10, COLOR_MUTED);
  makeRect(f, "shape 18x18 square", 100, oy + 1, 18, 18, { stroke: COLOR_TEXT, strokeWeight: 1.5, radius: 2 });
  makeText(f, "18 × 18 方 · r2 · 324.00 px²", 86, oy + 32, 10, COLOR_MUTED);
  makeRect(f, "shape 20x16 h-rect", 172, oy + 2, 20, 16, { stroke: COLOR_TEXT, strokeWeight: 1.5, radius: 2 });
  makeText(f, "20 × 16 横矩 · 320.00 px²", 158, oy + 32, 10, COLOR_MUTED);
  makeRect(f, "shape 16x20 v-rect", 248, oy, 16, 20, { stroke: COLOR_TEXT, strokeWeight: 1.5, radius: 2 });
  makeText(f, "16 × 20 纵矩 · 320.00 px²", 232, oy + 32, 10, COLOR_MUTED);
  makeText(f, "四种形状面积极差 9.84 px²（3.1%），视觉重量接近，可互换使用", 16, oy + 64, 11, COLOR_MUTED);
  return f;
}

function buildStroke(page) {
  var f = makeFrame(page, "03 / Stroke & Radius", 360, 300, 420, 260);
  makeText(f, "03 / 线宽与圆角", 16, 16, 13, COLOR_TEXT);
  var r = makeRect(f, "outline r=2 · 1.5 px", 40, 60, 24, 24, { stroke: COLOR_TEXT, strokeWeight: 1.5, radius: 2 });
  r.strokeCap = "ROUND";
  r.strokeJoin = "ROUND";
  var capSvg = svgLine("M4 18L12 10M12 10h8");
  var caps = figma.createNodeFromSvg(capSvg);
  caps.name = "round cap + round join";
  caps.x = 96;
  caps.y = 60;
  f.appendChild(caps);
  makeText(f, "圆头端点 / 圆角拐角（stroke-linecap = round，stroke-linejoin = round）", 40, 100, 11, COLOR_MUTED);
  makeText(f, "24 px 画板基准线宽 1.5 px；外轮廓圆角 r = 2 px，内角 1.25 px", 40, 122, 11, COLOR_MUTED);
  makeText(f, "20 px 尺寸：线宽保持 1.5 px", 40, 144, 11, COLOR_MUTED);
  makeText(f, "16 px 尺寸：线宽 1.5 px；单图元超过 8 个时降为 1.25 px", 40, 166, 11, COLOR_MUTED);
  makeText(f, "32 / 48 px 尺寸：线宽 = 1.5 × 尺寸 ÷ 24（即 2 px / 3 px）", 40, 188, 11, COLOR_MUTED);
  return f;
}

function buildIcons(page) {
  var f = makeFrame(page, "04 / Icons", 0, 300, 800, 520);
  makeText(f, "04 / 10 个概念组件集（变体属性 Style = line | fill）", 16, 16, 13, COLOR_TEXT);
  var cols = 5;
  var cellW = 150;
  var cellH = 210;
  var x0 = 24;
  var y0 = 56;
  var names = [];
  for (var i = 0; i < ICONS.length; i++) {
    var ic = ICONS[i];
    var cx = x0 + (i % cols) * cellW;
    var cy = y0 + Math.floor(i / cols) * cellH;
    var lineNode = figma.createNodeFromSvg(svgLine(ic.line));
    lineNode.name = "ic-" + ic.id + " / line";
    var lineComp = figma.createComponentFromNode(lineNode);
    lineComp.name = "Style=line";
    lineComp.x = cx;
    lineComp.y = cy;
    f.appendChild(lineComp);
    var fillNode = figma.createNodeFromSvg(svgFill(ic.fill, ic.eo));
    fillNode.name = "ic-" + ic.id + " / fill";
    var fillComp = figma.createComponentFromNode(fillNode);
    fillComp.name = "Style=fill";
    fillComp.x = cx;
    fillComp.y = cy + 52;
    f.appendChild(fillComp);
    var set = null;
    try {
      set = figma.combineAsVariants([lineComp, fillComp], f);
    } catch (e) {
      set = null;
    }
    if (set) {
      set.name = "ic-" + ic.id;
      set.x = cx;
      set.y = cy;
    } else {
      lineComp.name = "ic-" + ic.id + " / line";
      fillComp.name = "ic-" + ic.id + " / fill";
      makeText(f, "（该文件不支持组件变体，已退化为两个独立组件）", cx, cy + 100, 9, COLOR_MUTED);
    }
    makeText(f, "ic-" + ic.id, cx, cy + 104, 10, COLOR_MUTED);
    names.push("ic-" + ic.id);
  }
  return names;
}

function buildChecklist(page) {
  var f = makeFrame(page, "05 / Checklist", 0, 840, 800, 420);
  makeText(f, "05 / 导出检查清单（15 项，任意一项不通过即打回）", 16, 16, 13, COLOR_TEXT);
  var lines = [];
  for (var i = 0; i < CHECKLIST.length; i++) {
    lines.push(CHECKLIST[i][0] + "  " + CHECKLIST[i][1] + "  · " + CHECKLIST[i][2]);
  }
  var body = makeText(f, lines.join("\n"), 16, 48, 11, COLOR_TEXT);
  body.lineHeight = { unit: "PIXELS", value: 18 };
  return lines.length;
}

async function main() {
  try {
    await ensureFont();
    var page = null;
    var pages = figma.root.children;
    for (var i = 0; i < pages.length; i++) {
      if (pages[i].name === "Icon Spec") { page = pages[i]; break; }
    }
    if (!page) {
      page = figma.createPage();
      page.name = "Icon Spec";
    }
    figma.currentPage = page;
    buildGrid(page);
    buildShapes(page);
    buildStroke(page);
    var names = buildIcons(page);
    var n = buildChecklist(page);
    figma.notify("Icon Spec 已生成：网格模板 + 4 形状 + 线宽圆角标注 + " + names.length + " 个图标组件集 + " + n + " 项清单");
    figma.closePlugin();
  } catch (err) {
    figma.notify("Icon Spec 生成失败：" + (err && err.message ? err.message : String(err)), { error: true });
    figma.closePlugin();
  }
}

main();
