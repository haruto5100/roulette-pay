# Roulette Pay

ルーレットで支払う人を決めて、飲み会などの支払いを記録するWebアプリです。

## できること

- 会ごとにメンバーと支払いを管理する
- ルーレットで支払う人を選ぶ（複数人での割り勘にも対応。端数は最後に決まった人が負担）
- 支払総額のランキングと回数を見る
- 6種類の配色から選ぶ
- データをファイルに書き出し、読み込む
- ホーム画面に追加して、オフラインでも使う

データはサーバーに送らず、端末のブラウザ（localStorage）にだけ保存します。
読み込みは今あるデータを変更せず、足りない会・メンバー・支払いだけを追加します。

## 開発

Node.js 20.9以上（テストは20.19以上）が必要です。

```bash
npm install
npm run dev
```

http://localhost:3000 で開きます。

| コマンド | 内容 |
|---|---|
| `npm run dev` | 開発サーバー |
| `npm run build` / `npm start` | 本番ビルドと起動 |
| `npm test` | 自動テスト |
| `npm run lint` | lint |

オフライン機能（`public/sw.js`）は本番ビルドでだけ有効です。

## 構成

- `app/` … 画面（`/`、`/event?id=…`、`/event/roulette?id=…`）
- `components/` … 画面の部品（`components/ui/` は共通部品）
- `app/globals.css` … ガラス調の見た目（`.glass`、`.btn-primary` など）と配色テーマ。
  テーマを増やすときは、ここに色を、`lib/theme.ts` に名前を追加する
- `assets/` … アイコンの元の絵（SVG）。変えたら `public/icon-*.png` と `app/favicon.ico` を書き出し直す
- `lib/` … 保存、端数計算、当選判定などの処理
- `tests/` … `lib/` の自動テスト
