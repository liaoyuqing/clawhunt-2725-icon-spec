# 在 Figma 里复刻「09 图标规范」页面（目标 10 分钟）

本目录交付的是一套**可直接导入 Figma 的图标资产 + 页面结构说明书**。
20 个正确 SVG（`../icons/`）、10 个错误版 SVG（`../icons/wrong/`）已经把全部几何规则固化在路径数据里，
Figma 端只需要「导入 → 建组件集 → 摆对照卡」三步，不需要重新画任何一个图标。

> 说明：本单执行环境里 Figma 桌面版未运行、WebSocket 中继 3055 上没有插件对端，MCP 无法驱动画布
> （探测原始证据见 `../REVIEW.md`「Figma MCP 探测结果」）。因此下面的 UI 操作路径是**常规桌面版操作说明**，
> 不是在本单环境里跑通的截图；能在本仓库里被脚本验证的部分（SVG 契约、网格/线宽/圆角、正误对照）都有实测日志。

---

## 1. 页面与 Frame 结构（照此建，名字直接用）

| 层级 | 名称 | 类型 | 尺寸 | 内容 | 建议坐标 |
| --- | --- | --- | --- | --- | --- |
| Page | `09 图标规范` | Page | — | 本规范全部区块 | — |
| Frame | `grid/template-24` | Frame | 240 × 240 | 24×24 画板、四周 2 px 内边距（20×20 有效区）、中心十字、4 px 参考线 | (0, 0) |
| Frame | `grid/key-shapes` | Frame | 240 × 80 | 四种关键形状：ø20 圆 / 18 方 / 20×16 / 16×20 | (0, 280) |
| Frame | `grid/stroke-corner` | Frame | 240 × 80 | 1.5 px 线宽、round 端点与拐角、外轮廓 r = 2 标注 | (0, 400) |
| Component Set | `ic / base` | Component Set | 24 × 24（每个变体） | 20 个变体 = 10 概念 × Style{line, fill} | (0, 520) |
| Frame ×10 | `compare/01-company` … `compare/10-setting` | Frame | 360 × 140 | 每概念一张正误对照卡：正确 line + 正确 fill + 错误版 + 违规说明 | (320, 520) 起，两列排 |
| Frame ×3 | `doc/metaphor`、`doc/naming`、`doc/checklist` | Frame | A4 宽 794 | 概念→隐喻表、命名规则表（13 例）、导出检查清单（15 项 C01–C15） | (1000, 520) 起 |

对应关系：`grid/*` 三块覆盖 **AC1**，`compare/*` 十块覆盖 **AC2**，`doc/naming` + `doc/checklist` 覆盖 **AC3**，
`ic / base` 的变体文件名规则与 SVG 同名，导出即 **AC4** 的 `ic-对象-风格.svg`。

---

## 2. 导入 20 个 SVG（约 3 分钟）

**方式 A：一次拖入（推荐）**

1. Figma 桌面版打开目标文件，新建页面并重命名为 `09 图标规范`。
2. 在访达 / 资源管理器里进入 `icons/`，框选 `ic-*-line.svg` 与 `ic-*-fill.svg` 共 20 个文件，直接拖进画布。
3. Figma 会把每个 SVG 放成一个 24 × 24 的容器，内含 1 条矢量路径（对应检查组 C05「单路径」）。
4. 全部选中 → 在右侧面板对齐方式设为「顶端对齐 + 左对齐」，再 `Distribute vertical spacing` 设为 32，先排成一列便于改名。

**方式 B：粘贴源码**（只想补某一个时用）

1. 用编辑器打开 `icons/ic-company-line.svg`，全选 `<svg …</svg>` 复制。
2. 回到 Figma 画布按 `Ctrl/Cmd + V`，即按 `viewBox 0 0 24 24` 落成 24 × 24 的矢量。

**不要**用第三方「SVG 批量导入」插件：它们常顺手把 `stroke` 转成 `fill`、把 `currentColor` 写成固定色，
正好违反第 08 节导出契约（C03 / C04）。

---

## 3. 建组件集 `ic / base`（约 4 分钟）

1. 逐个选中导入的 20 个容器，按 `Ctrl/Cmd + Alt + K`（Windows：`Ctrl+Alt+K`）创建组件。
2. 按「对象 + 风格」给每个组件图层改名，**格式必须是 `ic/对象, Style=风格`**，例如：
   - 线性的企业图标 → `ic/company, Style=line`
   - 面性的企业图标 → `ic/company, Style=fill`
   逗号后的 `Style=line` 是 Figma 解析变体属性的写法：合并成组件集后会自动得到一个名为 `Style`、值为 `line` / `fill` 的属性。
3. 框选这 20 个组件 → 右键 → `Create component set`（或 `Ctrl/Cmd + Alt + G`）。
4. 把生成的组件集 Frame 改名为 `ic / base`；把里面的 `Style` 属性默认值设为 `line`（线性是默认态）。
5. 组件描述（右键 → `Add description`）写：`24×24 · 1.5 px · currentColor · ic-对象-风格`，方便交付时检索。
6. 需要给客户做「一键切换」时，把组件集包一层 Frame 命名 `ic / showcase`，摆 10 个实例，右侧面板即可切换 line / fill。

组件集建好后，面板里应看到：`Style` → `line`（10 个变体）/ `fill`（10 个变体），共 20 个变体；
每个变体的尺寸都必须是 24 × 24，且轮廓包围盒一致（第 04 节两态转换规则第 4 条）。

---

## 4. 本地变量：把 `currentColor` 变成可切换的主题色（约 1 分钟）

Figma 没有 `currentColor` 这个关键字，用**颜色变量 + 模式**等效实现，导出前再换回 `currentColor`：

1. 右侧面板 `Local variables` → `+` → 新建集合 `color`。
2. 新建变量 `icon`，类型 Color，两个模式：
   - `Light` → `#111318`
   - `Dark` → `#F2F4F7`
3. 选中 20 个变体，把路径的填充（fill 态）与描边（line 态）都绑定到变量 `color/icon`。
4. 切换画布模式即可看到两套主题下的图标；这一步等价于 SVG 里写 `currentColor`。

导出前把这些变量色换成 `currentColor`（Figma 导出的是固定色值，这是它和 SVG 契约的唯一缺口）。
在 `icons/` 目录下运行（PowerShell，Windows 自带）：

```powershell
Get-ChildItem *.svg | ForEach-Object {
  $p = $_.FullName
  (Get-Content $p -Raw) -replace '#[0-9A-Fa-f]{6}', 'currentColor' | Set-Content $p -NoNewline
}
```

然后用 `python scripts/check_svg.py` 复检：它会把「颜色不是 currentColor」「多了 transform」「多了分组」逐个指出来。

---

## 5. 导出预设（约 1 分钟）

选中组件集 `ic / base` → 右侧 `Export` → `+` → 选 `SVG`：

| 预设项 | 设置 | 原因 |
| --- | --- | --- |
| 格式 | SVG | 唯一交付格式 |
| `Include "id" attribute` | 关闭 | 避免 `id="p1"` 之类随机名污染文件 |
| 尺寸 | 1× = 24 px（源尺寸） | 16 / 20 / 32 px 由同一源缩放，源文件只存 24 px |
| 颜色 | 导出后按第 4 节替换为 `currentColor` | 保持可换主题 |
| 命名 | `ic-对象-风格.svg` | 与组件层级的 `ic/对象` + `Style=值` 一致 |
| 描边 | 保持 1.5 px，不勾选 outline / simplify | 勾了会把线宽改成面 |

若你的 Figma 版本在导出弹窗里出现 `Simplify stroke` 或 `Outline stroke` 类选项，保持**关闭**；
导出后随机抽一个文件看 `stroke-width` 是否仍是 `1.5`，再用 `python scripts/check_svg.py` 全量断言。

---

## 6. 摆 10 张正误对照卡（约 1 分钟）

每张卡尺寸 `360 × 140`，命名 `compare/NN-概念`（`01-company` … `10-setting`），内容三格：

1. 左格：实例 `ic/{概念}`，`Style = line`，下方文字 `正确 ic-<对象>-line.svg`；
2. 中格：同一实例切到 `Style = fill`，文字 `正确 ic-<对象>-fill.svg`；
3. 右格：把 `icons/wrong/` 里对应文件拖进来（24 × 24），文字 `错误 <文件名>`；
4. 卡片底部一行红字写违规点，与 `../icons/wrong/manifest.json` 的 `rule` / `violation` 字段逐字一致。

10 张卡与错误版的对应关系（本仓库自检脚本也是按这张表断言的）：

| 卡片 | 错误文件 | 违规规则 |
| --- | --- | --- |
| 01 企业 | `icons/wrong/ic-company-line-wrong-corner.svg` | 外轮廓圆角半径 0（应为 2 px） |
| 02 个人 | `icons/wrong/ic-user-line-wrong-stroke.svg` | 线宽 1 px（应为 1.5 px） |
| 03 匹配 | `icons/wrong/ic-match-line-wrong-viewbox.svg` | `viewBox` 写成 `0 0 20 20` |
| 04 商机 | `icons/wrong/ic-deal-line-wrong-transform.svg` | 路径带 `transform` |
| 05 洽谈 | `icons/wrong/ic-chat-line-wrong-group.svg` | 用 `<g>` 包裹，路径未合并 |
| 06 保密 | `icons/wrong/ic-shield-fill-wrong-color.svg` | 写死 `#1F6FEB`，不用 `currentColor` |
| 07 标签 | `icons/wrong/ic-tag-line-wrong-padding.svg` | 图形铺满 0–24，吃掉 2 px 内边距 |
| 08 文档 | `icons/wrong/ic-doc-line-wrong-ghost.svg` | 线性态叠 12% 面性底，破坏两态规则 |
| 09 数据 | `icons/wrong/ic-stat-line-wrong-perspective.svg` | 等轴测立方体柱，违反正视无 3D |
| 10 设置 | `icons/wrong/Icon_Setting_Fill_Wrong.svg` | 大写 + 下划线 + 顺序错，违反命名规则 |

---

## 7. 10 分钟落地清单

| # | 动作 | 预计 | 判据 |
| --- | --- | --- | --- |
| 1 | 新建页面 `09 图标规范` | 20 s | 页面存在 |
| 2 | 拖入 20 个 SVG | 60 s | 20 个 24 × 24 矢量，每个 1 条路径 |
| 3 | 建 20 个组件并按 `ic/对象, Style=…` 改名 | 120 s | 图层名与文件名一一对应 |
| 4 | 合并为组件集 `ic / base` | 30 s | 面板出现 `Style: line / fill` |
| 5 | 建 `color/icon` 变量并绑定 | 60 s | 切模式颜色跟随 |
| 6 | 建 3 个 `grid/*` Frame 并放入本规范图形 | 120 s | AC1 三块齐 |
| 7 | 摆 10 张 `compare/*` 卡（含错误版） | 120 s | AC2 十组齐 |
| 8 | 拖入 3 张 `doc/*` 文档帧 | 60 s | AC3 两张表 + 清单 |
| 9 | 设导出预设 SVG 1× | 30 s | `Export` 面板 1 档 SVG |

`grid/*` 与 `doc/*` 帧里的图不需要手绘：把 `spec/icon-spec.html` 在浏览器打开，
对应的网格模板、四形状、线宽圆角三个 figure 可以直接截图贴入，或用 `spec/icon-spec.pdf` 的第 2–4 页（矢量 PDF）
在 Figma 里 `Place image` 放置后按需放大，不会糊。

---

## 8. 交付前自检（不依赖 Figma）

```bash
node scripts/build_icons.cjs      # 重建 20 + 10 个 SVG（几何参数即规范）
python scripts/check_svg.py       # AC4：viewBox / currentColor / 无 transform / 单路径 / 内边距 / 命名 / 错误版逐条成立
python scripts/check_spec.py      # AC1–AC3：网格模板、四形状、线宽圆角、10 组对照、清单 15 项、命名 13 例
```

末行应为 `SVG OK (icons=10 viewBox=10 currentColor=10 no_transform=10 wrong_pairs=10)` 与 `SPEC OK (checklist=15 naming=13 metaphors=10)`。
