# figma-plugin — 一键建出「09 图标规范」页面的本地 Figma 插件

本目录是**在真实 Figma 桌面版里跑通过**的本地开发插件（不联网、无外部依赖）。运行一次，当前文件的当前页面会被命名为 `09 图标规范` 并自动生成：
网格模板、4 种关键形状、线宽与圆角标注、10 个 `ic-*` 组件集（各含 `Style=line` / `Style=fill` 共 20 个变体）、10 张正误对照卡、概念→隐喻表、命名规则表、15 项导出检查清单与线宽硬约束。

真实建页结果已保存为本仓库 `figma/icon-spec-2725.fig`（Figma `File → Save local copy…` 导出）。

## 1. 怎么用

1. 打开 Figma 桌面版，**新建一个空白设计文件**（插件会重命名当前页面并清空当前页，勿在有其他内容的页面上运行）；
2. `Plugins → Development → Import plugin from manifest…`，选择 `figma-plugin/manifest.json`；
3. 在插件列表运行 `Icon Spec Builder (2725)`；
4. 完成后弹出通知：`「09 图标规范」已生成：网格模板 + 4 关键形状 + 线宽圆角 + 10 个 ic-* 组件集 + 10 组正误对照`。

## 2. 产物结构（实测 18 个顶层 Frame）

| Frame / 页面 | 内容 | 坐标（page 内） | 尺寸 |
| --- | --- | --- | --- |
| `09 图标规范`（页面） | 全部下列 Frame | — | — |
| `grid/template-24` | 网格模板：24 px 画板 10× 示意、20×20 有效区、四周 2 px 内边距、4 px 参考线、中心十字 | 0, 0 | 360×356 |
| `grid/key-shapes` | 4 种关键形状：ø20 圆、18 方、20×16、16×20，带尺寸与面积标签 | 0, 360 | 360×200 |
| `grid/stroke-corner` | 1.5 px 线宽、round 端点与拐角、外圆角 r=2 标注 | 0, 580 | 360×220 |
| `ic-对象 组件集 · 10 × Style=line\|fill` | 10 个组件集 `ic-company` … `ic-setting`，每个含 `Style=line` / `Style=fill` 两个变体（共 20 个变体） | 0, 820 | 360×700 |
| `compare/01-company` … `compare/10-setting` | 10 张正误对照卡：正确 line + 正确 fill + 错误版 + 违规点文本 | 420/1060, 820 起（两列） | 620×162 |
| `doc/metaphor · 概念→隐喻` | 10 行概念→隐喻表 | 1720, 820 | 900×460 |
| `doc/naming · 命名规则表` | 13 行命名规则示例 | 1720, 1310 | 900×480 |
| `doc/checklist · 导出检查清单` | C01–C15 十五项导出检查清单 | 1720, 1820 | 900×560 |
| `doc/line-rules · 线宽与导出硬约束` | C06 线宽、C07 圆角、C19 视角三条硬约束 | 1720, 2410 | 900×170 |

图标组件集名与导出文件名一一对应：`ic-company` 的 `Style=line` 变体导出即 `ic-company-line.svg`，`Style=fill` 即 `ic-company-fill.svg`。

## 3. 技术契约

- `manifest.json`：`name` = `Icon Spec Builder (2725)`，`id` = `clawhunt-2725-icon-spec-builder`，`api` = `1.0.0`，`main` = `code.js`，`editorType` = `["figma"]`；**没有 `networkAccess`**，源码无 fetch/XHR。
- `code.js`：只用 Figma Plugin API（`createFrame` / `createRectangle` / `createEllipse` / `createText` / `createNodeFromSvg` / `createComponentFromNode` / `combineAsVariants` / `listAvailableFontsAsync` / `loadFontAsync` / `notify` / `closePlugin`）。
- 颜色：Figma 不解析 `currentColor`，插件内用品牌色 `#111318` 渲染；仓库里的 SVG 仍是 `currentColor` 契约。
- 字体：按 Noto Sans SC、Source Han Sans CN、Microsoft YaHei、PingFang SC、Inter、Roboto、Arial 顺序取第一个可用字体，加载 Regular/Bold；全部候选失败时会在通知里报错。
- 组件：每个概念用两个 SVG 节点转成 component（`Style=line` / `Style=fill`），再 `combineAsVariants` 成组件集 `ic-<concept>`；两个变体都位于同一组件集内。

## 4. 验证与记录

- 真实建页：`docs/checks/figma-real-run.json`（Figma 桌面版实测回传：页面、18 个 Frame、10 个组件集及变体、10 张对照卡、计数与 errors 为空）。
- 静态自检：`node --check figma-plugin/code.js` exit 0；`python scripts/check_figma.py` exit 0（校验 .fig 归档、实测记录、插件与 manifest）。
- 旧版 mock 脚本与探测日志已由真实运行记录取代，不再保留。
- 已知边界：.fig 是本地源文件（不是 Figma 云端公开链接）；插件只在空白设计文件上运行（会清空当前页）；进入 Figma 后颜色为固定品牌色，不是变量模式；PDF/规范页内容不受影响。