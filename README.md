# 足あとマップ

訪れた場所を地図の上にピンで残していく、自分用の記録マップです。
出先でスマホから写真を送ると、その場で写真付きのピンが立ちます。PCも GitHub の画面も触りません。

**公開サイト:** https://ashiato-map.mittya6.workers.dev/

## できること

- 訪れた場所を地図上にピン表示（写真・日付・ひとことコメント付き）
- 地図の切り替え（MapTiler のカラー地図／地理院タイル淡色地図）
- 閲覧は誰でも可能、書き込み口はサイト側にありません（読み取り専用公開）

## 仕組み

```mermaid
flowchart LR
    A["スマホで写真を送る"] --> B["Muse 経由で登録"]
    B --> C["Cloudflare D1<br/>（記録と写真を保存）"]
    D["ブラウザ"] --> E["Cloudflare Workers"]
    E -->|"GET /api/records"| C
    E -->|"GET /img/＜id＞"| C
    E --> F["index.html<br/>（Leaflet の地図画面）"]
```

- **Cloudflare Workers** がサーバー役。リクエストに応じて、記録データと写真は D1 から返し、それ以外は静的ファイルを配信します
- **Cloudflare D1**（SQLite）に記録を保存。写真は Base64 文字列に変換して分割保存し、`/img/<id>` で画像として返します
- **地図表示**は Leaflet。タイルは MapTiler（既定）と地理院タイル（淡色）を切り替えられます
- 記録の追加は認証付きの API 経由のみ。サイトの公開 API は読み取り専用で、書き込みエンドポイント自体がありません

## ファイル構成

| ファイル | 役割 |
|---|---|
| `index.html` | 地図画面（Leaflet）。ピンの表示と地図切り替え |
| `worker.js` | Workers の本体。`/api/records` と `/img/<id>` を D1 から返す |
| `wrangler.jsonc` | Workers と D1 の接続設定 |
| `records.json` | D1 移行前のアーカイブデータ |

## 運用メモ

- プライバシーのため、自宅周辺の記録は載せない運用にしています
- `main` ブランチへ push すると Cloudflare 側で自動デプロイされます

## 作り方について

プログラミングの経験がなくても、AI に言葉で頼めばここまで作れる、という実験プロジェクトです。
使っているのはすべて無料の道具（GitHub、Cloudflare Workers / D1、Leaflet、MapTiler、地理院タイル）です。
つまずくこともありますが、「言葉で頼む」だけで動くものができます。
