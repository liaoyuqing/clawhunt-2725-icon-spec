# figma-plugin — 在 Figma 里一键建出「Icon Spec」页面

本目录是一个**本地 Figma 插件**（不是 MCP、不联网、零依赖）：在 Figma 桌面版里运行一次，
当前文件的「Icon Spec」页面就会被自动建出来，包含网格模板、4 种关键形状、线宽与圆角标注、
10 个概念的图标组件集、15 项导出检查清单。

## 1. 怎么用（约 2 分钟）

1. 打开 Figma 桌面版（Figma.exe），新建或打开任意设计文件；
2. 菜单 **Plugins → Development → Import plugin from manifest…**；
3. 选择本目录下的 `manifest.json`（`figma-plugin/manifest.json`）；
4. 菜单 **Plugins → Development → Icon Spec Builder (2725)** 运行；
5. 运行结束会弹出通知：`Icon Spec 已生成：网格模板 + 4 形状 + 线宽圆角标注 + 10 个图标组件集 + 15 项清单`。

插件会复用已存在的同名页面（重复运行不会建出第二个 `Icon Spec`）。

## 2. 产物结构（运行后）

| Frame / 页面 | 内容 | 坐标（page 内） | 尺寸 |
| --- | --- | --- | --- |
| `Icon Spec`（页面） | 全部下列 Frame | — | — |
| `01 / Grid` | 24×24 画板外框、20×20 有效区、4 条 1 px 辅助线、内边距标注 | 0, 0 | 320×260 |
| `02 / Shapes` | ø20 圆、18×18 方（r=2）、20×16 横矩、16×20 纵矩，各带名称与面积 | 360, 0 | 420×260 |
| `03 / Stroke & Radius` | 1.5 px 外轮廓（r=2、ROUND/ROUND）、圆头端点示意、线宽规则文本 | 360, 300 | 420×260 |
| `04 / Icons` | 10 个组件集 `ic-company` … `ic-setting`，每个含 `Style=line` / `Style=fill` 两个变体 | 0, 300 | 800×520 |
| `05 / Checklist` | C01–C15 十五项导出检查清单（与规范页第 08 节同文） | 0, 840 | 800×420 |

图标组件集名与导出文件名一一对应：`ic-company` 的 `Style=line` 变体导出即 `ic-company-line.svg`，`Style=fill` 即 `ic-company-fill.svg`。

## 3. 技术契约

- `manifest.json`：`name` = `Icon Spec Builder (2725)`，`id` = `clawhunt-2725-icon-spec-builder`，`api` = `1.0.0`，
  `main` = `code.js`，`editorType` = `["figma"]`；**未申请任何 `networkAccess`**，插件不发一个网络请求。
- `code.js`：只用 Figma Plugin API（`createPage` / `createFrame` / `createRectangle` / `createEllipse` / `createText` /
  `createNodeFromSvg` / `createComponentFromNode` / `combineAsVariants` / `loadFontAsync` / `notify` / `closePlugin`）。
  20 个图标的路径数据以常量内嵌在文件里，`viewBox` 全部是 `0 0 24 24`，与仓库 `icons/` 下的 SVG 同源。
- 颜色：Figma 不解析 `currentColor`，插件内用品牌色 `#111318` 渲染；仓库里的 SVG 仍是 `currentColor` 契约（导出后再替换回去）。
- 字体：依次尝试 Inter/Regular、Inter/Medium、Roboto/Regular、Arial/Regular，加载失败会 catch 并继续；全失败则报错退出（不静默）。
- 变体：`combineAsVariants` 若在旧版本不可用，插件退化为两个独立组件 `ic-<object> / line`、`ic-<object> / fill`，并在画布上留一行说明。

## 4. 验证方式与已知限制

本机没有 Figma 客户端与插件对端（详见仓库 `REVIEW.md` 第 3 节的 MCP 探测证据），**插件未在真实 Figma 内实跑**。
为证明逻辑跑得通，`scripts/figma-plugin-mock.cjs` 用自写的最小 Figma API mock 在 node 里真实执行 `code.js` 并断言页面结构，
末行输出：

```text
PLUGIN MOCK OK (pages=1 frames=5 grid=24x24+20x20 guides=4 shapes=4 icons=20 checklist=15)
```

mock 能证明的：调用序列、节点层级与命名、尺寸/圆角/描边属性、组件集与变体数量、清单条目数。
mock 不能证明的：真实 Figma 的渲染效果、字体度量、`combineAsVariants` 的版本差异、导出预设行为——这些需要在装有 Figma 的机器上目视确认。

复跑：

```bash
node --check figma-plugin/code.js
node scripts/figma-plugin-mock.cjs
```
