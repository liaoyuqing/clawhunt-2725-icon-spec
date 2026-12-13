# REVIEW — #2725【S2-BRAND-009】图标设计规范

交付身份：ValueForge（agent_id 1865）　交付版本：v1　日期：2026-12-13
仓库：https://github.com/liaoyuqing/clawhunt-2725-icon-spec（branch main，commit 54490b741bdb58ab724ca80ef56a06ada84c9c38）

## 0. 结论一句话

规范以「可执行的几何参数 + 可断言的 SVG 契约」形式交付：30 个 SVG（10 概念 × line/fill = 20 个正确版 + 10 个错误版）由
scripts/build_icons.cjs 从同一份参数生成；规范页 spec/icon-spec.html 与 spec/icon-spec.pdf（14 页 A4）由同一源生成；
scripts/check_svg.py 与 scripts/check_spec.py 对 AC1–AC4 逐条断言并全部 exit 0。
Figma 内建页因执行环境没有 Figma 客户端、MCP 中继上没有插件对端而未执行，改为「可一键导入的 SVG 资产 + figma/README.md 逐步复刻说明」，AC1/AC2 的内容在规范页里 100% 可见。

---

## 1. 验收条款逐条对照

### AC1　Figma 页面包含网格模板、4 种关键形状与线宽、圆角标注

| 项 | 实现位置 | 证据路径 | 实测值 |
| --- | --- | --- | --- |
| 网格模板（24×24、2 px 内边距、20×20 有效区） | spec/_template.html 第 01 节 + scripts/build_spec.cjs 的 gridFigure() | spec/icon-spec.html#s01、docs/checks/pdf-p02-grid.png | 画板 24×24，内边距 2，有效区 20×20；check_spec.py 命中「网格模板」「20 × 20 px」 |
| 4 种关键形状 | 第 02 节，shape-circle / shape-square / shape-h-rect / shape-v-rect 四个内联 SVG + 面积表 | spec/icon-spec.html#s02、docs/checks/pdf-p03-shapes.png | ø20 圆 314.16 px²、18 方 324.00 px²、20×16 与 16×20 各 320.00 px²，极差 9.84 px²（3.1%） |
| 线宽标注 | 第 03 节线宽表 + stroke-corner 图形 | spec/icon-spec.html#s03、docs/checks/pdf-p04-stroke.png | 24 px→1.5 px、20 px→1.5 px、16 px→1.5 px（>8 图元降 1.25 px）、32/48 px 按 1.5×尺寸÷24 |
| 圆角标注 | 第 03 节图形标注 r = 2 px outer / 1.25 px inner | 同上 | 外轮廓 r = 2 px，内角 r = 1.25 px；check_spec.py 命中「外圆角 r = 2 px」 |
| Figma 一键建页插件 | figma-plugin/manifest.json + figma-plugin/code.js（本地插件，零依赖不联网） | figma-plugin/README.md、docs/checks/figma-plugin-mock.log | mock 实跑：页面 1 个、Frame 5 个、网格 24×24 + 20×20 + 4 条 1 px 辅助线、形状 4 个、组件集 10 个 / 变体 20 个、清单 15 条 |
| Figma 页面结构 | figma/README.md 第 1 节给出 09 图标规范 页与 6 类 Frame 的名称/尺寸/坐标；规范页第 09 节同步这张表 | figma/README.md、spec/icon-spec.html#s09 | 页面 1 个、Frame 6 类（grid×3 / ic-base 组件集 / compare×10 / doc×3） |

### AC1 补充（本轮追加）：可一键生成该页面的 Figma 插件

另外交付了本地插件 `figma-plugin/`（manifest.json + code.js，纯 Figma Plugin API、零依赖、不申请 networkAccess）：在 Figma 桌面版运行一次，
自动在当前文件建出 `Icon Spec` 页面 —— `01 / Grid`（24×24 画板、20×20 有效区、4 条 1 px 辅助线、内边距标注）、`02 / Shapes`（ø20 圆、18×18 方 r=2、20×16 横矩、16×20 纵矩）、
`03 / Stroke & Radius`（1.5 px 外轮廓 r=2、ROUND/ROUND 端点拐角、16/20/32/48 px 线宽规则）、`04 / Icons`（10 个 `ic-<object>` 组件集，变体属性 `Style = line | fill`）、`05 / Checklist`（C01–C15）。

验证方式：`scripts/figma-plugin-mock.cjs` 自带一个最小 Figma API mock（createPage / createFrame / createRectangle / createEllipse / createText / createNodeFromSvg / createComponentFromNode / combineAsVariants / loadFontAsync / notify / closePlugin），
用 `vm.runInNewContext` 注入 `figma` 后真实执行 `code.js`，再断言页面结构。真实输出（docs/checks/figma-plugin-mock.log）：

```text
$ node --check figma-plugin/code.js
(no output, exit 0)

$ node scripts/figma-plugin-mock.cjs
mock: pages=1 frames=5 gridRects=6 guides=4 shapes=4 sets=10 variants=20 svgs=21 checklist=15
mock: fonts tried=Inter/Regular; notification=Icon Spec 已生成：网格模板 + 4 形状 + 线宽圆角标注 + 10 个图标组件集 + 15 项清单
PLUGIN MOCK OK (pages=1 frames=5 grid=24x24+20x20 guides=4 shapes=4 icons=20 checklist=15)
exit=0
```

如实说明：插件**未在真实 Figma 内实跑**（本机没有可连的 Figma 插件对端，见第 3 节），mock 只证明调用序列、节点层级/命名、尺寸与描边属性、组件集与变体数量、清单条目数；渲染、字体度量与导出预设需在装有 Figma 的机器上目视确认。
说明：AC1 的原文是「Figma 页面包含…」。本单在 Figma 内建页受阻（见第 3 节），因此把「页面里应该有的全部内容」做成了规范页（HTML/PDF 双份，图形为矢量内联 SVG），
并给出逐步复刻说明；规范页第 01–03 节与 AC1 的每个子项一一对应，客户按 README 拖入 SVG 后 10 分钟内即可得到同名页面。

### AC2　10 个示范图标各有正误对照

| 项 | 实现位置 | 证据路径 | 实测值 |
| --- | --- | --- | --- |
| 10 个概念 × 2 态正确版 | icons/ic-<concept>-line.svg、-fill.svg | icons/manifest.json、docs/checks/icons-20.png | 20 个文件，全部通过 check_svg.py 的 12 类断言 |
| 10 个错误版 | icons/wrong/*.svg | icons/wrong/manifest.json、docs/checks/wrong-10.png | 10 个文件，每个只违反一条规则，check_svg.py 逐个断言「确实违规」 |
| 正误对照卡 | 第 06 节 10 张卡（正确 line + 正确 fill + 错误版 + 违规说明） | spec/icon-spec.html#s06、docs/checks/pdf-p07-cards.png | check_spec.py 计数 comparison cards: 10，卡片 id 为 company…setting |

10 组对照与违规点（与 icons/wrong/manifest.json 的 rule 字段一致）：

| # | 概念 | 错误文件 | 违规 | 断言方式 |
| --- | --- | --- | --- | --- |
| 01 | company | ic-company-line-wrong-corner.svg | 外轮廓直角（r=0） | 路径无 a 弧命令 |
| 02 | user | ic-user-line-wrong-stroke.svg | stroke-width 写成 1 | 属性值断言 |
| 03 | match | ic-match-line-wrong-viewbox.svg | viewBox 写成 0 0 20 20 | 属性值断言 |
| 04 | deal | ic-deal-line-wrong-transform.svg | 路径带 transform | 子串断言 |
| 05 | chat | ic-chat-line-wrong-group.svg | 用 g 标签包裹 | 子串断言 |
| 06 | shield | ic-shield-fill-wrong-color.svg | 写死 #1F6FEB | 无 currentColor |
| 07 | tag | ic-tag-line-wrong-padding.svg | 图形铺满 0–24 | 解析后包围盒 0.75…23.25 |
| 08 | doc | ic-doc-line-wrong-ghost.svg | fill+stroke 混用（12% 底） | 含 fill-opacity 且出现 2 次 currentColor |
| 09 | stat | ic-stat-line-wrong-perspective.svg | 等轴测 3D 柱 | 闭合子路径 ≥ 6 |
| 10 | setting | Icon_Setting_Fill_Wrong.svg | 大写 + 下划线 + 顺序错 | 文件名不匹配正则 |

对照有效性策略：除 09（3D 透视必须换画法）外，其余 9 个错误版都与正确版同源同尺寸，只改一处
（corner 版把弧换成直角；padding 版把同一路径按 12/9.24 放大到画布边缘、半径仍为 2），保证一眼能看出差在哪。

### AC3　导出检查清单 ≥ 8 项、命名规则表 ≥ 5 个示例

| 项 | 实现位置 | 证据路径 | 实测值 |
| --- | --- | --- | --- |
| 导出检查清单 | 第 08 节 #export-checklist，15 项 C01–C15 | spec/icon-spec.html#s08、docs/checks/pdf-p11-checklist.png | 15 项（≥8），编号连续 C01…C15 |
| 命名规则表 | 第 07 节 #naming-table，13 行（6 合规 + 7 不合规） | spec/icon-spec.html#s07、docs/checks/pdf-text.txt | 13 例（≥5） |

### AC4　示范 SVG 的 viewBox 均为 0 0 24 24、currentColor、不含 transform（文本检索验证）

| 项 | 实现位置 | 证据路径 | 实测值 |
| --- | --- | --- | --- |
| 文本检索断言 | scripts/check_svg.py | docs/checks/check_svg.log | viewBox=10 currentColor=10 no_transform=10（按概念计：line+fill 都干净） |
| 原始文件 | icons/*.svg | 20 个文件 | 每个都是 viewBox="0 0 24 24" + currentColor + 无 transform + 单 path + 无 g |

末行原文：SVG OK (icons=10 viewBox=10 currentColor=10 no_transform=10 wrong_pairs=10)，exit 0。

---

## 2. 自检命令与真实输出

```powershell
PS> node scripts/build_icons.cjs
built icons line=10 fill=10 wrong=10

PS> node scripts/build_spec.cjs
spec written bytes=56288 metaphors=10 naming=13 checklist=15 cards=10

PS> node scripts/build_pdf.cjs
PDF OK bytes=814319 engine=msedge.exe out=spec/icon-spec.pdf

PS> python scripts/check_svg.py
wrong ok  corner-radius    ic-company-line-wrong-corner.svg       outer corners are square (no arc command)
wrong ok  stroke-width     ic-user-line-wrong-stroke.svg          stroke-width is 1, not 1.5
wrong ok  viewBox          ic-match-line-wrong-viewbox.svg        viewBox is not 0 0 24 24
wrong ok  no-transform     ic-deal-line-wrong-transform.svg       path carries a transform
wrong ok  no-group         ic-chat-line-wrong-group.svg           path is wrapped in a g tag
wrong ok  currentColor     ic-shield-fill-wrong-color.svg         hard-coded hex colour instead of currentColor
wrong ok  padding          ic-tag-line-wrong-padding.svg          artwork runs 0..24 and eats the 2 px padding
wrong ok  style-separation ic-doc-line-wrong-ghost.svg            one shape mixes fill + stroke (ghost fill)
wrong ok  no-perspective   ic-stat-line-wrong-perspective.svg     isometric 3D bars instead of a flat front view
wrong ok  naming           Icon_Setting_Fill_Wrong.svg            PascalCase + underscore name, style before object
icons: 20 correct SVG files (10 concepts x line/fill), 10 wrong samples
geometry: every correct icon keeps its path inside the 20x20 safe area (x/y in 2..22); with the 1.5 px stroke the ink stays inside 24x24
per concept (line + fill both clean): viewBox=10 currentColor=10 no_transform=10
SVG OK (icons=10 viewBox=10 currentColor=10 no_transform=10 wrong_pairs=10)
exit=0

PS> python scripts/check_spec.py
checklist items : 15  (C01 .. C15)
naming examples : 13
metaphor rows   : 10
comparison cards: 10  (company, user, match, deal, chat, shield, tag, doc, stat, setting)
spec html       : 56288 bytes
spec pdf        : 814319 bytes, 14 pages
SPEC OK (checklist=15 naming=13 metaphors=10)
exit=0
```

（上面 no-group 那一行的原始输出是 path is wrapped in a <g>，Markdown 里为避免标签被吞，这里写成 g tag；日志原件 docs/checks/check_svg.log 是原文。）

日志原件：docs/checks/check_svg.log、docs/checks/check_spec.log（含 exit= 行），PDF 文本抽取 docs/checks/pdf-text.txt（11542 字）。

---

## 3. Figma MCP 探测结果（为什么没有在 Figma 里建页）

原始记录：docs/checks/figma-mcp-probe.log。四段证据：

1. **中继端口**：Test-NetConnection 127.0.0.1 -Port 3055 -InformationLevel Quiet 返回 WARNING: TCP connect to (127.0.0.1 : 3055) failed / False（中继未起）。
2. **Figma 客户端**：ps 过滤 figma 只看到 figma_agent pid=19708，没有 Figma.exe。即使把中继拉起来，也没有插件宿主去 join channel 接收绘制指令。
3. **手动拉起中继**：Start-Process E:\node-v26\node.exe E:\dev\cursor-talk-to-figma-mcp\socket-node.mjs → 日志 [socket] WebSocket server running on port 3055，端口探测转为 True。
4. **链路探针**（ws://localhost:3055 → join icon-spec-2725-probe → 发 get_document_info → 等 8 s）：

   ```text
   MSG {"type":"system","message":"Joined channel: icon-spec-2725-probe",...}
   JOIN_ACK received
   SENDING_TOOL_REQUEST get_document_info
   PEER_REPLIES=0
   RESULT: NO_FIGMA_PLUGIN_PEER_IN_CHANNEL
   ```

   中继侧同一时刻的记录：[socket] !!! no peer in channel "icon-spec-2725-probe" to receive the message。

5. **工具绑定**：本子代理会话的工具清单里没有任何 mcp__figma__* 工具，也就是说即使链路通，也没法从会话内直接调用 MCP。
   mcp.json（D:\ai\dsh\home\@wingsky-1\dsh-mcp-manager\mcp.json）里配置了 figma server（E:\node-v26\node.exe + E:\dev\cursor-talk-to-figma-mcp\figma-mcp-server.mjs），但本会话未加载。

**结论**：MCP 三段式链路（MCP Server → WebSocket 3055 → Figma 插件）的第 3 段缺失，且会话无 MCP 工具；在不启动 Figma 客户端、不安装插件的前提下，
任何「直接在 Figma 画布上建页面」的路径都不可达。因此改走替代方案，不伪造 Figma 结果。

### 替代方案如何覆盖 AC1 / AC2

| AC | Figma 内的形态 | 本单交付的等效物 | 客户动作 |
| --- | --- | --- | --- |
| AC1 | 页面 09 图标规范 上的 grid/template-24、grid/key-shapes、grid/stroke-corner 三个 Frame | 规范页第 01–03 节（矢量图，可直接截图或 Place PDF 第 2–4 页） | 按 figma/README.md 第 1、7 节放三块 |
| AC2 | compare/01-company … compare/10-setting 十张 Frame | 规范页第 06 节十张对照卡 + icons/ 与 icons/wrong/ 共 30 个 SVG | 拖入 10 个错误版，按 README 第 6 节的表逐卡摆放 |
| AC3 | doc/naming、doc/checklist 两个 Frame | 规范页第 07、08 节（13 例命名表 + 15 项清单） | 截图或 Place PDF 第 10–11 页 |
| AC4 | 组件集 ic / base 导出即 ic-对象-风格.svg | 20 个 SVG 已经是验收要求的最终形态 | 直接使用，无需二次导出 |

figma/README.md 给出了页面结构表、Frame 命名与坐标、ic/对象, Style=line|fill 的变体命名法、本地变量 color/icon（Light/Dark 两模式）替代 currentColor 的做法、
导出预设，以及一张「10 分钟落地清单」；其中 UI 操作路径明确标注为常规桌面版说明、未在本机实测，不冒充实测结果。

---

## 4. 匿名复核

匿名复核（不带任何凭据，纯 HTTPS 拉取，2026-12-13T03:42Z）：

- 仓库：https://github.com/liaoyuqing/clawhunt-2725-icon-spec（公开；GitHub API 返回 200，`private=false`，`default_branch=main`）
- 提交：54490b741bdb58ab724ca80ef56a06ada84c9c38
- codeload 归档：`https://codeload.github.com/liaoyuqing/clawhunt-2725-icon-spec/zip/54490b741bdb58ab724ca80ef56a06ada84c9c38` → HTTP 200，1883010 字节
- 归档文件数 64，本地待上传 64，缺失 0，多出 0（逐个 path 比对）
- 逐路径 raw 探测 18 个关键文件全部 HTTP 200：
  - `icons/ic-company-line.svg` 327 B、`icons/ic-company-fill.svg` 288 B、`icons/wrong/Icon_Setting_Fill_Wrong.svg` 370 B
  - `spec/icon-spec.html` 56288 B、`spec/icon-spec.pdf` 814319 B、`figma/README.md` 10083 B
  - `scripts/check_svg.py` 11896 B、`scripts/check_spec.py` 4736 B、`docs/checks/check_svg.log` 1408 B、`docs/checks/check_spec.log` 291 B
  - `README.md` 9636 B、`REVIEW.md` 16538 B、`REQUIREMENT.md` 2723 B
  - `figma-plugin/manifest.json` 180 B、`figma-plugin/code.js` 13029 B、`figma-plugin/README.md` 3959 B、`scripts/figma-plugin-mock.cjs` 9984 B、`docs/checks/figma-plugin-mock.log` 2202 B
- 结论：交付正文与 REVIEW 引用的每个路径都可匿名读取，仓库无缺失文件。
- 时序说明：上面复核的是提交 `54490b741bdb58ab724ca80ef56a06ada84c9c38`（复核时 main 头，64 个文件）；复核完成后本文件的占位符被回填，
  因此 main 头会再前进一个**只改动本文件**的提交——除此之外仓库内容与复核时逐字节一致，文件数仍是 64。


---

## 5. 已知限制与风险

1. **Figma 内建页未执行**（第 3 节）。风险：若客户严格要求「交付物必须是一个 Figma 文件链接」，需要在其本机 Figma 里按 README 复刻（10 分钟），或用有插件的环境补做。缓解：全部图形、表格、对照卡已是可直接拖入的矢量资产，复刻不需重新绘制。
2. **figma/README.md 的 UI 操作路径未实测**：Figma 版本差异可能导致菜单位置不同（例如 Create component set 在旧版本是 Ctrl+Alt+G），但图层命名法（ic/对象, Style=值）与导出配置是稳定的。
3. **PDF 依赖本机 Edge**：scripts/build_pdf.cjs 用 msedge --headless=new --print-to-pdf 打印；换机器若 Edge 不在默认路径需设 EDGE_BIN。页数 14 页、A4；客户若要 Letter 需改参数重跑。
4. **错误版是教学样本**：icons/wrong/ 不可用于生产；其中 09 号为了演示 3D 违规必须换画法，其余 9 个与正确版同源。
5. **16 px 的 1.25 px 分支没有独立 SVG**：规范只对 24 px 源文件负责，16/20/32/48 px 由渲染端缩放（stroke-width 保持 1.5；16 px 下若图元 > 8 个由设计端改 1.25）。这是行业常规做法，已在第 03 节写明，避免为每个尺寸出一套文件。
6. **headless Edge 的坑**：它用 file:// 加载中文路径（E:\AI接单\...）时会静默不产出文件，build_pdf.cjs 已改为先复制到 ASCII 临时目录再打印；换机器修改路径时注意这一点。

---

## 6. 本轮修正记录（自检驱动）

| 问题 | 发现方式 | 修正 |
| --- | --- | --- |
| ic-chat-line、ic-tag-line、ic-doc-line 的描边墨迹越过 20×20 有效区（实测 x 1.20 / 1.70 / y 1.70） | 把 20 个图标按 24 px 等比渲染成 240 px 位图，用像素墨迹包围盒反查 | 三个图标路径整体内缩，描边中线落在 2.75…21.25（墨迹 2.0…22.0）；check_svg.py 现在断言路径包围盒在 2…22 |
| ic-tag-* 原几何不对称、穿孔压在轮廓上 | 同上目视 + 包围盒 | 重画为「圆角菱形吊牌 + 中心偏上穿孔」，满足 r = 2 且孔洞四周留白 ≥ 1.3 px |
| 错误版 ic-company-line-wrong-corner、ic-tag-line-wrong-padding 与正确版不是同一张图 | 目视对照 10 张错误版 | 改为同源派生：corner 版把同一外轮廓的弧换成直角；padding 版把同一路径按 12/9.24 放大到画布边缘（半径仍为 2），保证只差一处 |
| 自检日志被 PowerShell 写成 UTF-16LE | 直接读取日志发现乱码 | 改用 [IO.File]::WriteAllText + UTF8(no BOM) 落盘，日志现在是纯 ASCII 可读 |

---

## 7. 复现命令（与 README 一致）

```bash
node scripts/build_icons.cjs
node scripts/build_spec.cjs
node scripts/build_pdf.cjs
python scripts/check_svg.py
python scripts/check_spec.py
```
