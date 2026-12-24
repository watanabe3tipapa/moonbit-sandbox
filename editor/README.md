# MoonBit Web Editor

**ブラウザの中の MoonBit 工房。書いて、コンパイルして、その場で実行する。**

MoonBit Web Editor は、MoonBit コードをブラウザだけで書いて、コンパイルして、実行できる軽量 Web エディタです。コンパイラ（Moonc / Wasm-GC）をブラウザ内に同梱し、サーバーへコードを送りません。エディタはコードを端末内の `localStorage` に自動保存し、PWA としてインストールすればオフラインでも開きます。現在の版は v1.1.1 です（タグ `editor-v1.1.1`）。

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](../LICENSE)
[![Version](https://img.shields.io/badge/version-v1.1.1-38bdf8.svg)](https://github.com/watanabe3tipapa/moonbit-sandbox/tree/editor-v1.1.1)
[![PWA](https://img.shields.io/badge/PWA-offline%20ready-38bdf8.svg)](https://moonbit-web-editor.vercel.app/)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-LP-38bdf8.svg)](https://watanabe3tipapa.github.io/moonbit-sandbox/)
[![GitHub issues](https://img.shields.io/github/issues/watanabe3tipapa/moonbit-sandbox.svg)](https://github.com/watanabe3tipapa/moonbit-sandbox/issues)

---

## 概要

MoonBit の公式パッケージ `@moonbit/moonpad-monaco` を薄く包み、**Monaco Editor** の上に MoonBit の開発体験（シンタックスハイライト、型診断、ブラウザ内コンパイル・実行、値トレーシング）を1画面に置いています。加えて Lean 4 チェックパネルで、MoonBit のサンプルに対応する Lean 命題を書き、外部の Lean Playground で証明を検証します。画面下部には「良いところと欠点（正直版）」をそのまま記載し、誇張しない自己評価を公開しています。

- エディタ: [https://moonbit-web-editor.vercel.app/](https://moonbit-web-editor.vercel.app/)
- LP（Toolchain Showcase）: [https://watanabe3tipapa.github.io/moonbit-sandbox/](https://watanabe3tipapa.github.io/moonbit-sandbox/)

## 機能

| 機能 | 内容 |
|---|---|
| ブラウザ内コンパイル・実行 | Moonc（Wasm-GC）がブラウザ内でコンパイルし、生成コードを実行します。`println` の出力を OUTPUT パネルに表示します |
| 型診断 | 実行時に型エラー・警告をエディタ内マーカーと出力に表示します（未使用変数の警告など） |
| 値トレーシング | 「トレース実行」で変数の値をエディタ内にインライン表示します（例: `total = 15 (5 hits)`） |
| Lean 4 チェック | MoonBit サンプルに対応する Lean 命題テンプレートを第2エディタに入れ、Lean Playground（外部）で証明を検証します。テンプレートの定義は lean4-tutorial の該当章ブロックを出典明示で取り込み、証明例を追記しています（FizzBuzz のみ自作テンプレート）。関連チュートリアル章へのリンクを置いています |
| サンプル集 | Hello / フィボナッチ（再帰・型推論）/ FizzBuzz（パターンマッチ）/ Option / トレースデモ（`let mut` とループ）の5種。文字列補間は `\{ }` 形式 |
| 自動保存 | 入力から約300msで `localStorage`（キー `moonbit-editor-code-v1`、Lean コードは `moonbit-editor-lean-v1`）に保存し、再読込後もコードを残します |
| PWA | manifest + Service Worker。ホーム画面へ追加、オフライン起動（アプリシェルと `onig.wasm` をキャッシュ） |
| ショートカット | `Ctrl/Cmd + Enter` で実行 |

## クイックスタート

### 1. 公開版を開く

- [https://moonbit-web-editor.vercel.app/](https://moonbit-web-editor.vercel.app/)

### 2. ローカルで動かす

Service Worker の登録には `http://localhost` などのオリジンが必要です。`file://` で開くと PWA 以外の機能のみ動作します。MoonBit ツールチェイン自体は不要です（コンパイラはブラウザ内蔵）。

```sh
cd moonbit-sandbox/editor
npm install
npm run build     # node esbuild.js で dist/ を生成
npm run preview   # http://localhost:4173/
```

### 3. ビルド確認

自動テストは同梱していません。ビルドと動作は、配信した `dist/` をブラウザで開き、次の手順で確認します。

1. `npm run build` がエラーなく `dist/` を生成すること（`index.js` / `index.css` / `editor.worker.js` / `onig.wasm` / `sw.js` / `manifest.webmanifest` / `icons/`）
2. エディタを描画し、「▶ 実行」で `Hello, MoonBit!` を出力すること
3. サンプル「トレースデモ」を選び「トレース実行」で `total = 15 (5 hits)` 等のインライン表示を出すこと
4. Lean 4 チェックパネルで「対応テンプレートを入れる」を押し、Lean コードが第2エディタに入り、「Lean Playground で開く」のリンク先URLにコードが含まれることを確認すること

## ショートカット

| キー | 動作 |
|---|---|
| `Ctrl/Cmd + Enter` | 実行（`moon.runSingleFile`） |
| `Ctrl/Cmd + A` | 全選択（Monaco 標準） |

## 構成

```
editor/
├── index.html              # 画面: ヘッダー（バッジ・サンプル選択・実行/トレース）、エディタ、出力、正直版セクション
├── index.js                # 初期化と実行ロジック
├── esbuild.js              # ビルド: app + Monaco editor.worker を dist/ へ、onig.wasm と PWA 資産をコピー
├── sw.js                   # Service Worker
├── manifest.webmanifest    # PWA マニフェスト
├── icons/                  # icon-192.png / icon-512.png（512は maskable 兼用）
├── vercel.json             # Vercel: buildCommand / outputDirectory / ヘッダー
└── package.json            # @moonbit/moonpad-monaco / monaco-editor-core / esbuild
```

### 初期化の要所

- Moonpad は `init({ onigWasmUrl })` で初期化し、返り値の `runSingleFile({ code })` がコンパイル・実行・診断をまとめて行います（結果は `kind: "success" | "error"`、`output`、`diagnostics`、`stage`、`message`）
- エディタモデルは URI `moonpad:/main.mbt` で作ります（Moonpad の診断・値トレースが拡張子 `.mbt` を前提とするため）
- 値トレーシングは `traceCommandFactory()` が返すハンドラに `model.uri` を渡し、変数値を Monaco のインライン装飾（クラス `moonbit-trace`）で表示します
- Moonc Worker は moonpad-monaco のバンドルに Blob Worker として内蔵しているため、個別ファイルは不要です（`onig.wasm` のみ同梱します）
- Lean チェックは Lean 本体を内蔵しません。Lean コードを `https://live.lean-lang.org/#code=` に URL エンコードして渡し、外部の Lean Playground で検証します。リンク生成ができない環境では、クリップボードへのコピーで代替します

## PWA とデータ

- 保存: コードのみを `localStorage` に保存します。実行結果・出力は保存しません。Lean コードは別キー（`moonbit-editor-lean-v1`）に保存します
- Service Worker: アプリシェル（`index.html` / `index.js` / `index.css` / マニフェスト / アイコン）と `onig.wasm` をキャッシュします。画面遷移はネットワーク優先、その他同一オリジンは stale-while-revalidate です
- Worker 素通し: `request.destination === "worker"` のリクエストは SW で処理しません（Moonpad / Monaco の Worker を壊さないため）
- キャッシュ版: リリース時は `sw.js` の `CACHE` 名（現在 `moonbit-editor-v3`）のバージョンを上げてください

## 制約

正直な限界も画面と合わせて明記します。

- 初回ロードが重い（コンパイラ WASM 込みバンドル合計約22MB）
- 単一ファイルのみ。複数パッケージ間の `import` や mooncakes の外部依存は使えません（`@moonbitlang/core` の主要機能は利用可）
- 実行は標準出力中心。ファイル・ネットワーク・DB アクセス、GUI アプリ、native バイナリの実行はできません
- 型診断は実行タイミングです（編集しただけでは即時表示しません）
- 値トレースは変数の最終値＋ヒット回数の集約表示で、ステップ実行デバッガではありません
- Lean 4 チェックは外部実行です。Lean 本体は内蔵せず、MoonBit コードを Lean へ自動変換する機能もありません。検証にはネットワーク接続が必要です
- 基盤の `@moonbit/moonpad-monaco` は 0.2.0 で、API が変わる可能性があります
- モバイル画面では Monaco Editor の操作が難しくなります。Web Worker / WASM 対応のモダンブラウザが必要です

## ライセンス

MIT ライセンス — 詳細は [LICENSE](../LICENSE) を参照してください。MoonBit 言語・ツールチェイン・Moonpad 本体の権利は MoonBit 公式に帰属します。
