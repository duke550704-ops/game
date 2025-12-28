# Columns (コラムス) プロジェクト分析レポート

作成日: 2025-12-28

## 概要
このレポートは、提供されたVue 3 + Viteプロジェクト（`columns`）を精査し、構成、実装状況、動作確認手順、問題点、改善提案をまとめたものです。プロジェクトは「コラムス」風の落ち物パズルを実装することを目的としています。

---

## 1. プロジェクト構成（主要ファイル）
- `index.html` - ルートHTML。`/src/main.js` を読み込む。
- `package.json` - 依存: `vue@^3.5.18`、devDependencies: `vite`, `@vitejs/plugin-vue`。
- `tsconfig.json` - TypeScript設定（ESNext等）。
- `vite.config.ts` - Viteのシンプル設定（Vueプラグイン）。
- `src/main.ts` - アプリのエントリ、`App.vue` をマウント。
- `src/style.css` - グローバルスタイル
- `src/App.vue` - メイン実装（ゲームロジック、レンダリング、BGM制御等）
- `src/components/HelloWorld.vue` - テンプレート付属のサンプルコンポーネント
- `src/styles/base.css` - 空のベースCSS（補助）
- `src/assets/` - `bgm.mp3`, `vue.svg`, `jewels/0.png`〜`5.png` が含まれる。
- `要件定義書.md` - 仕様書（ゲームルール・要件）

## 2. 実装の要約
- ゲームは6列×13行、縦3マスのピースが中央列から出現する仕様で、要件定義書と一致しています。
- `src/App.vue` にて以下が実装済み:
  - グリッド管理（`grid[row][col]`: -1=空, 0〜5=色）
  - ピースの生成・NEXT表示
  - WASD/Spaceによる操作（`A`/`D` 左右、`S` ソフトドロップ、`W`/`Q` 回転、`Space` ハードドロップ）
  - 衝突判定、ロック、落下、ハードドロップ
  - マッチ検出（横・縦・斜めで3連続）と消去処理
  - 連鎖ループ（消去→重力→再検出）
  - スコア計算（消去数 * 10 * チェイン数）
  - BGM制御（audio要素、ON/OFF、音量）
  - ゲームオーバー判定（出現位置が埋まっている場合）
  - 基本的な消去アニメ（0.2s）と落下ディレイ（0.05s）

## 3. 検出した問題点・改善点
1. マッチ判定の拡張性:
   - 現在の `findMatches()` は“3個ちょうど”のパターンのみを起点にして3つのセルをマークする実装になっていますが、4つ以上の連続（例: 4連, 5連）を正しくマークできるケースが限定的です。
   - 改善: 横・縦・斜めそれぞれで連続長を数えて "3以上" ならすべてマークするアルゴリズムに置き換えることを推奨します。

2. コライド判定の境界条件:
   - `collides()` は `row < 0` を衝突とみなしているため、activeピースが上方向（負のrow）にある状態で横移動しようとすると誤判定する可能性があります（ただしspawn時のゲームオーバーチェックに依存している）。
   - 改善: `collides()` を「grid外は衝突だが、row<0 の場合は空として扱う」など、負のrowを考慮した判定に調整するか、移動時に row<0 のセルを特別扱いする。

3. アクティブピース表示の座標オフセット:
   - アクティブピースの `top` 計算に `(active.rowTop + i - 0)` という微妙な式があり冗長。実動作には問題ないが可読性向上可能。

4. BGMの初期参照:
   - `bgm` は `ref(null)` だが、`<audio ref="bgm">` を参照するために `onMounted()` で `bgm.value = ...` のような紐付けが必要。現状 `playBgm()` が `bgm.value` を参照しているため、BGMが再生されない場合がある（Vueのtemplate ref処理がmissingの可能性）。
   - 改善: `const bgm = ref(null)` のまま `onMounted()` で `bgm.value = document.querySelector('audio[ref]')` を行うか、`<audio ref="bgm">` のテンプレート参照を `setup()` の `ref` と紐付ける（`const bgm = ref(null)` は正しいが、template refは`setup`で自動的に紐付くはず。念のため確認）。

5. ゲームループの初期lastFall:
   - `lastFall` が0から始まり `ts - lastFall > GRAVITY_MS` の初回判定で大幅に経過時間があるため、最初の落下が遅延なく起きるかもしれないが実用上は問題ない。明示的に `lastFall = performance.now()` をセットしても良い。

6. 型安全性・テスト不足:
   - TypeScript設定はあるがコードはJSスタイルで書かれており、型注釈やユニットテストが無い。将来的に保守性を高めるために一部型注釈の追加や `vitest` を使ったユニットテストを推奨。

## 4. 動作確認手順（ローカル）
1. Node.js（推奨: 18以上）と npm がインストールされていることを確認
2. 依存関係をインストール

```powershell
npm install
```

3. 開発サーバー起動

```powershell
npm run dev
```

4. ブラウザで表示（例: http://localhost:5173 ）
5. 画面をクリックまたは任意のキーを押してBGMを許可してから、`A`/`D`/`S`/`W`/`Q`/`Space` で操作

## 5. 具体的な修正案（優先度順）
1. findMatches の改修（重要）
   - 横・縦・斜めそれぞれで連続するブロック長を数え、長さ>=3なら全てをマークする。これにより4連・5連を正しく処理できる。

2. BGM ref の確実な紐付け（中）
   - `onMounted()` で `bgm.value = document.querySelector('audio')` などを行い、`playBgm()` が確実に動作するようにする。

3. collides の負の行の扱い調整（中）
   - `row < 0` を“空”として扱うか、移動チェック時に `row<0` の判定を無視するように変更。

4. スコア計算の改善（任意）
   - 連鎖倍率を指数的にする、あるいはチェインボーナスを加味する実装により、本家の手応えに近づけられる。

5. UI/アニメ強化（任意）
   - CSSトランジションや transform を用いた滑らかな落下アニメ、消去時のエフェクト強化。

6. テスト追加（任意）
   - `vitest` を用いて、`findMatches` や `applyGravity` のユニットテストを追加する。

## 6. 変更サンプル（findMatches 改良案）
横方向の連続判定例:

```js
// 横方向の例（要 integrate）
for (let r = 0; r < ROWS; r++) {
  let start = 0
  while (start < COLS) {
    if (grid[r][start] === -1) { start++; continue }
    let end = start + 1
    while (end < COLS && grid[r][end] === grid[r][start]) end++
    const len = end - start
    if (len >= 3) {
      for (let k = start; k < end; k++) mark[r][k] = true
    }
    start = end
  }
}
```

## 7. 要件対応表
- 基本ルール（縦3ピース、横/縦/斜め3連消去）: 実装済み
- NEXT表示: 実装済み
- BGM再生/音量: 実装済み（ref確認必要）
- ゲームオーバー: 実装済み
- 消去/落下/連鎖: 実装済み（findMatches の拡張推奨）

## 8. 推奨アクション（短期）
1. `findMatches()` を上記アルゴリズムに置換する
2. `onMounted()` 内で `bgm` ref を明示的に取得/初期化する
3. 簡易ユニットテストを1〜2個追加して重要ロジックを保護

---

以上。必要であれば、今から `findMatches()` の修正と `bgm` ref 初期化をリポジトリに直接適用して、動作確認まで行います。ご希望を教えてください。
