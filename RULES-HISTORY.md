# 規約の改定履歴と、過去の版の確認方法

応募規約にあたるページ（`submit.html`／`guideline.html`／`legal.html`／`privacy.html`／`tickets.html` と各言語版）を改定して本番に出すたびに、git のタグを打ち、下の表に1行足す。
「ある時点でサイトに何と書いてあったか」を後から示すためのメモ。

## タグ一覧

| タグ | 公開日 | 内容 |
|---|---|---|
| `rules-2026-12-11` | 2026-12-11 | FilmFreeway 国際公募に向けた全面改定。発表日を 4/18（二次選考通過）・4/25（最終選考通過）の2段階に。賞の決め方、賞金なし、優秀賞は全ファイナリスト作品、渡航費・滞在費は各自負担、英語字幕の焼き込み必須、提出物、応募料は返金なし、許諾範囲の限定（guideline 04）、総則（改定・責任の範囲・不可抗力・準拠法）を新設。正文は日本語版のみに統一。制作ガイドライン「2026年12月版」 |
| `rules-2026-12-11b` | 2026-12-11 | 同日の2版目。不可抗力による中止の場合は応募料を返金しない（選考は行い、受賞作品はオンラインで発表）。チケットは中止の場合、理由を問わず返金。招聘基金から渡航費の一部を補助する場合がある旨を追記。各言語版の訳の修正（返金条件・抜粋30秒・正文の注記ほか）と翻訳漏れの解消 |

応募受付の開始前（`config.js` の `submissions: "soon"`）の改定なので、どちらも応募者への通知は不要だった。

## 過去の版を確認するコマンド

```sh
git tag -n1                                        # タグの一覧（1行説明つき）
git log -1 --format=%ci rules-2026-12-11b          # そのタグの日時

git show rules-2026-12-11b:guideline.html          # その版の制作ガイドライン（日本語）
git show rules-2026-12-11b:en/guideline.html       # その版の英語版
git show rules-2026-12-11b:submit.html             # その版の応募ページ
git show rules-2026-12-11b:guideline.html > /tmp/guideline-old.html   # ファイルに書き出してブラウザで開く

git diff rules-2026-12-11 rules-2026-12-11b -- guideline.html submit.html legal.html   # 2つの版の差分（日本語の規約ページだけ）
git diff rules-2026-12-11b HEAD -- guideline.html  # その版から現在までに変わった箇所
```

サイト全体をその版の状態で見たいとき（作業中の変更がない状態で行う）：

```sh
git checkout rules-2026-12-11b      # その版に切り替える（見るだけ）
python3 -m http.server 8765         # http://127.0.0.1:8765/ で確認
git checkout main                   # 元に戻す
```

GitHub 上でも、リポジトリの「Tags」からタグを選ぶと、その版のファイルを閲覧できる。

## 次に規約を改定するとき

1. 日本語ページを直し、`python3 build.py` → `python3 tools/i18n.py extract` → 各 `i18n/<lang>.json` に訳を追加 → `python3 tools/i18n.py build` → `python3 tools/i18n.py check`
2. コミットしてタグを打ち、タグも push する（タグ名は日付。同じ名前は二度使えない。同日に2回目なら末尾に `b`）

   ```sh
   git add .
   git commit -m "規約改訂（内容を一言で）"
   git tag rules-YYYY-MM-DD
   git push
   git push origin rules-YYYY-MM-DD
   ```
3. 上の表に1行足す
4. **応募受付の開始後**に、応募済みの人に影響する変更をした場合は、FilmFreeway 経由で通知し、通知日をこの表に書く（制作ガイドライン 09 総則：通知から14日以内の申し出で応募の取り下げと応募料の返金）

## git の外にあるもの（別に控えておく）

- FilmFreeway のリスティングに載せた規約文（公開時・変更時の文面）
- 応募者への通知の文面と送信日
