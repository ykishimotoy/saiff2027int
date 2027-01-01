/* ==========================================================================
   支援者紹介データ（クラウドファンディング「種火ナンバー」）
   - 全支援者に種火ナンバーを付与し、表記名とともに supporters.html に掲載する（全リターン共通の約束）
   - 公式サイト公開時から掲載し、少なくとも開催後1年間（2028年5月まで）は維持する
   - 支援が入るたびに list に1行追加するだけでよい（並びは no の昇順で自動ソート）
   - tier: "founding"（ファウンディングサポーター・5万円）／"premium"（プレミアムサポーター・1万円）／""（その他のコース）
   - ファウンディング枠・プレミアム枠の表は、種火ナンバーとは別に枠ごとに上から No.001, No.002… と自動で振る（種火ナンバーの若い順）。全支援者の表だけが種火ナンバー
   - name: 支援者が指定した表記名。非公開希望は "" にする（「Anonymous Ember」と控えめに表示）。言語版でも翻訳せず、そのまま表示するか、行ごと載せない
   - updated: 最終更新日（supporters.html に表示）
   ========================================================================== */
window.SAIFF_SUPPORTERS = {
  updated: "2027-01-01",
  tiers: { founding: "Founding Supporter", premium: "Premium Supporter" },
  list: [
    { no: 1, name: "", tier: "" },
    { no: 2, name: "茶トラ-Brown tiger cat music-", tier: "premium" },
    { no: 3, name: "JACKPOT031", tier: "premium" },
    { no: 4, name: "赤獅子屋", tier: "" },
    { no: 5, name: "LUCY", tier: "" },
    { no: 6, name: "岸本晃平", tier: "" },
    { no: 7, name: "大豆計画", tier: "" },
    { no: 8, name: "SHAINA", tier: "" },
    { no: 9, name: "YAMATO珍味", tier: "" },
    { no: 10, name: "ぼんじこ", tier: "premium" },
    { no: 11, name: "雨雲(Amagumo)806", tier: "" },
    { no: 12, name: "雨雲(Amagumo)806", tier: "" },
    { no: 13, name: "おのでらりな", tier: "" },
    { no: 14, name: "縁側猫", tier: "" },
    { no: 15, name: "AI様の下僕", tier: "founding" },
    { no: 16, name: "妖精アーヤ", tier: "premium" },
    { no: 17, name: "", tier: "" },
    { no: 18, name: "Roco", tier: "premium" },
    { no: 19, name: "かぶぬし（ボカロP「ぼを」）", tier: "" },
    { no: 20, name: "440(yoshio)", tier: "" },
    { no: 21, name: "アユネオ", tier: "premium" },
    { no: 22, name: "田代恵一", tier: "premium" },
    { no: 23, name: "とみやす", tier: "" },
    { no: 24, name: "ハリー", tier: "" },
    { no: 25, name: "", tier: "" },
    { no: 26, name: "Starm", tier: "" },
    { no: 27, name: "kh robby", tier: "" },
    { no: 28, name: "", tier: "" },
    { no: 29, name: "応援してますー！", tier: "" },
    { no: 30, name: "", tier: "" },
    { no: 31, name: "五芒星", tier: "" },
    { no: 32, name: "KOBASHOW", tier: "premium" },
    { no: 33, name: "なにわか", tier: "" },
    { no: 34, name: "ぱんだ先生のこころメンテ", tier: "premium" },
    { no: 35, name: "OMNI TOKYO Founder｜新谷慎吾", tier: "premium" },
    /* 例（CAMPFIRE 開始後、支援の確定順に追記する）
    { no: 1, name: "表記名", tier: "founding" },
    { no: 2, name: "表記名", tier: "premium" },
    { no: 3, name: "表記名", tier: "" },
    */
  ]
};
