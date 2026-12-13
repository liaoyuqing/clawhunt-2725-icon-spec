'use strict';
// build_preview.cjs - writes docs/preview.html: large 5-column icon grid used for visual QA.
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const ICONS = path.join(ROOT, 'icons');
const mf = JSON.parse(fs.readFileSync(path.join(ICONS, 'manifest.json'), 'utf8'));
const wrong = JSON.parse(fs.readFileSync(path.join(ICONS, 'wrong', 'manifest.json'), 'utf8'));
const read = function (p) { return fs.readFileSync(path.join(ROOT, p), 'utf8'); };
const cells = mf.concepts.map(function (c) {
  return '<div class="c"><div class="i">' + read(c.line) + '</div><b>' + c.id + '-line</b></div>' +
         '<div class="c"><div class="i">' + read(c.fill) + '</div><b>' + c.id + '-fill</b></div>';
}).join('');
const wcells = wrong.pairs.map(function (p) {
  return '<div class="c"><div class="i">' + read(p.file) + '</div><b>' + p.rule + '</b></div>';
}).join('');
const html = '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>270 icon preview</title>' +
  '<style>body{margin:16px;background:#fff;font:12px system-ui,Segoe UI,sans-serif;color:#111}' +
  '.g{display:grid;grid-template-columns:repeat(5,200px);gap:8px}' +
  '.c{text-align:center}.i{border:1px solid #e2e5ea;border-radius:8px;height:190px;display:flex;align-items:center;justify-content:center}' +
  '.i svg{width:180px;height:180px}b{color:#556;font-size:11px;font-weight:500}' +
  'h2{font-size:12px;color:#667;margin:14px 0 6px}</style>' +
  '<h2>line / fill - 10 concepts</h2><div class="g">' + cells + '</div>' +
  '<h2>wrong pair - 10 deliberate violations</h2><div class="g">' + wcells + '</div></html>';
fs.writeFileSync(path.join(ROOT, 'docs', 'preview.html'), html, 'utf8');
console.log('preview.html written cells=' + (mf.concepts.length * 2 + wrong.pairs.length));
