# Junk Drawer

**チャートを次々に作り、作り尽くして陳列する引き出し。**

Junk Drawer は、第2ツールとして構想したチャート陳列ビューアです。疑似乱数で多様なデータ形状を生成し、本体に同梱した SVG チャート生成器で棒・折れ線・面・散布・ドーナツ・レーダー・ヒートマップ・ヒストグラムを描画します。「こんなチャートができてしまうよ」という出来栄えを標本として並べます。数点だけ MoonBit の実測データを混ぜ、標本データと明確に区別します。

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](../LICENSE)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-junk--drawer-38bdf8.svg)](https://watanabe3tipapa.github.io/moonbit-sandbox/junk-drawer/)
[![GitHub issues](https://img.shields.io/github/issues/watanabe3tipapa/moonbit-sandbox.svg)](https://github.com/watanabe3tipapa/moonbit-sandbox/issues)

---

## 概要

検証結果を仕舞い込む道具ではなく、生成と陳列のための道具です。チャート種別とデータ形状の組み合わせを列挙し、生成し尽くした標本を陳列棚のように並べます。各標本には番号・種別バッジ・題名・生成条件（メタ）を付けます。

- ビューア: [https://watanabe3tipapa.github.io/moonbit-sandbox/junk-drawer/](https://watanabe3tipapa.github.io/moonbit-sandbox/junk-drawer/)
- Sandbox ホーム（LP）: [https://watanabe3tipapa.github.io/moonbit-sandbox/](https://watanabe3tipapa.github.io/moonbit-sandbox/)

## 機能

| 機能 | 内容 |
|---|---|
| SVG チャート生成 | 外部ライブラリを使わず、JavaScript の生成器で SVG を組み立てます（棒・折れ線・面・散布・ドーナツ・レーダー・ヒートマップ・ヒストグラムの8種） |
| データ形状の列挙 | 増加・減少・周期波・ランダムウォーク・スパイク・段差の形状を決定的な疑似乱数（mulberry32）で生成します |
| 陳列 | 全標本をカードとして陳列し、種別・形状・シードをメタに表示します |
| MoonBit 実測データ | MoonBit Web Editor で各サンプルを5回実行し、中央値を実測標本として混ぜます（再現手順は下記） |

## クイックスタート

### 1. 公開版を開く

- [https://watanabe3tipapa.github.io/moonbit-sandbox/junk-drawer/](https://watanabe3tipapa.github.io/moonbit-sandbox/junk-drawer/)

### 2. ローカルで動かす

ビルドは不要です。リポジトリ直下で静的サーバーを起動します。

```sh
cd moonbit-sandbox
python3 -m http.server 8000
# http://localhost:8000/junk-drawer/
```

### 3. 確認する

1. 陳列棚に標本カードが20件並ぶことを確認します（`stat-total` に「標本 20 件」と表示します）
2. 先頭2件が「実測」バッジ付きで、注記に計測条件を表示することを確認します
3. ページエラーが出ないことを確認します

## 実測データと再現手順

実測標本（01・02）は、MoonBit Web Editor（v1.1.1）で次の手順で計測した値を埋め込んでいます。

1. Editor で各サンプル（Hello / fib / FizzBuzz / Option / トレース）を選びます
2. 「▶ 実行」を押し、「実行完了」が表示されるまでの時間を計測します（ウォールクロック、コンパイル込み）
3. 各サンプルを5回計測し、中央値を棒グラフにします。fib は5回の試行列を折れ線にします

計測環境は Chrome headless / 2026-12-24 です。コンパイル時間が支配的なため、サンプル間の差は誤差範囲（約470〜485ms）に収まります。この結果も陳列の正直な一部としてそのまま示します。環境が変われば数値も変わります。

## 構成

```
junk-drawer/
├── index.html   # 陳列ビューア本体（生成器・データ形状・陳列カタログ・実測値を同梱）
└── README.md    # このファイル
```

外部依存はありません（フォント読み込みを除きます）。チャートはすべて `index.html` 内の生成器が出力します。

## 制約

- 標本データの大半は決定的な疑似乱数で生成する見本です。実データの解析用途には使いません
- 実測値は計測環境に強く依存します。Editor やブラウザの更新で数値は変わります
- 生成器は陳列のための最小実装です。軸の自動整形や凡例の完全な自動配置は行いません

## ライセンス

MIT ライセンス — 詳細は [LICENSE](../LICENSE) を参照してください。
