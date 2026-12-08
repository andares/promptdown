import { defineConfig, devices } from "@playwright/test";

/**
 * 真实浏览器的几何/交互回归。
 *
 * jsdom 没有布局引擎：`scrollHeight` 恒为 0、`getBoundingClientRect()` 全是零，
 * 覆盖层对齐与 auto-grow 这类问题在单元测试里根本不可见。所以几何契约一律
 * 跑在三个真实引擎上，缺任何一个都不算通过。
 *
 * 测试页是 `demo-dist/index.html`（单文件、自包含），先由 `build:demo` 生成；
 * `test:browser` 脚本负责先构建，避免拿旧产物当证据。
 */
const PORT = Number(process.env.PD_BROWSER_PORT ?? 5199);

export default defineConfig({
	testDir: "test/browser",
	testMatch: /.*\.spec\.ts$/,
	fullyParallel: true,
	forbidOnly: Boolean(process.env.CI),
	retries: 0,
	reporter: [["list"]],
	use: {
		baseURL: `http://127.0.0.1:${PORT}`,
	},
	webServer: {
		command: `node test/browser/server.mjs ${PORT}`,
		url: `http://127.0.0.1:${PORT}/`,
		reuseExistingServer: !process.env.CI,
		timeout: 20_000,
	},
	projects: [
		{ name: "chromium", use: { ...devices["Desktop Chrome"] } },
		{ name: "firefox", use: { ...devices["Desktop Firefox"] } },
		{ name: "webkit", use: { ...devices["Desktop Safari"] } },
	],
});
