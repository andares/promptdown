# @andares/pdeditor — 开发期变更（未发布）

> 条目只写**用户/集成方能看到**的行为；版本号在 `pnpm release-editor` 时才确定，这里不写。
> 发布脚本会把本文件归档到 `CHANGELOG.md` 并删除它。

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
