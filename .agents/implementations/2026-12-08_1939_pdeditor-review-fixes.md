# 2026-12-08T19:39+08:00 — Third-party review fixes: initial maxLength, history cancellation, synchronous measurement, form value

A third-party review of the pdeditor embedding round found four unfulfilled value/layout contracts in the library plus two integration/documentation issues in pi-toolkits. The library fixes in this record are in the promptdown working tree only; they are **not** part of the already published `@andares/pdeditor@0.5.1` tarball.

## Reproduced before fixing

- `createPdEditor(..., { value: "123456", maxLength: 4 })` returned and displayed all six characters: the initial value never passed through the new `bounded()` helper.
- User input `ab` → `update({ value: "PROGRAM" })` → wait for the old debounce → user input `NEW` → undo produced `ab` instead of `PROGRAM`: `update({value})` reset the stacks without cancelling the pending history snapshot.
- In Chromium, an editor capped at 100px changed from 20 lines to one line: an immediate `getContentHeight()` returned 100; only an explicit `refreshLayout()` or a later frame returned 20.
- A custom element with `maxLength = 4` exposed `el.value === "1234"` after assignment of `123456`, but `ElementInternals.setFormValue` had received `123456`: the element's private value was not resynchronized after core truncation.

## Library changes

- `core.ts`: added shared `clampValue()` and applied it to the initial value as well as all later `bounded()` writes.
- `core.ts`: `update({value})` now cancels `debouncedCommit` before resetting history.
- `core.ts`: `getContentHeight()` now synchronously re-evaluates layout before reading `pre.scrollHeight`; callers no longer need to know about the scroll-mode transition.
- `element.ts`: both connected mounting and later `setValue` resynchronize `_value` from the core's final value before `setFormValue`.
- Tests: vitest 99 → 102; browser cases 11 → 12. New cases cover initial truncation, pending-history cancellation, form-value consistency, and immediate short-content measurement.

## Integration review fixes (recorded here for the cross-repo round)

- pi-toolkits CSS now sets `--pd-placeholder-color: #757575` and `--pd-placeholder-opacity: 1` on both review and UAT bundles. Before this, the note placeholder measured `rgb(43,26,36) / 0.5` instead of the native grey.
- The spec verification note was moved out of the `ask` section and into the `spec` section of pi-toolkits' AGENTS.md.
- Browser coverage grew from 7 to 11 cases: full PD Enter/Tab/Escape behavior, IME save-boundary value, composer 220px cap + blur collapse + 700px/reduced-motion, and UAT debounce + Continue flushing.

## Evidence after fixes

```text
pnpm build:all && pnpm typecheck:all && pnpm test:all
  foundation 180 / editor 102 / main 29 — all green
pnpm --filter @andares/pdeditor test:browser --project=chromium --project=firefox
  24 passed (12 + 12)
pi-toolkits: pnpm typecheck && pnpm test && pnpm ui:typecheck && pnpm ui:build
  70 files / 1201 tests — all green
pi-toolkits: pnpm --filter @andares/pi-toolkits-ui test:browser
  11 passed in Chromium
pi -p --no-extensions -e ./src/index.ts --tools '' 'Reply with exactly: OK'
  OK
```

WebKit remains unverified on this host for the environmental reason already recorded in `FUTURE.md` F1; it was not silently counted as passing. A new editor release is required before pi-toolkits can consume the four library fixes in this record; its currently installed package is still 0.5.1.
