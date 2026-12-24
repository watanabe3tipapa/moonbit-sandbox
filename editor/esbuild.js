const esbuild = require("esbuild");
const fs = require("fs");
const path = require("path");

fs.rmSync("./dist", { recursive: true, force: true });
fs.mkdirSync("./dist/icons", { recursive: true });

// Monaco 本体（index.js）と Monaco の editor.worker を dist 直下に出力する。
// Moonpad の Moonc Worker は moonpad-monaco バンドル内に Blob Worker として
// 内蔵しているため、個別ファイルのコピーは不要です（onig.wasm のみコピーします）。
esbuild.buildSync({
  entryPoints: [
    "./index.js",
    "./node_modules/monaco-editor-core/esm/vs/editor/editor.worker.js",
  ],
  bundle: true,
  minify: true,
  format: "esm",
  outdir: "./dist",
  entryNames: "[name]",
  loader: {
    ".ttf": "file",
    ".woff2": "file",
    ".woff": "file",
  },
});

fs.copyFileSync("./index.html", "./dist/index.html");
fs.copyFileSync(
  "./node_modules/@moonbit/moonpad-monaco/dist/onig.wasm",
  "./dist/onig.wasm",
);

// PWA 資産
fs.copyFileSync("./manifest.webmanifest", "./dist/manifest.webmanifest");
fs.copyFileSync("./sw.js", "./dist/sw.js");
for (const file of fs.readdirSync("./icons")) {
  fs.copyFileSync(path.join("./icons", file), path.join("./dist/icons", file));
}

console.log("Build complete: ./dist");
