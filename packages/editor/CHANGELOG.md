# Changelog — @andares/pdeditor

> 独立版本线（与主包 `@andares/promptdown` / 语义核心 `@andares/pdfoundation` 的版本号无关）。
> **开发期条目写 `packages/editor/CHANGELOG.dev.md`**（不写版本号，条目格式 `- **要点**：说明`）；
> `pnpm release-editor` 在 bump 后自动归档为本文件最新章节（`## X.Y.Z (YYYY-MM-DD)`，最新在前）并删除 dev 文件。
> 本文件自 0.4.1 起按发布纪律维护；更早版本依据 npm 元数据与 git 历史补录。

## 0.5.2 (2026-12-09)

- **初始值也受长度上限约束**：构造编辑器时传入的 `value` 现在与后续输入、粘贴、插件和程序化写入一样经过 `maxLength`；custom element 挂载前的 `value` attribute 也会同步为截断后的实际值。
- **程序化更新不再混入旧撤销快照**：`update({value})` 会取消更新前输入尚未落栈的 debounce history，之后的 undo 不会回到更新前的文本。
- **测高 API 自己先刷新**：`getContentHeight()` 现在先同步重判布局模式，内滚状态下刚删短内容也会直接返回真实内容高度，不再要求调用方额外等待一帧或手动刷新才能得到正确值。
- **表单值与编辑器实际值一致**：`maxLength` 截断后，`ElementInternals.setFormValue` 收到的是截断后的最终值，而不是未截断的输入原文。

## 0.5.1 (2026-12-08)

- **受控回写不再丢光标**：`<pd-editor>` 的 `value` property / attribute 与 React `value` 在规范化后同值时不再走 `setValue`——Solid `prop:value`、React 受控重渲染不再把光标推到末尾或清空撤销历史；真正不同的外部值仍按程序化回填（默认重置历史）。
- **长度上限覆盖所有写值路径**：Enter 续行、Tab/Shift+Tab、多行选区、undo/redo、`setValue`、`update({value})`、`insertText` 统一受 `maxlength` 约束，插件不再能绕过原生限制。
- **确定高度下输入区真的铺满**：固定 `height`、手动拖拽、`max-height` 封顶时，内部 textarea 填满可用区域，短内容不再只剩第一行可点。
- **内容变短会收回**：进入内滚状态后删短内容，即使宿主像素尺寸没变也会在下一帧退回 auto-grow（此前会卡在旧高度）。
- **新增 `refreshLayout()` / `getContentHeight()`**（core / element 同名）：宿主切回 `auto` 后可同步测内容高度，实现“先测高再封顶”的伸缩算法；内滚状态下仍返回内容总高。
- **`styles` 可在元素与 React 包装上传**：`el.styles = { padding: "10px 12px" }` 与工厂 `styles` 同义，padding 由核心统一应用到高亮层/输入层；README/skill 补了 core / element / React 的支持矩阵，删掉“所有工厂选项在元素上同义”的过度承诺。
- **元素 `setValue(v, { resetHistory })`**：与核心/文档一致，可选择保留撤销历史。
- **新增 `--pd-placeholder-color`**：占位符颜色与 `--pd-placeholder-opacity` 解耦，便于精确复刻原生 placeholder 观感。
- **真实浏览器回归**：新增 `pnpm test:browser`（Playwright，Chromium / Firefox / WebKit 三个 project），覆盖固定高度、手动拖拽、删短收回、内滚同步、同值回写、Tab/Escape/undo/Ctrl+Enter 等几何与键盘契约；demo 的页面自检同步扩展并暴露给测试复用。
- **修复 demo 构建脚本**：内联 JS 改用 replacer 函数注入，避免压缩产物里的 `$&` 被 `String.replace` 当替换模式展开（曾导致 `demo-dist/index.html` 语法错误、整页白屏）。

## 0.5.0 (2026-10-18)

- **低 UI 引擎（替换 Yace）**：自研 overlay 引擎，移除对 yace 的依赖；不再改写挂载点内联样式，字体/字号/颜色默认 inherit，只有 `line-height:1.5` 为温和默认值。
- **任意高度**：auto-grow（pre 在文档流）与内滚模式（宿主 `height` / `max-height`）自动切换；`scrollbar-gutter: stable` 保证两层宽度一致；`scroll` 事件同步高亮层/行号层；`ResizeObserver` 处理宿主尺寸与显示切换。
- **可访问性**：覆盖层（高亮 / 行号 / placeholder）全部 `aria-hidden`；label/describedby 转发；焦点环（CSS 变量可关）；`Tab` 可配（`indent` / `focus`，indent 下 `Escape` 释放下一次 Tab）；placeholder 覆盖层（原生 placeholder 透明问题）。
- **编辑行为**：`setValue` 默认重置撤销历史（消除程序化回填后的撤销洞）；撤销栈空也吃掉 Ctrl+Z/Ctrl+Y（不落到原生撤销）；组合期屏蔽撤销；`historyLimit` / `historyDebounce` 可配；公开 `undo/redo/insertText/getSelection/setSelection`；`onValueChange` 在撤销/重做时也触发；CRLF/CR 归一为 LF。
- **新选项**：`placeholder` / `readOnly` / `disabled` / `maxLength` / `spellcheck` / `tabBehavior` / `historyLimit` / `historyDebounce` / `highlightThreshold` / `ariaLabel` / `ariaLabelledby` / `ariaDescribedby` / `dir`；`EditorLang` 允许自定义字符串（BYO highlighter）。
- **`<pd-editor>` 自定义元素**：`definePdEditor()`（SSR 安全）+ `/element` / `/element/auto` 入口；shadow 默认、`shadow="false"` light DOM；属性/property/事件（`pd-input`/`pd-change`/`pd-focus`/`pd-blur`/`pd-language-change`/`pd-ready`，均 composed）；parts（root/highlight/input/gutter/placeholder/container）；form-associated（`name`/`reset`/`disabled`）。
- **主题**：CSS 变量表（排版/光标/placeholder/行号/pd token/Prism token/焦点环/禁用）；默认 token 用 `currentColor` 派生（`color-mix`，不支持时退回透明度）；light 模式一次性注入 scoped 默认主题。
- **React 包装**：`@andares/pdeditor/react`（optional peer `react>=17`）；property 赋值（避开 React 18 自定义元素字符串化）、受控/非受控、`onValueChange`/`onReady` 事件桥接、SSR 安全（layout effect 注册）。
- **性能**：输入热路径不再读 textarea 布局（移除每键强制布局），2000 行 / 31k 字单次输入约 10–13 ms；超过 `highlightThreshold` 降级纯文本，避免超大文档卡顿。
- **一致性**：pd tokenizer 复用 foundation 的 `splitInlineCode` / `matchKeyValue` / `findKeyValueSeparator`，删除 `inline.ts` 副本；`-\t`（非 item）与 `//!pd` 严格整行对齐核心；主入口也导出 `highlightPd`（避免同时引两入口带两份核心）。
- **Demo**：重做为单文件 `demo-dist/index.html`（esbuild IIFE 内联，file:// 双击可用）；含低 UI 聊天框/侧栏/衬线嵌入、基础工具栏 UI（格式化/转换/语言/复制/清空/计数/撤销重做）、框架用法、浏览器几何自检（对齐/滚动/placeholder/aria/行号）。
- **移动端**：`inputmode` / `enterkeyhint` 转发到内部 textarea；README 补充 iOS 聚焦缩放的 `--pd-font-size` 建议。
- **测试**：53 → 82 用例（工厂低 UI 契约、元素、React、demo 冒烟、bundle-guard 覆盖五入口）；build 增加 element / element-auto / react 产物与 d.ts。

## 0.4.1 (2026-08-20)

- **依赖修正**：`@andares/pdfoundation` 从 peerDependencies 归位 **dependencies**——产物直接外部 import（vite external）的运行时依赖必须自动安装；旧声明下消费方 `npm i @andares/pdeditor` 不会带上 foundation，import 报 `ERR_MODULE_NOT_FOUND`

## 0.4.0 (2026-08-20)

- **peer 范围同步**：`@andares/pdfoundation` peer 由 `^0.1.0` 更新为 `^0.9.1`（跟随 foundation 与主包同号发布后的实际版本）

## 0.3.0 (2026-08-20)

- **语义 API re-export 首次发布**：两个入口均导出 `format` / `jsonToPdText` / `pdToJsonText`（re-export `@andares/pdfoundation`，vite external、产物零体积）；`/pd` 入口另含自研 `highlightPd`
- 声明 peer `@andares/pdfoundation: ^0.1.0`

## 0.2.1 (2026-08-20)

- 重发版本（dist 产物与 0.2.0 一致，仅版本号递增）

## 0.2.0 (2026-08-20)

- **首次发布到 npm**
- **双入口**：`@andares/pdeditor`（全量，含 Prism）/ `@andares/pdeditor/pd`（pd-only 精简，~17 kB）——选择入口即完成裁剪
- 自包含产物：yace / es-toolkit / Prism 全部内联（零运行时依赖）；`sideEffects: false`

## 0.1.0 (2026-08-19，未发布)

- 组件包首版（本地开发，未上 npm）：基于 Yace 的 headless 提示词输入框——pd/md/xml/json/yaml 高亮、Tab 缩进、回车续行、撤销重做（防抖合并）、中文 IME 组合期渲染
