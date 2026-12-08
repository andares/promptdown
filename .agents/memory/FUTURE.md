# 远期与延期

> 每条必须写清：是什么、为什么等、什么条件会把它拉回来（触发条件）。
> 被采纳的条目移入 `specs/PLAN.md`，这里留一行指针。

## F1 — WebKit 真实浏览器证据尚未取得

- **是什么**：`packages/editor` 的三引擎浏览器回归（`test:browser`）目前只有 Chromium 与 Firefox 是绿的；WebKit 在本机无法启动，缺 `libgtk-4-1` 与 `libgstreamer-plugins-bad1.0-0` 等系统库，而安装它们需要 `sudo apt-get`（用户 2026-12-08 决定暂不安装）。
- **为什么等**：这是宿主环境的软件包安装，不属于仓库内可完成的改动；同时不能把“未运行”记成“通过”，所以文档与记录里都按待验写。
- **触发条件**：任一条成立时拉回来——① 有人在本机执行 `sudo pnpm exec playwright install-deps webkit`；② 仓库进入有 WebKit 运行环境的 CI；③ 发布说明需要声称“三引擎已验证”。
- **完成判据**：`pnpm --filter @andares/pdeditor test:browser --project=webkit` 12 项全绿，并把结论写回 `AGENTS.md` §Web 输入框组件 与本文件对应条目。
