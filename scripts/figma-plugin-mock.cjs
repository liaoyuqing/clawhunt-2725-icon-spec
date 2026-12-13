#!/usr/bin/env node
// 最小 Figma Plugin API mock：在 node 里真实执行 figma-plugin/code.js，
// 记录所有节点与调用，再对「Icon Spec」页面的结构做断言。
// 用途：在没有 Figma 客户端/插件对端的环境里，证明插件逻辑跑得通（不替代真实 Figma 渲染）。
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const CODE = path.join(ROOT, 'figma-plugin', 'code.js');

let nodeSeq = 0;
function makeNode(type) {
  const node = {
    id: type + ':' + (++nodeSeq),
    type: type,
    name: type.toLowerCase(),
    x: 0,
    y: 0,
    width: 100,
    height: 100,
    children: [],
    parent: null,
    fills: [],
    strokes: [],
    strokeWeight: 1,
    strokeCap: 'NONE',
    strokeJoin: 'MITER',
    cornerRadius: 0,
    characters: '',
    fontSize: 12,
    fontName: null,
    lineHeight: null,
    visible: true,
    appendChild(child) {
      if (child.parent && child.parent.children) {
        const i = child.parent.children.indexOf(child);
        if (i >= 0) child.parent.children.splice(i, 1);
      }
      child.parent = node;
      node.children.push(child);
      return child;
    },
    resize(w, h) {
      node.width = w;
      node.height = h;
    },
    remove() {
      if (node.parent) {
        const i = node.parent.children.indexOf(node);
        if (i >= 0) node.parent.children.splice(i, 1);
        node.parent = null;
      }
    },
  };
  return node;
}

function main() {
  const state = {
    pages: [],
    currentPage: null,
    notifications: [],
    fonts: [],
    svgs: [],
    combineCalls: 0,
    closed: false,
  };

  const figma = {
    root: {
      type: 'DOCUMENT',
      children: state.pages,
      appendChild(p) { state.pages.push(p); p.parent = figma.root; return p; },
    },
    get currentPage() { return state.currentPage; },
    set currentPage(p) { state.currentPage = p; },
    createPage() { const p = makeNode('PAGE'); state.pages.push(p); return p; },
    createFrame() { return makeNode('FRAME'); },
    createRectangle() { return makeNode('RECTANGLE'); },
    createEllipse() { return makeNode('ELLIPSE'); },
    createText() { return makeNode('TEXT'); },
    createNodeFromSvg(svg) {
      state.svgs.push(svg);
      const node = makeNode('FRAME');
      const w = /width="([0-9.]+)"/.exec(svg);
      const h = /height="([0-9.]+)"/.exec(svg);
      const vb = /viewBox="([^"]+)"/.exec(svg);
      node.width = w ? Number(w[1]) : 24;
      node.height = h ? Number(h[1]) : 24;
      node.viewBox = vb ? vb[1] : '';
      node.svg = svg;
      return node;
    },
    createComponentFromNode(node) {
      const comp = makeNode('COMPONENT');
      comp.width = node.width;
      comp.height = node.height;
      comp.svg = node.svg || '';
      comp.viewBox = node.viewBox || '';
      return comp;
    },
    combineAsVariants(components, parent) {
      state.combineCalls++;
      const set = makeNode('COMPONENT_SET');
      components.forEach(c => set.appendChild(c));
      if (parent) parent.appendChild(set);
      return set;
    },
    loadFontAsync(font) {
      state.fonts.push(font);
      return Promise.resolve();
    },
    notify(msg) { state.notifications.push(String(msg)); },
    closePlugin() { state.closed = true; },
    viewport: { scrollAndZoomIntoView() {} },
    on() {},
    off() {},
  };

  const sandbox = { figma: figma, console: console, Promise: Promise, setTimeout: setTimeout, JSON: JSON, Math: Math, String: String, Error: Error, parseInt: parseInt, Number: Number };
  const code = fs.readFileSync(CODE, 'utf8');
  vm.runInNewContext(code, sandbox, { filename: 'figma-plugin/code.js' });

  return { state: state, figma: figma };
}

function flat(node, acc) {
  if (!acc) acc = [];
  acc.push(node);
  (node.children || []).forEach(c => flat(c, acc));
  return acc;
}

function findAll(root, pred) { return flat(root).filter(pred); }
function byType(root, type) { return findAll(root, n => n.type === type); }

function fail(msg) {
  console.error('FAIL ' + msg);
  process.exit(1);
}

(async () => {
  const { state, figma } = main();
  for (let i = 0; i < 200 && !state.closed; i++) {
    await new Promise(r => setTimeout(r, 5));
  }

  const notes = state.notifications.join(' | ');
  if (!state.closed) fail('插件没有调用 closePlugin()，通知：' + notes);
  if (state.notifications.some(n => /失败|error/i.test(n))) fail('插件报告失败：' + notes);

  const pages = state.pages;
  if (pages.length !== 1) fail('页面数应为 1，实际 ' + pages.length);
  const page = pages[0];
  if (page.name !== 'Icon Spec') fail('页面名应为 Icon Spec，实际 ' + page.name);
  if (figma.currentPage !== page) fail('figma.currentPage 未切到 Icon Spec');

  const frames = page.children.filter(n => n.type === 'FRAME');
  const names = frames.map(f => f.name);
  ['01 / Grid', '02 / Shapes', '03 / Stroke & Radius', '04 / Icons', '05 / Checklist'].forEach(need => {
    if (names.indexOf(need) < 0) fail('缺少 frame: ' + need + '（实际 ' + names.join(', ') + '）');
  });
  const frameOf = n => frames.find(f => f.name === n);

  // 01 / Grid：24x24 外框 + 20x20 有效区 + 4 条 1px 辅助线 + 标注文本
  const grid = frameOf('01 / Grid');
  const gRects = grid.children.filter(n => n.type === 'RECTANGLE');
  if (!gRects.some(r => r.width === 24 && r.height === 24)) fail('grid 缺少 24x24 画板矩形');
  if (!gRects.some(r => r.width === 20 && r.height === 20)) fail('grid 缺少 20x20 有效区矩形');
  const guides = gRects.filter(r => r.width === 1 || r.height === 1);
  if (guides.length < 4) fail('grid 辅助线应 >= 4 条 1px，实际 ' + guides.length);
  const gridText = grid.children.filter(n => n.type === 'TEXT').map(n => n.characters).join(' ');
  if (!/24 px/.test(gridText) || !/2 px/.test(gridText) || !/20 × 20/.test(gridText)) {
    fail('grid 标注文本缺关键字：' + gridText);
  }

  // 02 / Shapes：4 个关键形状（1 椭圆 + 3 矩形）
  const shapes = frameOf('02 / Shapes');
  const ellipses = shapes.children.filter(n => n.type === 'ELLIPSE');
  const sRects = shapes.children.filter(n => n.type === 'RECTANGLE');
  if (ellipses.length !== 1) fail('shapes 应有 1 个椭圆，实际 ' + ellipses.length);
  if (!(ellipses[0].width === 20 && ellipses[0].height === 20)) fail('ø20 圆尺寸应为 20x20');
  const sizes = sRects.map(r => r.width + 'x' + r.height);
  ['18x18', '20x16', '16x20'].forEach(s => {
    if (sizes.indexOf(s) < 0) fail('shapes 缺少 ' + s + ' 矩形（实际 ' + sizes.join(', ') + '）');
  });
  if (!sRects.every(r => r.cornerRadius === 2 || r.cornerRadius === 0)) fail('shapes 圆角异常');
  const shapeR = sRects.filter(r => r.cornerRadius === 2).length;
  if (shapeR < 3) fail('三种矩形都应 r=2，实际 r=2 的有 ' + shapeR + ' 个');

  // 03 / Stroke & Radius
  const stroke = frameOf('03 / Stroke & Radius');
  const outline = stroke.children.find(n => n.type === 'RECTANGLE' && n.strokeWeight === 1.5);
  if (!outline) fail('03 缺少 1.5 px 描边的外轮廓矩形');
  if (outline.cornerRadius !== 2) fail('外轮廓圆角应为 2，实际 ' + outline.cornerRadius);
  if (outline.strokeCap !== 'ROUND' || outline.strokeJoin !== 'ROUND') fail('端点/拐角应为 ROUND');
  const strokeText = stroke.children.filter(n => n.type === 'TEXT').map(n => n.characters).join(' ');
  ['1.5 px', '1.25 px', 'r = 2 px', 'round'].forEach(k => {
    if (strokeText.indexOf(k) < 0) fail('03 标注缺少「' + k + '」');
  });

  // 04 / Icons：10 个组件集 x 2 变体（或退化 20 个独立组件）
  const iconsFrame = frameOf('04 / Icons');
  const sets = iconsFrame.children.filter(n => n.type === 'COMPONENT_SET');
  let comps = iconsFrame.children.filter(n => n.type === 'COMPONENT');
  const ids = ['company','user','match','deal','chat','shield','tag','doc','stat','setting'];
  let variants = 0;
  if (sets.length === 10) {
    sets.forEach(s => {
      if (s.children.length !== 2) fail('组件集 ' + s.name + ' 应有 2 个变体，实际 ' + s.children.length);
      variants += s.children.length;
    });
    ids.forEach(id => {
      if (!sets.some(s => s.name === 'ic-' + id)) fail('缺少组件集 ic-' + id);
    });
  } else {
    if (comps.length !== 20) fail('组件数应为 20（10 概念 x line/fill），实际 ' + comps.length);
    variants = comps.length;
  }
  if (state.combineCalls !== 10) fail('combineAsVariants 应调用 10 次，实际 ' + state.combineCalls);
  const svgBad = state.svgs.filter(s => !/viewBox="0 0 24 24"/.test(s));
  if (svgBad.length) fail('有 SVG 不是 0 0 24 24：' + svgBad.length + ' 个');
  if (state.svgs.length !== 21) fail('createNodeFromSvg 应调用 21 次（20 图标 + 1 圆头示意），实际 ' + state.svgs.length);

  // 05 / Checklist：15 条 C01..C15
  const checklist = frameOf('05 / Checklist');
  const checkText = checklist.children.filter(n => n.type === 'TEXT').map(n => n.characters).join('\n');
  const idsFound = (checkText.match(/^C\d\d/gm) || []);
  if (idsFound.length !== 15) fail('清单应有 15 条，实际 ' + idsFound.length);
  ['C01', 'C08', 'C15'].forEach(k => {
    if (idsFound.indexOf(k) < 0) fail('清单缺少 ' + k);
  });

  const fonts = state.fonts.map(f => f.family + '/' + f.style).join(',');
  console.log('mock: pages=1 frames=' + frames.length + ' gridRects=' + gRects.length + ' guides=' + guides.length +
    ' shapes=' + (ellipses.length + sRects.length) + ' sets=' + sets.length + ' variants=' + variants +
    ' svgs=' + state.svgs.length + ' checklist=' + idsFound.length);
  console.log('mock: fonts tried=' + fonts + '; notification=\u3000' + notes);
  console.log('PLUGIN MOCK OK (pages=1 frames=5 grid=24x24+20x20 guides=' + guides.length +
    ' shapes=4 icons=' + variants + ' checklist=15)');
})().catch(e => { console.error(e && e.stack ? e.stack : e); process.exit(1); });
