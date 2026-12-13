'use strict';
// build_pdf.cjs - exports spec/icon-spec.html to spec/icon-spec.pdf with a headless Chromium (Edge/Chrome).
// Usage: node scripts/build_pdf.cjs
// The HTML is copied to an ASCII temp path first: headless Edge refuses file:// URLs under a CJK path.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'spec', 'icon-spec.html');
const OUT = path.join(ROOT, 'spec', 'icon-spec.pdf');

const CANDIDATES = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
];

const sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

async function main() {
  if (!fs.existsSync(SRC)) { console.error('MISSING ' + SRC + ' (run node scripts/build_spec.cjs first)'); process.exit(2); }
  const bin = CANDIDATES.find(function (p) { return fs.existsSync(p); });
  if (!bin) { console.error('PDF FAIL no chromium found; open spec/icon-spec.html and print to PDF manually'); process.exit(3); }

  const tmpHtml = path.join(os.tmpdir(), 'dsh-icon-spec-export.html');
  fs.copyFileSync(SRC, tmpHtml);
  if (fs.existsSync(OUT)) fs.unlinkSync(OUT);
  const profile = path.join(os.tmpdir(), 'dsh-icon-spec-profile');
  fs.mkdirSync(profile, { recursive: true });

  const args = ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    '--user-data-dir=' + profile, '--no-pdf-header-footer', '--print-to-pdf=' + OUT, 'file:///' + tmpHtml.replace(/\\\\/g, '/')];
  const child = spawn(bin, args, { stdio: 'ignore', detached: false });
  child.unref();

  let waited = 0;
  while (waited < 60000 && !fs.existsSync(OUT)) { await sleep(400); waited += 400; }
  if (!fs.existsSync(OUT)) { console.error('PDF FAIL timeout after 60s'); process.exit(4); }
  // wait until the size stops growing
  let last = -1, stable = 0;
  for (let i = 0; i < 40; i++) {
    const s = fs.statSync(OUT).size;
    if (s === last && s > 10000) { stable++; if (stable >= 2) break; } else { stable = 0; }
    last = s;
    await sleep(300);
  }
  const size = fs.statSync(OUT).size;
  if (size < 10000) { console.error('PDF FAIL too small: ' + size); process.exit(5); }
  console.log('PDF OK bytes=' + size + ' engine=' + path.basename(bin) + ' out=spec/icon-spec.pdf');
}

main().catch(function (e) { console.error('PDF FAIL ' + e.message); process.exit(1); });
