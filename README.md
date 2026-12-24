# moonbit-sandbox

**MoonBit を試して、確かめるための実験場。**

MoonBit の軽量 Web エディタをはじめ、ツールチェインを実際に触って確かめる小さな試作を、プロジェクトごとの独立したディレクトリで管理する sandbox リポジトリです。完成度よりも、動く形にして検証することを優先しています。第1ツールは、ブラウザ内で MoonBit をコンパイル・実行できる Web Editor（PWA）です。

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-LP-00e5a8.svg)](https://watanabe3tipapa.github.io/moonbit-sandbox/)
[![Vercel](https://img.shields.io/badge/Vercel-Web%20Editor-38bdf8.svg)](https://moonbit-web-editor.vercel.app/)
[![GitHub issues](https://img.shields.io/github/issues/watanabe3tipapa/moonbit-sandbox.svg)](https://github.com/watanabe3tipapa/moonbit-sandbox/issues)

## ブランチ構成

| ブランチ | 役割 | 公開 |
|---|---|---|
| `main` | LP（GitHub Pages）と MoonBit Web Editor（Vercel）の公開用。`main` への push で両方を自動デプロイします | 公開する |

MoonBit Web Editor の本体は `editor/` にあり、Vercel の Root Directory は `editor` です。LP はリポジトリ直下の `index.html` で、GitHub Pages の Actions ワークフロー（`.github/workflows/pages.yml`）がリポジトリ全体を artifact としてアップロードします（`.nojekyll` あり）。公開サイトは MoonBit ランタイムへライブ接続しません — Editor のコンパイラ（Moonc / Wasm-GC）はブラウザ内で動きます。

---

## プロジェクト一覧

| # | プロジェクト | 状態 | 入口 |
|---|---|---|---|
| 01 | [MoonBit Web Editor](editor/) | Active | [LP](index.html) / [Editor](https://moonbit-web-editor.vercel.app) / [README](editor/README.md) |
| 02 | [Junk Drawer](junk-drawer/) | Active | [LP](junk-drawer/) / [Viewer](junk-drawer/) / [README](junk-drawer/README.md) |

### MoonBit Web Editor

ブラウザ内で MoonBit コードを書いて、コンパイルして、実行できる軽量 Web エディタです。公式の `@moonbit/moonpad-monaco` が提供するシンタックスハイライト、実行時の型診断、Moonc（Wasm-GC）によるブラウザ内コンパイル・実行、値トレーシングを備え、PWA としてオフラインでも開きます。加えて Lean 4 チェックパネルで、MoonBit のサンプルに対応する Lean 命題を書き、外部の Lean Playground で証明を検証します。

> **正直版メモ（良いところと欠点）:** 良い点はインストール不要でその場実行できること、型診断と値トレーシングがブラウザだけで完結すること。欠点は初回ロード約22MB（コンパイラ WASM 込み）、単一ファイルのみ（外部パッケージ不可）、診断は実行タイミングであること。詳細は Editor 画面内の「良いところと欠点（正直版）」に明記しています。

- LP（Toolchain Showcase）: [https://watanabe3tipapa.github.io/moonbit-sandbox/](https://watanabe3tipapa.github.io/moonbit-sandbox/)
- Editor: [https://moonbit-web-editor.vercel.app/](https://moonbit-web-editor.vercel.app/)
- 本体: `editor/`（`index.js` / `index.html` / `esbuild.js` / `sw.js` / `manifest.webmanifest`）
- 版: v1.1.1（タグ `editor-v1.1.1`）
- Lean テンプレート: lean4-tutorial の該当章ブロックを出典明示で取り込み、証明例を追記します（FizzBuzz のみ自作テンプレート）
- 保存: `localStorage` のみ（MoonBit コードと Lean コードを別キーで保存）。Service Worker はアプリシェルと `onig.wasm` のみをキャッシュし、Worker スクリプトは横取りしません

### Junk Drawer

チャートを次々に生成し、生成し尽くしたところで陳列するビューアです。第2ツールとして、外部ライブラリを使わずに SVG チャートを生成し、「こんなチャートができてしまうよ」という出来栄えを標本として並べます。大半は決定的な疑似乱数で生成する標本データで、数点は MoonBit の実測データを混ぜ、`実測` バッジで区別します。

- Viewer: [https://watanabe3tipapa.github.io/moonbit-sandbox/junk-drawer/](https://watanabe3tipapa.github.io/moonbit-sandbox/junk-drawer/)
- 本体: `junk-drawer/`（`index.html` に生成器と陳列カタログを同梱）

---

## リポジトリ構成

```
moonbit-sandbox/
├── index.html                  # LP（Toolchain Showcase）: GitHub Pages で公開
├── .nojekyll                   # GitHub Pages: Jekyll 無効化（goose-sandbox と同方式）
├── .github/workflows/
│   └── pages.yml               # GitHub Pages (Actions) デプロイ
├── editor/                     # 第1ツール: MoonBit Web Editor（Vercel / PWA）
│   ├── index.html              #   エディタ画面（実行ボタン・出力・正直版セクション）
│   ├── index.js                #   Monaco + Moonpad 初期化、実行、値トレース、サンプル
│   ├── esbuild.js              #   dist/ へのバンドルと PWA 資産のコピー
│   ├── sw.js                   #   Service Worker（アプリシェルキャッシュ）
│   ├── manifest.webmanifest    #   PWA マニフェスト
│   ├── icons/                  #   PWA アイコン（192 / 512）
│   ├── vercel.json             #   Vercel ビルド設定とヘッダー
│   ├── package.json            #   依存定義（lockfile 込み）
│   └── README.md               #   Editor の詳細ドキュメント
├── junk-drawer/                    # 第2ツール: チャート陳列ビューア（GitHub Pages）
│   ├── index.html              #   陳列ビューア本体（SVG 生成器・標本カタログ・実測値）
│   └── README.md               #   Junk Drawer の詳細ドキュメント
├── LICENSE                     # MIT
└── README.md                   # このファイル
```

`editor/dist/`、`node_modules/`、`.vercel/` は Git 管理外です（`.gitignore`）。

## GitHub Pages

LP は GitHub Pages（Actions）で公開します。ワークフロー（`.github/workflows/pages.yml`）が `main` への push のたびにリポジトリ全体をアップロードします。

初回のみ、リポジトリの **Settings → Pages → Build and deployment → Source** を **GitHub Actions** に設定してください（設定済み）。

### Vercel（MoonBit Web Editor）

Editor は Vercel で公開します。プロジェクトの GitHub 連携と `main` への push で自動デプロイします。

- Root Directory: `editor`
- Build Command: `npm run build`（= `node esbuild.js`）
- Output Directory: `dist`
- `vercel.json` で `onig.wasm` の MIME と `sw.js` の no-cache を設定

## ローカル確認

LP は静的 HTML なので、そのまま開くか簡易サーバーで確認します。

```sh
git clone https://github.com/watanabe3tipapa/moonbit-sandbox.git
cd moonbit-sandbox
python3 -m http.server 8000
```

- Sandbox ホーム（LP）: `http://localhost:8000/`
- Junk Drawer: `http://localhost:8000/junk-drawer/`

MoonBit Web Editor は Node でのビルドが必要です。Service Worker の登録には `http://localhost` などのオリジンが必要です。`file://` で開くと PWA 以外の機能のみ動作します。

```sh
cd moonbit-sandbox/editor
npm install
npm run build
npm run preview   # http://localhost:4173/
```

MoonBit ツールチェイン自体は Editor の動作には不要です（コンパイラはブラウザ内蔵）。ローカルで `moon new` などの CLI を使う場合のみ、LP の Install 手順で本体を入れてください。

## 新しいプロジェクトを追加する

1. リポジトリ直下に `NewProject/` を作成する
2. `NewProject/index.html` を入口にする（相対パスで完結させる）
3. ルート `index.html` の Projects にカードを追加する
4. この README のプロジェクト一覧と構成を更新する

静的な HTML / CSS / JavaScript で完結するプロジェクトは、追加のビルド設定なしでそのまま GitHub Pages へ公開します。ビルドが必要なアプリ（第1ツールのような PWA）は、プロジェクト側に `package.json` とビルドスクリプトを用意し、Vercel の Root Directory をそのディレクトリにする方式に倣ってください。

## ライセンス

MIT ライセンス — 詳細は [LICENSE](LICENSE) を参照してください。MoonBit 言語・ツールチェイン本体の権利は MoonBit 公式（moonbitlang.com）に帰属します。
