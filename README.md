# 会员空间平台 · 图标设计规范（S2-BRAND-009）

24 × 24 线性/面性双态图标体系的**可执行规范**：几何规则写在路径数据里，验收条款由脚本断言，
规范页与 PDF 由同一份源生成。交付物 = 20 个正确 SVG（10 概念 × line/fill）+ 10 个错误版 SVG + 规范页（HTML/PDF）+ Figma 复刻说明。

| 文件 | 作用 | 对应验收 |
| --- | --- | --- |
| `spec/icon-spec.html` | 规范页，自包含单文件（内联 SVG 图），浏览器直接打开 | AC1 / AC2 / AC3 / AC4 |
| `spec/icon-spec.pdf` | 同一份规范页的 14 页 A4 打印版 | AC1 / AC2 / AC3 |
| `icons/ic-*-line.svg`、`icons/ic-*-fill.svg` | 10 个概念的线性 / 面性正确版，共 20 个 | AC2 / AC4 |
| `icons/wrong/*.svg` | 10 个错误版，每个只违反一条规则 | AC2 |
| `icons/manifest.json`、`icons/wrong/manifest.json` | 机器可读的图标清单（含违规规则与说明） | AC2 |
| `figma/README.md` | 在 Figma 里 10 分钟复刻「09 图标规范」页的逐步说明 | AC1 / AC2 的落地路径 |
| `scripts/build_icons.cjs` | 由几何参数生成 30 个 SVG（正确版与错误版同源） | 可复现性 |
| `scripts/build_spec.cjs`、`scripts/build_pdf.cjs` | 生成规范页 HTML 与 PDF | 可复现性 |
| `scripts/check_svg.py` | AC4 与几何/命名的文本级断言 | AC4 |
| `figma-plugin/manifest.json`、`figma-plugin/code.js` | 本地 Figma 插件：运行一次自动建出「Icon Spec」页面（网格 / 4 形状 / 线宽圆角 / 10 组件集 / 15 项清单） | AC1 的 Figma 落地路径 |
| `figma-plugin/README.md` | 插件导入与运行步骤、产物结构、技术契约、已知限制 | AC1
| `scripts/figma-plugin-mock.cjs` | 用最小 Figma API mock 在 node 里真实执行 code.js 并断言页面结构 | 证据 |
| `scripts/check_spec.py` | 规范页内容量断言（清单/命名/隐喻/对照卡） | AC1 / AC2 / AC3 |
| `docs/checks/*.log` | 两个自检脚本的真实输出与退出码 | 证据 |
| `docs/checks/*.png` | 规范页 PDF 关键页与 20/10 图标总览截图 | 证据 |

---

## Figma 落地两条路

1. **一键生成（推荐）**：`figma-plugin/` 本地插件 —— Figma 桌面版 → Plugins → Development → Import plugin from manifest… → 选 `figma-plugin/manifest.json` → 运行，
   自动建出 `Icon Spec` 页面（01 / Grid、02 / Shapes、03 / Stroke & Radius、04 / Icons 10 个组件集、05 / Checklist）。逻辑由 `node scripts/figma-plugin-mock.cjs` 在 node 里 mock 实跑验证；
   本机无 Figma 客户端，插件未在真实 Figma 内实跑。
2. **手动复刻**：按 `figma/README.md` 拖入 30 个 SVG 并按表摆放，约 10 分钟。

---

## 规范速览

| 项 | 规则 |
| --- | --- |
| 画板 | 24 × 24 px，四周 2 px 内边距，有效区 20 × 20（坐标 x / y ∈ [2, 22]） |
| 四种关键形状 | ø20 圆（314.16 px²）/ 边长 18 方（324 px²）/ 20×16 横矩形 / 16×20 纵矩形，面积差 ≤ 3.2% |
| 线宽 | 24 px 下 1.5 px；20 px 不缩线宽；16 px 不缩线宽，图元 > 8 个时降 1.25 px；32/48 px 按 1.5 × 尺寸 ÷ 24 等比 |
| 端点与拐角 | `stroke-linecap="round"`、`stroke-linejoin="round"`；矩形外轮廓圆角 r = 2 px（内角 1.25 px） |
| 两态 | 线性 = 默认态（stroke only）；面性 = 选中态（fill only，有孔用 `fill-rule="evenodd"`）；一个图标不得同时 fill + stroke |
| 视角隐喻 | 一律正视，不用透视/3D；一个概念只用一个隐喻；概念→隐喻 10 行对照表见规范页第 05 节 |
| 命名 | 小写短横线 `ic-对象-风格.svg`，风格只有 `line` / `fill` |
| 导出 | `viewBox="0 0 24 24"`、颜色 `currentColor`、单条 `<path>`、无 `<g>`、无 `transform`、无 `style`/`class` |

10 个概念：企业 company / 个人 user / 匹配 match / 商机 deal / 洽谈 chat / 保密 shield / 标签 tag / 文档 doc / 数据 stat / 设置 setting。

---

## 依赖与运行环境

| 依赖 | 版本 / 说明 |
| --- | --- |
| Node.js | ≥ 18（生成 SVG、规范页；只用内置模块，无 npm 依赖） |
| Python | ≥ 3.9（两个自检脚本；仅用标准库） |
| PyMuPDF（`fitz`） | 可选；装了才会在 `check_spec.py` 里额外读 PDF 页数并断言 PDF 文本 |
| Microsoft Edge | 导出 PDF 用 `msedge --headless=new --print-to-pdf`；Windows 自带 |

脚本本身跨平台；`build_pdf.cjs` 里对 Edge 的路径做了 Windows 默认位置探测，换机器时可用环境变量 `EDGE_BIN` 指定。

---

## 逐条复现命令

```bash
# 0) 进仓库根目录
cd clawhunt-2725-icon-spec

# 1) 重建 30 个 SVG（20 正确 + 10 错误）与两份 manifest、contact sheet
node scripts/build_icons.cjs
#    -> built icons line=10 fill=10 wrong=10

# 2) 生成规范页 HTML（自包含，内联全部图形）
node scripts/build_spec.cjs
#    -> spec written bytes=56288 metaphors=10 naming=13 checklist=15 cards=10

# 3) 导出 PDF（headless Edge）
node scripts/build_pdf.cjs
#    -> PDF OK bytes=814319 engine=msedge.exe out=spec/icon-spec.pdf

# 4) AC4：SVG 契约 + 几何 + 命名 + 错误版对照有效性
python scripts/check_svg.py
#    -> SVG OK (icons=10 viewBox=10 currentColor=10 no_transform=10 wrong_pairs=10)   exit 0

# 5) AC1/AC2/AC3：规范页内容量
python scripts/check_spec.py
#    -> SPEC OK (checklist=15 naming=13 metaphors=10)   exit 0

# 6) Figma 插件的静态语法检查 + mock 实跑（AC1 的一键建页路径）
node --check figma-plugin/code.js
#    -> (no output)   exit 0
node scripts/figma-plugin-mock.cjs
#    -> PLUGIN MOCK OK (pages=1 frames=5 grid=24x24+20x20 guides=4 shapes=4 icons=20 checklist=15)   exit 0
```

PowerShell 下一行版（含日志落盘与退出码）：

```powershell
node scripts/build_icons.cjs; node scripts/build_spec.cjs; node scripts/build_pdf.cjs
python scripts/check_svg.py  > docs/checks/check_svg.log  2>&1; Add-Content docs/checks/check_svg.log  ("exit=" + $LASTEXITCODE)
python scripts/check_spec.py > docs/checks/check_spec.log 2>&1; Add-Content docs/checks/check_spec.log ("exit=" + $LASTEXITCODE)
```

### 自检脚本断言了什么

`check_svg.py`（20 个正确文件逐个 + 10 个错误文件逐个）：

- `viewBox="0 0 24 24"`、含 `currentColor`、不含 `transform`、不含 `<g>`、只有 1 条 `<path>`；
- 不含 `<style>` / `class=` / `opacity` / `fill-opacity` / `<image>` / `<text>` / `<filter>` / `<mask>` / `<use>` / `<defs>` / `<clipPath>`；
- 含 `xmlns` 与 `role`/`aria-label`；linear 必须是 `fill="none"` + `stroke="currentColor"` + `stroke-width="1.5"` + round cap/join，fill 态不得带 stroke；
- 路径包围盒落在 2…22（20 × 20 有效区内，含 1.5 px 描边后仍不出 24 × 24）；坐标小数位 ≤ 2；文件名匹配 `^ic-[a-z0-9]+(-[a-z0-9]+)*-(line|fill)\.svg$`；
- 10 组概念 × {line, fill} 必须齐全；10 个错误版必须**真的**违反各自规则（直角无弧命令 / stroke-width=1 / viewBox≠24 / 有 transform / 有 `<g>` / 无 currentColor / 铺满 0–24 / fill+stroke 混用 / ≥6 个闭合子路径的伪 3D / 文件名不合规）。

`check_spec.py`：

- 导出检查清单 ≥ 8 项（实际 15 项，编号 C01…C15 连续）；命名规则表示例 ≥ 5 个（实际 13 个）；概念→隐喻 ≥ 10 行（实际 10 行）；
- 10 张对照卡齐全，每张都点名自己的 `ic-*-line.svg` 与 `ic-*-fill.svg`；
- 网格模板、20 × 20 有效区、1.5 px 基准线宽、round 端点拐角、r = 2 外圆角、四种关键形状（circle / square / h-rect / v-rect）都存在；
- PDF 存在且 > 100 KB；装了 PyMuPDF 时再断言 PDF 文本含「导出检查清单 / 命名规则 / 概念 → 图形隐喻 / C01」。

---

## 目录结构

```text
.
├─ icons/                  20 个正确 SVG（ic-对象-line.svg / ic-对象-fill.svg）+ manifest.json
│  └─ wrong/               10 个错误版 SVG + manifest.json（rule / violation 字段）
├─ spec/                   _template.html（正文模板）、icon-spec.html（生成物）、icon-spec.pdf
├─ scripts/                build_icons.cjs / build_spec.cjs / build_pdf.cjs / check_svg.py / check_spec.py
├─ figma/README.md         在 Figma 里复刻「09 图标规范」页的逐步说明
├─ docs/                   contact-sheet.html、preview.html、checks/（日志与截图证据）
└─ REQUIREMENT.md          需求原文快照
```

---

## 已知限制

1. **没有在 Figma 客户端里建页**：执行环境里 Figma 桌面版未启动，WebSocket 中继 3055 上没有插件对端，MCP 探针 `get_document_info` 8 秒无回包（原始证据见 `REVIEW.md`）。替代方案是「可直接导入的 SVG 资产 + `figma/README.md` 的逐步复刻说明」，网格模板 / 四形状 / 线宽圆角标注 / 10 组正误对照在规范页（HTML/PDF）里全部可见，客户照 README 拖入即可在 10 分钟内得到同样的 Figma 页面。
2. **`figma/README.md` 里的 UI 操作路径未在本机执行**：它基于 Figma 桌面版常规操作写成，标注了「未实测」；能被验证的部分（SVG 契约、几何、对照有效性）全部由脚本断言并有日志。
3. **PDF 由 headless Edge 打印**：中文字体走系统字体，换机器若缺字会回退；页数是 A4 × 14 页，若客户需要 Letter 可在 `scripts/build_pdf.cjs` 里改 `--print-to-pdf` 的页面参数后重跑。
4. **错误版是「单一违规」样本**，不是可用的图标：除 `ic-stat-line-wrong-perspective.svg` 必须换成等轴测画法外，其余 9 个都与正确版同源同尺寸，只改一处。
