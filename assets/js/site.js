/* ==========================================================================
   札幌国際AI映画祭 — 共通スクリプト（依存ライブラリなし・最小限）
   JS無効でも本文・ナビ・外部リンクは機能する。ここで足すのは演出のみ（解析タグは持たない）。
   ========================================================================== */
(function () {
  "use strict";
  var S = window.SAIFF || {};
  var D = window.SAIFF_DATA || {};
  var html = document.documentElement;
  var page = html.getAttribute("data-page") || "index";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function h(tag, attrs, children) {
    var el = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "text") el.textContent = attrs[k]; else el.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) el.appendChild(c); });
    return el;
  }
  /* 多言語：assets/js/i18n/<lang>.js が window.SAIFF_I18N（日本語→訳文）を定義する。無ければそのまま返す */
  function t(s) { var d = window.SAIFF_I18N; return (d && typeof s === "string" && d[s]) || s; }
  function store(key, val) {
    try { if (val === undefined) return localStorage.getItem(key); localStorage.setItem(key, val); } catch (e) { return null; }
  }

  /* ---------- 計測：アクセス解析は Cloudflare Web Analytics（Cloudflare側で自動挿入）に一本化。
     サイト側には解析タグ・Cookie・ストレージを持たない。track() はプレビュー時のコンソール出力のみ ---------- */
  function track(name, params) {
    if (!S.phasePreview) return;
    console.info("[track]", name, Object.assign({ lang: S.currentLocale, phase: S.phase, page: page }, params || {}));
  }
  function withUtm(url, content) {
    try {
      var u = new URL(url);
      u.searchParams.set("utm_source", "saiff_site");
      u.searchParams.set("utm_medium", "referral");
      u.searchParams.set("utm_campaign", "phase" + S.phase + "_" + S.currentLocale);
      u.searchParams.set("utm_content", content);
      return u.toString();
    } catch (e) { return url; }
  }

  /* ---------- 外部リンク：URLを config から注入＋UTM付与＋クリック計測 ---------- */
  function initExtLinks(root) {
    $$("a[data-ext]", root).forEach(function (a, i) {
      var key = a.getAttribute("data-ext");
      var url = (S.ext || {})[key];
      if (url === "") { // URL未確定：押せない状態にする（config.js ext に実URLを入れると有効化）
        a.removeAttribute("href"); a.setAttribute("aria-disabled", "true"); a.setAttribute("title", t("準備中")); a.classList.add("is-pending");
        return;
      }
      if (url) a.href = withUtm(url, page + "_" + key + "_" + (a.getAttribute("data-pos") || i));
      a.target = "_blank";
      a.rel = "noopener";
      a.addEventListener("click", function () {
        track("outbound_click", { ext: key, target: a.getAttribute("data-target") || "general", pos: a.getAttribute("data-pos") || "" });
      });
    });
  }

  /* ---------- ヘッダー ---------- */
  function initHeader() {
    var header = $(".site-header");
    if (!header) return;
    var toggle = $(".nav-toggle"), nav = $(".gnav");

    // スマートヘッダー：下へスクロールしたら退避、上へ戻したら即再表示（主CTAを常に呼び戻せる）
    var lastY = window.scrollY, THRESHOLD = 8;
    function show() { header.classList.remove("is-hidden"); }
    function update() {
      var y = window.scrollY;
      header.classList.toggle("is-solid", y > 40);
      var navOpen = nav && nav.classList.contains("is-open");
      if (y < 24 || navOpen) show();
      else if (y > lastY + THRESHOLD && y > header.offsetHeight) header.classList.add("is-hidden");
      else if (y < lastY - THRESHOLD) show();
      lastY = y;
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    // キーボード操作でヘッダー内にフォーカスが入ったら必ず見せる
    header.addEventListener("focusin", show);

    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        show();
        var open = nav.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", String(open));
        document.body.style.overflow = open ? "hidden" : "";
      });
      $$("a", nav).forEach(function (a) {
        a.addEventListener("click", function () {
          nav.classList.remove("is-open"); toggle.setAttribute("aria-expanded", "false"); document.body.style.overflow = "";
        });
      });
    }
    // 現在ページのナビを強調
    $$(".gnav__list a").forEach(function (a) {
      if ((a.getAttribute("href") || "").split("#")[0] === page + ".html") a.setAttribute("aria-current", "page");
    });
  }

  /* ---------- 言語スイッチャー：同じページの同じ位置へ。選択は localStorage に保存 ---------- */
  function initLang() {
    var box = $(".lang"), list = $(".lang ul");
    if (!box || !list) return;
    list.textContent = "";
    var file = page + ".html";
    (S.locales || []).forEach(function (loc) {
      var li = h("li");
      if (loc.available) {
        var a = h("a", { href: "#", lang: loc.code, hreflang: loc.code, text: loc.label });
        if (loc.code === S.currentLocale) a.setAttribute("aria-current", "true");
        a.addEventListener("click", function (e) {
          e.preventDefault();
          store("saiff-lang", loc.code);
          if (loc.code === S.currentLocale) { box.removeAttribute("open"); return; }
          // 現在言語のプレフィックスを外し、対象言語のプレフィックスを付ける（ハッシュ＝位置は維持）
          var cur = (S.locales.filter(function (l) { return l.code === S.currentLocale; })[0] || {}).path || "";
          var up = cur ? "../" : "";
          location.href = up + loc.path + file + location.hash;
        });
        li.appendChild(a);
      } else {
        li.appendChild(h("span", { lang: loc.code }, [document.createTextNode(loc.label), h("small", { text: t("準備中") })]));
      }
      list.appendChild(li);
    });
    document.addEventListener("click", function (e) { if (!box.contains(e.target)) box.removeAttribute("open"); });

    // 初回訪問時のみ：ブラウザ言語と表示言語が違い、かつその言語版が公開済みならバナーを出す（自動リダイレクトはしない）
    var banner = $(".lang-banner");
    if (!banner || store("saiff-lang") || store("saiff-lang-banner")) return;
    var nav = (navigator.language || "").toLowerCase();
    var match = (S.locales || []).filter(function (l) {
      return l.available && l.code !== S.currentLocale && (nav.indexOf(l.code.split("-")[0]) === 0);
    })[0] || (nav.indexOf("ja") !== 0 ? (S.locales || []).filter(function (l) { return l.available && l.code === "en" && S.currentLocale !== "en"; })[0] : null);
    if (!match) return;
    var link = $("a", banner);
    var curPath = (S.locales.filter(function (l) { return l.code === S.currentLocale; })[0] || {}).path || "";
    link.textContent = match.label + " →";
    link.href = (curPath ? "../" : "") + match.path + file + location.hash;
    link.lang = match.code;
    banner.hidden = false;
    $("button", banner).addEventListener("click", function () { banner.hidden = true; store("saiff-lang-banner", "dismissed"); });
  }

  /* ---------- 共通コンポーネント：人物カード（審査員・登壇者・実行委員） ---------- */
  var ASSET = (S.currentLocale && S.currentLocale !== "ja") ? "../" : "";  // 言語版ディレクトリからのアセット相対パス
  function personCard(p, withBio) {
    var photo = p.img
      ? h("div", { class: "photo photo--square" + (p.round ? " photo--round" : "") }, [h("img", { src: ASSET + p.img, alt: t(p.name), width: "480", height: "480", loading: "lazy", decoding: "async" })])
      : h("div", { class: "ph ph--portrait", role: "img", "aria-label": t(p.name) + t(" の写真（プレースホルダー）"), text: t("ポートレート写真\n3:4＜プレースホルダー＞") });
    return h("article", { class: "person reveal" }, [
      photo,
      h("p", { class: "person__role", text: t(p.role) }),
      h("h3", { class: "person__name", text: t(p.name) }),
      p.title ? h("p", { class: "person__title", text: t(p.title) }) : null,
      withBio && p.bio ? h("p", { class: "person__bio", text: t(p.bio) }) : null
    ]);
  }
  function renderPeople() {
    $$('[data-component="people"]').forEach(function (box) {
      var kind = box.getAttribute("data-kind"); // jury | speaker | (空=全員)
      var limit = Number(box.getAttribute("data-limit")) || 99;
      var withBio = box.hasAttribute("data-bio");
      var list = (D.people || []).filter(function (p) { return !kind || p.kind === kind; }).slice(0, limit);
      box.textContent = "";
      list.forEach(function (p) { box.appendChild(personCard(p, withBio)); });
    });
    $$('[data-component="committee"]').forEach(function (box) {
      box.textContent = "";
      (D.committee || []).forEach(function (p) { box.appendChild(personCard(p, false)); });
    });
  }

  /* ---------- 共通コンポーネント：News ---------- */
  function renderNews() {
    $$('[data-component="news"]').forEach(function (box) {
      var limit = Number(box.getAttribute("data-limit")) || 999;
      // 現在フェーズより未来の出来事を先出ししない（ダミーデータ用の簡易ガード）
      var minPhaseByCat = { "チケット": 2, "プログラム": 2, "応募": 1 };
      var list = (D.news || []).filter(function (n) { return (minPhaseByCat[n.cat] || 0) <= S.phase; }).slice(0, limit);
      box.textContent = "";
      list.forEach(function (n) {
        var body = h("p", { class: "news-item__body", text: t(n.body) + " " });
        if (n.link) body.appendChild(h("a", { href: n.link, text: t(n.linkLabel || "詳しく見る") }));
        box.appendChild(h("li", { class: "news-item" }, [
          h("time", { datetime: n.date, text: n.date.replace(/-/g, ".") }),
          h("span", { class: "news-item__cat", text: t(n.cat) }),
          h("h3", { class: "news-item__title", text: t(n.title) }),
          body
        ]));
      });
    });
  }

  /* ---------- 共通コンポーネント：支援者紹介（種火ナンバー）。データは assets/js/supporters.js ---------- */
  function renderSupporters() {
    var SUP = window.SAIFF_SUPPORTERS || {};
    var all = (SUP.list || []).slice().sort(function (a, b) { return a.no - b.no; });
    $$('[data-component="supporters"]').forEach(function (box) {
      var tier = box.getAttribute("data-tier"); // founding | premium | (空=全員)
      var list = tier ? all.filter(function (s) { return s.tier === tier; }) : all;
      var empty = box.getAttribute("data-empty") || t("準備中");
      box.textContent = "";
      if (!list.length) { box.appendChild(h("p", { class: "muted small", style: "text-align:center", text: empty })); return; }
      // 種火ナンバーの名簿（表組み。PC3列／タブレット2列／スマホ1列）。全支援者もコース別も同じ体裁
      // 表記名は支援者の指定どおりに出す（言語版でも翻訳しない＝t() を通さない）。表記名なしは「Anonymous Ember」（全言語共通・控えめな体裁）。コース名は出さない
      var ul = h("ul", { class: "ember-ledger" });
      // コース別の枠（ファウンディング／プレミアム）は種火ナンバーとは別に、枠ごとに掲載順（種火ナンバーの若い順）で No.001 から振る
      list.forEach(function (s, i) {
        ul.appendChild(h("li", {}, [
          h("span", { class: "no", text: "No." + String(tier ? i + 1 : s.no).padStart(3, "0") }),
          s.name ? h("span", { class: "name", text: s.name }) : h("span", { class: "name name--anon", lang: "en", text: "Anonymous Ember" })
        ]));
      });
      // 最終行の空きマス（罫線を揃える用）。列数に応じた出し分けは CSS 側
      if (list.length > 1) for (var pad = 0; pad < 2; pad++) ul.appendChild(h("li", { class: "is-blank", "aria-hidden": "true" }));
      box.appendChild(ul);
    });
    $$("[data-supporters-count]").forEach(function (el) { el.textContent = String(all.length); });
    $$("[data-supporters-updated]").forEach(function (el) { if (SUP.updated) el.textContent = SUP.updated.replace(/-/g, "."); });
  }

  /* ---------- 共通コンポーネント：スポンサーロゴ ---------- */
  function renderSponsors() {
    $$('[data-component="sponsors"]').forEach(function (box) {
      box.textContent = "";
      (D.sponsors || []).forEach(function (tier) {
        if (tier.credit) {  // 文字だけのクレジット（例：後援 札幌市）
          box.appendChild(h("p", { class: "credit-line" }, [
            h("span", { class: "credit-line__role", text: t(tier.credit) }),
            h("strong", { class: "credit-line__name", text: t(tier.name) })
          ]));
          return;
        }
        box.appendChild(h("p", { class: "tier", text: t(tier.tier) }));
        // 枠の大きさはティア名で決める（順番に依存しない）。少数のときは中央寄せ
        var big = /platinum/i.test(tier.tier), mid = /gold/i.test(tier.tier), n = tier.items.length;
        var grid = h("div", { class: big || mid ? "logos logos--lg" : "logos" });
        grid.style.marginInline = "auto";
        grid.style.justifyContent = "center";
        if (big) { grid.style.maxWidth = "360px"; grid.style.gridTemplateColumns = "1fr"; }
        else if (mid) { grid.style.maxWidth = "720px"; grid.style.gridTemplateColumns = "1fr 1fr"; }
        else if (n < 5) { grid.style.gridTemplateColumns = "repeat(" + n + ", minmax(0, 220px))"; }
        tier.items.forEach(function (item) {
          if (typeof item === "string") {
            grid.appendChild(h("div", { class: "ph ph--logo", role: "img", "aria-label": t(item), text: t(item) }));
            return;
          }
          var fig = h(item.url ? "a" : "div", item.url ? { class: "logo", href: item.url, target: "_blank", rel: "noopener" } : { class: "logo" }, [
            h("img", { src: ASSET + item.img, alt: t(item.name), loading: "lazy", decoding: "async" }),
            h("span", { class: "logo__name", text: t(item.name) })
          ]);
          grid.appendChild(fig);
        });
        box.appendChild(grid);
      });
    });
  }

  /* ---------- カウントダウン（フェーズで対象が変わる） ---------- */
  function initCountdown() {
    $$("[data-countdown]").forEach(function (box) {
      var target = new Date((S.dates || {})[box.getAttribute("data-countdown")]).getTime();
      if (!target) return;
      var d = $("[data-d]", box), hh = $("[data-h]", box), m = $("[data-m]", box), s = $("[data-s]", box);
      function pad(n) { return String(n).padStart(2, "0"); }
      function tick() {
        var diff = Math.max(0, target - Date.now());
        d.textContent = Math.floor(diff / 864e5);
        hh.textContent = pad(Math.floor(diff / 36e5) % 24);
        m.textContent = pad(Math.floor(diff / 6e4) % 60);
        s.textContent = pad(Math.floor(diff / 1e3) % 60);
      }
      tick();
      setInterval(tick, 1000);
    });
  }

  /* ---------- Hero：火の粉パーティクル（Hero限定。reduced-motion では停止） ---------- */
  function initEmbers() {
    var cv = $(".hero__embers");
    if (!cv || reduced) return;
    var ctx = cv.getContext("2d"), W, H, dpr = Math.min(window.devicePixelRatio || 1, 2), parts = [], running = true;
    function resize() { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function spawn(initial) {
      return {
        x: W * (.15 + Math.random() * .7), y: initial ? Math.random() * H : H + 10,
        r: .6 + Math.random() * 1.8, vy: .25 + Math.random() * .9, vx: (Math.random() - .5) * .3,
        life: 0, max: 400 + Math.random() * 500, ph: Math.random() * 6.28, hot: Math.random() < .3
      };
    }
    resize();
    var count = Math.round(Math.min(70, W / 18));
    for (var i = 0; i < count; i++) parts.push(spawn(true));
    function frame() {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      parts.forEach(function (p, idx) {
        p.life++; p.y -= p.vy; p.x += p.vx + Math.sin(p.life / 40 + p.ph) * .35;
        var a = Math.sin(Math.min(1, p.life / p.max) * Math.PI) * (.55 + .45 * Math.sin(p.life / 9 + p.ph));
        if (p.life > p.max || p.y < -10) { parts[idx] = spawn(false); return; }
        var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
        g.addColorStop(0, p.hot ? "rgba(255,226,160," + a + ")" : "rgba(232,150,70," + a + ")");
        g.addColorStop(.35, "rgba(200,60,30," + a * .45 + ")");
        g.addColorStop(1, "rgba(177,18,31,0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 5, 0, 6.2832); ctx.fill();
      });
      requestAnimationFrame(frame);
    }
    window.addEventListener("resize", resize);
    // 画面外・非表示タブでは止める
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        var was = running; running = es[0].isIntersecting;
        if (running && !was) requestAnimationFrame(frame);
      }).observe(cv);
    }
    document.addEventListener("visibilitychange", function () {
      var was = running; running = !document.hidden;
      if (running && !was) requestAnimationFrame(frame);
    });
    requestAnimationFrame(frame);
  }

  /* ---------- 上映作品モーダル（<dialog>。JS無効時はカード内に全文表示） ---------- */
  function initFilmModal() {
    var dlg = $("#film-modal");
    if (!dlg || typeof dlg.showModal !== "function") { html.classList.add("no-dialog"); $$(".film__more").forEach(function (m) { m.style.display = "block"; }); $$(".film__open").forEach(function (b) { b.style.display = "none"; }); return; }
    var body = $(".modal__body", dlg);
    $$(".film").forEach(function (card) {
      var btn = $(".film__open", card);
      if (!btn) return;
      btn.addEventListener("click", function () {
        body.textContent = "";
        var trailer = h("div", { class: "ph ph--video", role: "img", "aria-label": "予告編（プレースホルダー）", text: "予告編の埋め込み位置（lite-embedで遅延ロード）\n16:9＜プレースホルダー＞" });
        body.appendChild(trailer);
        [".film__cat", ".film__title", ".film__meta", ".film__more"].forEach(function (sel) {
          var n = $(sel, card); if (n) body.appendChild(n.cloneNode(true));
        });
        dlg.showModal();
        track("film_modal_open", { film: ($(".film__title", card) || {}).textContent });
      });
    });
    $(".modal__close", dlg).addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  }

  /* ---------- 会期中：タイムテーブルの「いま」を強調 ---------- */
  function initTimetableNow() {
    if (S.phase !== 3) return;
    var day = ((S.dates || {}).festival || "").slice(0, 10);
    var now = new Date();
    $$(".timetable li[data-start]").forEach(function (li) {
      var st = new Date(day + "T" + li.getAttribute("data-start") + ":00+09:00");
      var en = new Date(day + "T" + li.getAttribute("data-end") + ":00+09:00");
      if (now >= st && now < en) li.classList.add("is-now");
    });
  }

  /* ---------- スクロール時のフェードイン（控えめ） ---------- */
  function initReveal() {
    var els = $$(".reveal");
    if (reduced || !("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("is-in"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- フェーズプレビュー用バッジ（?phase=N 使用時のみ） ---------- */
  function initPhasePreview() {
    if (!S.phasePreview) return;
    var names = ["0 ティザー", "1 応募受付", "2 チケット販売", "3 会期中", "4 アーカイブ"];
    // 補助フラグも表示（submit／sale／selection は config.js で切り替える。URLからは変えられない）
    var flags = " submit:" + html.getAttribute("data-submit") + " sale:" + html.getAttribute("data-tickets") + " selection:" + html.getAttribute("data-selection");
    var box = h("div", { class: "phase-preview", role: "status" }, [document.createTextNode("PREVIEW phase:")]);
    names.forEach(function (n, i) {
      var a = h("a", { href: "?phase=" + i, title: n, text: String(i) });
      if (i === S.phase) a.setAttribute("aria-current", "true");
      box.appendChild(a);
    });
    box.appendChild(h("a", { href: "?phase=off", text: "解除" }));
    box.appendChild(document.createTextNode(flags));
    document.body.appendChild(box);
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderPeople(); renderNews(); renderSponsors(); renderSupporters();
    initHeader(); initLang(); initExtLinks(); 
    initCountdown(); initEmbers(); initFilmModal(); initTimetableNow();
    initReveal(); initPhasePreview();
    var y = $("[data-year]"); if (y) y.textContent = new Date().getFullYear();
  });
})();
