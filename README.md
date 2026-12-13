# 影縫い / KAGENUI

影糸で操るカラクリの2対2ブラウザーアクション。拡張マップ、索敵、PC・標準配列ゲームパッド操作を含む v24 のソースです。

## コードとテスト

依存パッケージのインストールなしで、Node.js からゲームルールと入力を確認できます。

```sh
node test.cjs
node map-test.cjs
node recon-test.cjs
node controls-test.cjs
node gamepad-test.cjs
node release-test.cjs
node operations-test.cjs
node operations-engine-test.cjs
node graphics-test.cjs
```

## ローカル起動とビルド

このリポジトリはソースの公開版です。既存の画像・参照素材およびそれらを内包する単体HTMLは同梱していません。オリジナルと同じ外観で動かすには、使用権を確認した画像を `dist/` に用意してください：`key.png`、`roster.png`、`robots.png`、`sakura.webp`、`sky.png`。

BGM は Python 3、NumPy、SciPy、FFmpeg がある環境で `python score.py` を実行すると `dist/score{0,1,2}.mp3` を生成します。素材を揃えた後、`python -m http.server 8000 --directory dist` を起動し、`http://localhost:8000/` を開いてください。単体HTMLは `node bundle.cjs` で生成できます。Three.js は MIT ライセンスの [許諾文](dist/three-license.txt) と一緒に同梱しています。

操作方法と配布時の注意点は [リリースガイド](release/README.ja.md) を参照してください。
