# 架构与决策

> 分层、版本基线、决策记录（背景 / 决定 / 后果 / 日期）与调研存档。一个事实一个家。

## 分层

- **入口层**：`AGENTS.md`（硬规则 + 计划 / 记忆索引）。索引入口指 `specs/PLAN.md`、`specs/<unit>.md` 与 `.agents/memory/`。
- **语义核心**：`packages/pdfoundation/`（零运行时依赖）——parser（lexer / parser / toJson / expand / types）+ format + pdtransform + jsonToPd + auto-detect。
- **主包**：`src/`（VSCode 扩展 `extension.ts` + 三个 CLI 入口 `cli.ts` / `compile-cli.ts` / `format-cli.ts`）；语义全部来自 foundation，主包只做壳层。
- **输入框组件**：`packages/editor/`（`@andares/pdeditor`），foundation 在 dependencies，打包时 external。
- **显示 / 消费端**：`docs/SPEC.md` 是语法唯一事实源；`syntaxes/pd.tmLanguage.json`、`skill/*/SKILL.md`、pdeditor 内部 tokenizer 为显示层，语义以 TS 核心为准。
- 目录树与逐文件职责不在此重写：见 `AGENTS.md#Architecture`（一个事实一个家）。

证据：`package.json` scripts、`packages/pdfoundation/package.json`、`packages/editor/package.json`、`.github/workflows/ci.yml`、AGENTS.md §Architecture（2026-12-06 读）。

## 版本基线（2026-12-06 实测）

| 包 | 版本 | 版本线 |
| --- | --- | --- |
| `promptdown`（主包） | 1.0.2 | `vX.Y.Z` tag |
| `@andares/pdfoundation` | 1.0.2 | 与主包同号绑定，同一个 tag 里先发 foundation 再发主包 |
| `@andares/pdeditor` | 0.5.0 | 独立版本线，tag `pdeditor-vX.Y.Z` |

来源：三个 `package.json` 的 `version` 字段，与 `.github/workflows/publish.yml` 的 tag 版本校验步骤。

## 决策记录

_还没有决策。_
