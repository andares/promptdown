# @andares/pdeditor — 开发期变更（未发布）

> 条目只写**用户/集成方能看到**的行为；版本号在 `pnpm release-editor` 时才确定，这里不写。
> 发布脚本会把本文件归档到 `CHANGELOG.md` 并删除它。

- **初始值也受长度上限约束**：构造编辑器时传入的 `value` 现在与后续输入、粘贴、插件和程序化写入一样经过 `maxLength`；custom element 挂载前的 `value` attribute 也会同步为截断后的实际值。
- **程序化更新不再混入旧撤销快照**：`update({value})` 会取消更新前输入尚未落栈的 debounce history，之后的 undo 不会回到更新前的文本。
- **测高 API 自己先刷新**：`getContentHeight()` 现在先同步重判布局模式，内滚状态下刚删短内容也会直接返回真实内容高度，不再要求调用方额外等待一帧或手动刷新才能得到正确值。
- **表单值与编辑器实际值一致**：`maxLength` 截断后，`ElementInternals.setFormValue` 收到的是截断后的最终值，而不是未截断的输入原文。
