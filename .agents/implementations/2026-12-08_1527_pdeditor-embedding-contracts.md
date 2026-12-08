# 2026-12-08T15:27+08:00 — pdeditor 通用嵌入契约：受控回写、布局、样式传递与真实浏览器回归

把 `@andares/pdeditor` 从“demo 能用”收紧成“宿主可安全嵌入”：修掉受控框架回写会破坏光标/撤销的问题，补上确定高度下的铺满与删短收回，暴露 `refreshLayout()` / `getContentHeight()` 供宿主实现自己的伸缩算法，让 `styles` 能跨工厂/元素/React 传递，并把几何契约固化成 Chromium + Firefox 真实浏览器回归。

这一轮只覆盖通用组件（core / custom element / React 包装）。宿主侧的 Solid bridge 与 pi-toolkits 三页面接入是下一个仓库的工作，依赖本包发布后的版本。

## 问题（动手前实测，Chromium）

- `el.value = el.value`（受控框架的每键回显）：光标从位置 2 跳到末尾 5，撤销历史被清空。
- `height:100px` + 单行内容：宿主 100px，内部 textarea 只有 20px，下方 80px 点不进去。
- `max-height:100px` 从 20 行删到 1 行：仍停在 100px（`ResizeObserver` 只盯尺寸，盯不到内容变短）。
- 手动拖拽宿主 62px → 142px：内部仍是 60px。
- `maxlength=5` 且已满时按 Enter：插件写出 6 字符（`12345\n`），绕过原生限制。
- custom element 无 `styles` property，工厂的 `padding` 无法按文档方式交给元素。

## 改了什么

**`src/core.ts`**
- 新增单一边界 `bounded(value, selStart, selEnd)`：所有写值路径（原生 input、PD 插件、`setValue`、`update({value})`、undo/redo 快照）统一过长度限制与选区夹取。插件一旦返回补丁就 `preventDefault`，即使被上限压回原值也不让浏览器自己插入换行。
- 组合期（`isComposing`）不截断，避免打断输入法；提交在随后的 input 事件里做。
- `render()` 之后无条件 `scheduleLayout()`（rAF 合并），不再因为存在 `ResizeObserver` 就跳过——这是“内滚下删短能收回”的前提。
- 新增公开 `refreshLayout()` / `getContentHeight()`；后者取 `pre.scrollHeight`（含内部 padding、不含宿主 border，内滚时仍是内容总高）。
- `BASE_ROOT` 增加 `min-height:100%`：宿主有确定高度时内部铺满，auto 高度时按 CSS 规则退化为 auto，不影响 auto-grow。
- `BASE_PLACEHOLDER` 改用 `var(--pd-placeholder-color,inherit)`。

**`src/element.ts`**
- `setValue(v, {resetHistory})`：规范化后与当前值相等时只同步元素/表单状态，不调用核心 `setValue`；DOM 落后时只修 DOM。`value` attribute 回调也走这条路径。
- 新增 `styles` property（初始化 + `_syncOptions` 都传），`refreshLayout()` / `getContentHeight()` 透传，`_upgradeProperties` 与接口类型同步。

**`src/react.ts`**
- 转发 `styles` prop；受控分支改为总是赋值给元素（同值判断收敛到元素层，避免两处推断不一致）。

**demo / 构建**
- `demo/app.ts` 的页面自检从 10 项扩到 17 项：固定高度铺满、max-height 删短收回、手动拖拽跟随、同值回写、maxlength、placeholder 变量、`getContentHeight`；并暴露 `globalThis.__pdSelfTest` 给浏览器测试复用，避免演示与测试两套断言。
- **修掉 `scripts/build-demo.mjs` 的真 bug**：内联 JS 用 replacer 函数注入。压缩产物里出现 `$&&` 时，`String.replace` 会把它当替换模式展开成半段 HTML，导致 `demo-dist/index.html` 语法错误、整页白屏。这个 bug 是新代码触发、旧脚本埋下的。

**测试**
- vitest 82 → 99 用例：值边界（Enter/Tab/程序化/粘贴/组合输入）、同值回写（光标 + 撤销）、`setValue` 选项、CRLF 同值、`styles` 往返、布局 API、React 受控同值、元素 maxlength。
- 新增 Playwright 三 project（Chromium / Firefox / WebKit）+ 11 项浏览器用例（demo 自检、中间光标、同值回写、Tab/Escape、Cmd/Ctrl+Enter、undo/redo、固定高度、删短收回、滚动同步、placeholder、手动拖拽）。

## 证据

```text
pnpm typecheck:all   exit 0
pnpm test:all        foundation 180 / editor 99 / 主包 29，全绿
pnpm --filter @andares/pdeditor test:browser --project=chromium --project=firefox
                     22 passed（11 + 11）
pnpm --filter @andares/pdeditor build:demo
                     93.1 kB（内联 JS 79.6 kB），内联脚本 node --check 通过
```

**已知缺口（未完成，按待验记录）**：WebKit 在本机无法启动，缺 `libgtk-4-1` / `libgstreamer-plugins-bad1.0-0`，安装需要 `sudo apt-get`；用户 2026-12-08 决定暂不安装。因此“三引擎全绿”**尚未成立**，Chromium 与 Firefox 是实测通过，WebKit 是待验。登记在 `.agents/memory/FUTURE.md` F1，README 与 AGENTS 也按“缺引擎会失败而不是静默跳过”的口径写。

## 发布状态

改动已在本地提交，**未 push、未发布**。`@andares/pdeditor` 的独立版本线由用户执行 `pnpm release-editor patch` 发布；pi-toolkits 侧的接入必须等发布版可用后再进行。
