import { expect, test, type Page } from "@playwright/test";

/**
 * 真实浏览器回归：几何、滚动、伸缩、键盘。
 *
 * 这些用例只在真实引擎上有意义：jsdom 没有布局引擎，`scrollHeight` 恒为 0，
 * 覆盖层错位、`min-height:100%`、内容变短不收回这类缺陷在单元测试里是隐形的。
 */

interface ProbeOptions {
	value?: string;
	/** 追加到探针宿主的内联样式（覆盖文本、高度、resize 等） */
	css?: string;
	attrs?: Record<string, string>;
}

/** 在页面里挂一个探针编辑器：固定定位、320px 宽，避免受 demo 布局影响。 */
async function mountProbe(page: Page, options: ProbeOptions = {}) {
	await page.evaluate((opts) => {
		for (const old of document.querySelectorAll("pd-editor[data-probe]")) old.remove();
		const el = document.createElement("pd-editor") as HTMLElement & { value: string };
		el.setAttribute("data-probe", "");
		el.style.cssText =
			"position:fixed;left:24px;top:24px;width:320px;" +
			"--pd-font-size:14px;--pd-line-height:20px;" +
			(opts.css ?? "");
		for (const [name, value] of Object.entries(opts.attrs ?? {})) {
			el.setAttribute(name, value);
		}
		el.value = opts.value ?? "";
		document.body.appendChild(el);
	}, options);
	const probe = page.locator("pd-editor[data-probe]");
	await expect
		.poll(() => probe.evaluate((el) => Boolean((el as unknown as { editor: unknown }).editor)))
		.toBe(true);
	return probe;
}

/** 把焦点与光标放到确定位置（测的是输入行为，不是焦点语义）。 */
async function focusProbe(page: Page, selection?: [number, number]) {
	await page.evaluate((sel) => {
		const el = document.querySelector("pd-editor[data-probe]") as HTMLElement & {
			editor?: { focus(): void; setSelection(start: number, end?: number): void };
		};
		el.editor?.focus();
		if (sel) el.editor?.setSelection(sel[0], sel[1]);
	}, selection);
}

const readValue = (page: Page) =>
	page.evaluate(
		() =>
			(document.querySelector("pd-editor[data-probe]") as HTMLElement & { value: string })
				.value,
	);

test.beforeEach(async ({ page }) => {
	await page.goto("/");
	await page.waitForFunction(
		() => typeof (globalThis as unknown as { __pdSelfTest?: unknown }).__pdSelfTest === "function",
	);
});

test("demo 几何自检没有失败项", async ({ page }) => {
	const report = await page.evaluate(() =>
		(globalThis as unknown as { __pdSelfTest: () => Promise<string> }).__pdSelfTest(),
	);
	const lines = report.split("\n").filter(Boolean);
	const failures = lines.filter((line) => line.startsWith("✗"));
	// 失败时把整份报告打出来，避免只看到一条空数组断言
	expect(failures, report).toEqual([]);
	expect(lines.length).toBeGreaterThan(15);
});

test("中间光标输入不被推到末尾", async ({ page }) => {
	const probe = await mountProbe(page, { value: "hello" });
	await focusProbe(page, [2, 2]);
	await page.keyboard.type("X");
	expect(await readValue(page)).toBe("heXllo");
	expect(await probe.evaluate((el) => el.getSelection())).toEqual({ start: 3, end: 3 });
});

test("同值回写不移动光标", async ({ page }) => {
	const probe = await mountProbe(page, { value: "hello" });
	await focusProbe(page, [2, 2]);
	await probe.evaluate((el) => {
		const editor = (el as unknown as { value: string });
		editor.value = "hello";
	});
	expect(await probe.evaluate((el) => el.getSelection())).toEqual({ start: 2, end: 2 });
});

test("Tab 缩进；Escape 后下一次 Tab 移焦", async ({ page }) => {
	const probe = await mountProbe(page, { value: "a: 1" });
	await focusProbe(page, [4, 4]);

	await page.keyboard.press("Tab");
	expect(await readValue(page)).toBe("a: 1  ");

	await page.keyboard.press("Escape");
	await page.keyboard.press("Tab");
	expect(await readValue(page)).toBe("a: 1  ");
	const stillFocused = await probe.evaluate((el) =>
		(el as unknown as { shadowRoot: ShadowRoot; textarea: HTMLTextAreaElement }).shadowRoot
			.activeElement ===
		(el as unknown as { textarea: HTMLTextAreaElement }).textarea,
	);
	expect(stillFocused).toBe(false);
});

test("Cmd/Ctrl+Enter 到达宿主且不换行", async ({ page }) => {
	const probe = await mountProbe(page, { value: "a: 1" });
	await probe.evaluate((el) => {
		(globalThis as unknown as { __hostKeys: number }).__hostKeys = 0;
		el.addEventListener("keydown", (event) => {
			const key = event as KeyboardEvent;
			if ((key.ctrlKey || key.metaKey) && key.key === "Enter") {
				(globalThis as unknown as { __hostKeys: number }).__hostKeys += 1;
			}
		});
	});
	await focusProbe(page, [4, 4]);
	await page.keyboard.press("ControlOrMeta+Enter");
	expect(
		await page.evaluate(() => (globalThis as unknown as { __hostKeys: number }).__hostKeys),
	).toBe(1);
	expect(await readValue(page)).toBe("a: 1");
});

test("undo / redo 走编辑器自己的历史栈", async ({ page }) => {
	await mountProbe(page, { value: "" });
	await focusProbe(page);
	await page.keyboard.type("abc");
	await page.keyboard.press("ControlOrMeta+z");
	expect(await readValue(page)).toBe("");
	await page.keyboard.press("ControlOrMeta+y");
	expect(await readValue(page)).toBe("abc");
});

test("固定高度：短内容铺满输入区", async ({ page }) => {
	const probe = await mountProbe(page, { value: "a: 1", css: "height:100px" });
	const heights = await probe.evaluate((el) => {
		const host = el.getBoundingClientRect().height;
		const editor = (el as unknown as { textarea: HTMLTextAreaElement }).textarea;
		return { host, textarea: editor.clientHeight };
	});
	expect(heights.host).toBeGreaterThan(90);
	expect(heights.textarea).toBeGreaterThan(90);
});

test("max-height：删短内容后自动收回", async ({ page }) => {
	const probe = await mountProbe(page, {
		value: Array.from({ length: 24 }, (_, i) => `k${i}: v`).join("\n"),
		css: "max-height:100px",
	});
	const tall = await probe.evaluate((el) => el.getBoundingClientRect().height);
	expect(tall).toBeGreaterThan(90);

	await probe.evaluate((el) => {
		(el as unknown as { value: string }).value = "a: 1";
	});
	await expect
		.poll(() => probe.evaluate((el) => el.getBoundingClientRect().height))
		.toBeLessThan(tall - 10);
});

test("内滚状态下高亮层与输入层滚动同步", async ({ page }) => {
	const probe = await mountProbe(page, {
		value: Array.from({ length: 40 }, (_, i) => `k${i}: v`).join("\n"),
		css: "height:140px",
	});
	const synced = await probe.evaluate(async (el) => {
		const shadow = (el as unknown as { shadowRoot: ShadowRoot }).shadowRoot;
		const ta = (el as unknown as { textarea: HTMLTextAreaElement }).textarea;
		const pre = shadow.querySelector("pre.pd-highlight") as HTMLElement;
		ta.scrollTop = 120;
		ta.dispatchEvent(new Event("scroll"));
		await new Promise(requestAnimationFrame);
		return { textarea: ta.scrollTop, highlight: pre.scrollTop };
	});
	expect(synced.textarea).toBeGreaterThan(0);
	expect(Math.abs(synced.textarea - synced.highlight)).toBeLessThanOrEqual(1);
});

test("getContentHeight 在内滚短内容时也先刷新再测量", async ({ page }) => {
	const probe = await mountProbe(page, {
		value: Array.from({ length: 20 }, (_, i) => `k${i}: v`).join("\n"),
		css: "max-height:100px",
	});
	const measured = await probe.evaluate((el) => {
		(el as unknown as { value: string }).value = "a: 1";
		// 不调用 refreshLayout，也不等下一帧：公开 API 自己负责同步重判。
		return (el as unknown as { getContentHeight(): number }).getContentHeight();
	});
	expect(measured).toBeLessThan(40);
});

test("placeholder 颜色变量与透明度变量各自生效", async ({ page }) => {
	const probe = await mountProbe(page, {
		value: "",
		css: "--pd-placeholder-color:#757575;--pd-placeholder-opacity:1",
		attrs: { placeholder: "写点什么" },
	});
	const style = await probe.evaluate((el) => {
		const shadow = (el as unknown as { shadowRoot: ShadowRoot }).shadowRoot;
		const layer = shadow.querySelector(".pd-placeholder") as HTMLElement;
		const computed = getComputedStyle(layer);
		return { color: computed.color, opacity: computed.opacity };
	});
	expect(style.color).toBe("rgb(117, 117, 117)");
	expect(style.opacity).toBe("1");
});

test("手动拖拽（CSS resize）后输入区跟随", async ({ page }) => {
	const probe = await mountProbe(page, {
		value: "a: 1",
		css: "height:62px;resize:vertical;overflow:hidden;border:1px solid #888;",
	});
	const box = await probe.boundingBox();
	expect(box).not.toBeNull();
	const start = box as NonNullable<typeof box>;
	await page.mouse.move(start.x + start.width - 3, start.y + start.height - 3);
	await page.mouse.down();
	await page.mouse.move(start.x + start.width - 3, start.y + start.height + 78, {
		steps: 8,
	});
	await page.mouse.up();
	await expect
		.poll(() =>
			probe.evaluate(
				(el) => (el as unknown as { textarea: HTMLTextAreaElement }).textarea.clientHeight,
			),
		)
		.toBeGreaterThan(100);
});
