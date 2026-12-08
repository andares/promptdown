#!/usr/bin/env node
/**
 * 浏览器回归用的静态服务：只服务 `demo-dist/`。
 *
 * demo 是单文件产物（内联 IIFE，无外部 import），所以这里不需要打包器或
 * 开发服务器；`dist/` 的 ESM 产物带 `@andares/pdfoundation` 裸模块说明符，
 * 直接在浏览器里 import 会解析失败，不能拿来当测试页。
 *
 * 用法：`node test/browser/server.mjs [port]`
 */
import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const PORT = Number(process.argv[2] ?? process.env.PORT ?? 5199);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "demo-dist");

const TYPES = {
	".html": "text/html; charset=utf-8",
	".js": "text/javascript; charset=utf-8",
	".css": "text/css; charset=utf-8",
	".json": "application/json; charset=utf-8",
	".svg": "image/svg+xml",
};

const server = createServer((request, response) => {
	const url = new URL(request.url ?? "/", "http://127.0.0.1");
	const raw = url.pathname === "/" ? "/index.html" : url.pathname;
	const path = join(ROOT, normalize(decodeURIComponent(raw)));
	// 目录穿越防护：解析后的路径必须仍在 ROOT 内
	if (!path.startsWith(ROOT + sep) && path !== join(ROOT, "index.html")) {
		response.writeHead(403).end("forbidden");
		return;
	}
	let stats;
	try {
		stats = statSync(path);
	} catch {
		response.writeHead(404).end("not found");
		return;
	}
	if (!stats.isFile()) {
		response.writeHead(404).end("not found");
		return;
	}
	const ext = path.slice(path.lastIndexOf("."));
	response.writeHead(200, {
		"content-type": TYPES[ext] ?? "application/octet-stream",
		"cache-control": "no-store",
	});
	createReadStream(path).pipe(response);
});

server.listen(PORT, "127.0.0.1", () => {
	console.log(`demo server on http://127.0.0.1:${PORT} (root: ${ROOT})`);
});
