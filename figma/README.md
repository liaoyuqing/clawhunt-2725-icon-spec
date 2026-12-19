# figma/ — 真实建好的「09 图标规范」页面（.fig 源文件 + 可复现插件）

`icon-spec-2725.fig` 是在 **Figma 桌面版** 里用本仓库 `figma-plugin/` 运行后，通过 `File → Save local copy…` 导出的真实源文件（375,996 字节，SHA-256 `d82ada1af29db9d339ed59fe2d6c765426a22a8de0eaa2fab62839950f6bafb4`）。
在 Figma 桌面版中用 `File → Open`（或直接把 .fig 拖进窗口）打开即可查看完整页面，无需登录拥有者账号。

## 页面内容（实测，来自 docs/checks/figma-real-run.json）

页面名：`09 图标规范`（唯一页面），共 18 个顶层 Frame：

| 层 | Frame / 组件集 | 尺寸 | 坐标 | 内容 |
| --- | --- | --- | --- | --- |
| AC1 | `grid/template-24` | 360×356 | (0, 0) | 24 px 画板 10× 示意（240 px）：四周 2 px 内边距、20×20 有效区、4 px 栅格参考线、中心十字 |
| AC1 | `grid/key-shapes` | 360×200 | (0, 360) | 4 种关键形状：ø20 圆、18 方、20×16、16×20，带尺寸与面积标注 |
| AC1 | `grid/stroke-corner` | 360×220 | (0, 580) | 1.5 px 线宽（4× 示意，stroke 6 px）、round cap / round join、外圆角 r = 2 px 标注 |
| AC2 | `ic-对象 组件集 · 10 × Style=line\|fill` | 360×700 | (0, 820) | 10 个组件集：`ic-company` … `ic-setting`，每个含 `Style=line` / `Style=fill` 两个变体（共 20 个变体） |
| AC2 | `compare/01-company` … `compare/10-setting` | 620×162 | (420/1060, 820 起，两列 ×5 行) | 每概念一张正误对照卡：正确 line、正确 fill、错误版、违规点说明（含错误版文件名与违规原因） |
| AC3 | `doc/metaphor · 概念→隐喻` | 900×460 | (1720, 820) | 10 行概念 → 图形隐喻对照表 |
| AC3 | `doc/naming · 命名规则表` | 900×480 | (1720, 1310) | 13 行命名规则示例 |
| AC3 | `doc/checklist · 导出检查清单` | 900×560 | (1720, 1820) | 15 项 C01–C15 导出检查清单 |
| AC1/AC4 | `doc/line-rules · 线宽与导出硬约束` | 900×170 | (1720, 2410) | C06 线宽、C07 圆角、C19 视角三条硬约束 |

插件运行记录见 `../docs/checks/figma-real-run.json`（18 frames / 10 sets / 20 variants / 10 compare cards / errors 为空）。

## 如何复现（在新空白设计文件中运行插件）

1. 打开 Figma 桌面版，新建一个空白设计文件（`New file → New Design file`）。
2. `Plugins → Development → Import plugin from manifest…`，选 `figma-plugin/manifest.json`。
3. 运行 `Icon Spec Builder (2725)`；插件会把当前页面命名为 `09 图标规范`、清空该页后重新建出上表全部内容。
4. `File → Save local copy…` 即可导出 .fig。

插件不联网（manifest 未申请 `networkAccess`，源码无 fetch/XHR）；图标路径与 `icons/` 同源，颜色在 Figma 内用品牌色 `#111318` 渲染（Figma 无 currentColor 关键字，SVG 文件仍保持 currentColor 契约）；字体按 Noto Sans SC → Source Han Sans CN → Microsoft YaHei → PingFang SC → Inter → Roboto → Arial 顺序取第一个可用，加载 Regular/Bold。

## 自检

```bash
node --check figma-plugin/code.js   # 语法 OK
python scripts/check_figma.py        # .fig 归档 + 实测记录 + 插件/清单断言
# -> FIGMA OK (page=09 图标规范 frames=18 sets=10 variants=20 cards=10 checklist=15 naming=13 metaphors=10)
```

旧版 12-13 探测时 Figma 未运行的 mock/探测记录已删除；12-19 已在本机 Figma 桌面版真实建页并导出 .fig，以上述结果为准。