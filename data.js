// 南中高度よみの問題を作る（ブラウザと node の両方で使う）。
// 中身は、国立天文台 暦計算室「暦Wiki」の「季節はなぜ変化するのか？」「日の出入りと南中／昼や夜の長さの季節変化」「日の出入りと南中／昼と夜の等しい日」と、
// 暦計算室「暦の計算 topics 2005」の太陽の高度の式に書いてあることだけ（2026-12-14 に読んだ。要点は共有フォルダ games/nancho-research.md）。
// 扱うのは「北半球の緯度と季節（夏至・春分秋分・冬至のころ）から太陽の南中高度を求めること」と、昼の長さ・地軸の傾きの決まりだけ。
// 二十四節気（nijushi-sekki）・月の形よみ（tsuki-katachi）・太陽の出入りの明るさのゲームとは重ねない（日の出入りや時刻の予報は出さない）。
// 南中高度 ＝ 90° − 緯度 ＋ 太陽の赤緯。赤緯は夏至のころ＋23.4°・春分秋分のころ0°・冬至のころ−23.4°（地軸の傾き約23.4°）。緯度は北緯23.4°より北（太陽が真上を越えない所）だけ使う。
// 乱数 R は呼ぶ回数が毎回同じになるように使う（sort の比較の中では引かない）。同じ tag なら、どの端末でも同じ問題になる。
// KINDS・言い回し・まちがいの選び肢は、足すだけでも過去の日の問題が変わる（選ぶ範囲が変わるため）。公開したあとは変えず、変えるときは qa/run.mjs の PINS を作り直して PR に理由を書く。
(function (root) {
  "use strict";
  const LV = ["やさしい", "ふつう", "むずかしい"];
  const TILT = 23.4; // 地軸の傾き（度）

  // 出典（画面の「なぜ」に出す）
  const SRC = {
    kisetsu: ["国立天文台 暦計算室「暦Wiki 季節はなぜ変化するのか？」", "https://eco.mtk.nao.ac.jp/koyomi/wiki/B5A8C0E12FB5A8C0E1A4CFA4CAA4BCCAD1B2BDA4B9A4EBA4CEA4ABA1A9.html"],
    nagasa: ["国立天文台 暦計算室「暦Wiki 昼や夜の長さの季節変化」", "https://eco.mtk.nao.ac.jp/koyomi/wiki/C6FCA4CEBDD0C6FEA4EAA4C8C6EEC3E62FC3EBA4E4CCEBA4CEC4B9A4B5A4CEB5A8C0E1CAD1B2BD.html"],
    hito: ["国立天文台 暦計算室「暦Wiki 昼と夜の等しい日」", "https://eco.mtk.nao.ac.jp/koyomi/wiki/C6FCA4CEBDD0C6FEA4EAA4C8C6EEC3E62FC3EBA4C8CCEBA4CEC5F9A4B7A4A4C6FC.html"],
    takasa: ["国立天文台 暦計算室「暦の計算 topics 2005」（太陽の高度の式）", "https://eco.mtk.nao.ac.jp/koyomi/topics/html/topics2005.html"],
  };

  // 季節（赤緯 δ）。g：夏至のころ・b：春分・秋分のころ・t：冬至のころ
  const SEASON = {
    g: { name: "夏至のころ", dec: TILT, grp: "naga" },
    b: { name: "春分・秋分のころ", dec: 0, grp: "naka" },
    t: { name: "冬至のころ", dec: -TILT, grp: "mijika" },
  };
  const SKEYS = ["g", "b", "t"];
  // 南中高度（度）。北緯23.4°より北では 90 − 緯度 ＋ 赤緯
  const noon = (lat, s) => Math.round((90 - lat + SEASON[s].dec) * 10) / 10;
  const fmt = (x) => `${Number(x.toFixed(1))}°`;

  // 2段目「この日の昼の長さは？」の3つ。name・sub に季節の名前と数字を書かない（書くと1段目の答えから2段目が分かる）
  const GROUPS = {
    naga: { name: "昼がいちばん長い", sub: "夜はいちばん短い" },
    naka: { name: "昼の長さは中くらい", sub: "いちばん長い日と短い日のあいだ" },
    mijika: { name: "昼がいちばん短い", sub: "夜はいちばん長い" },
  };
  const GRP_WHY = {
    naga: "南中高度が高くなると、昼は長く、夜は短くなります。夏至のころは南中高度が1年でいちばん高く、昼がいちばん長くなります（国立天文台「暦Wiki」）。",
    naka: "春分・秋分のころの南中高度は、夏至と冬至のあいだです。昼の長さも、いちばん長い日と短い日のあいだです。なお春分・秋分でも、昼と夜の長さは等しくありません（国立天文台「暦Wiki」）。",
    mijika: "南中高度が低くなると、昼は短く、夜は長くなります。冬至のころは南中高度が1年でいちばん低く、昼がいちばん短くなります（国立天文台「暦Wiki」）。",
  };
  const GK = ["naga", "naka", "mijika"];

  // part:ri:begin（shared-workflows の template/parts/data/ri.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  const ri = (R, a, b) => a + Math.floor(R() * (b - a + 1));
  // part:ri:end
  // part:shuffle:begin（shared-workflows の template/parts/data/shuffle.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function shuffle(R, a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = ri(R, 0, i); [b[i], b[j]] = [b[j], b[i]]; } return b; }
  // part:shuffle:end
  // part:pickN:begin（shared-workflows の template/parts/data/pickN.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function pickN(R, a, n) { return shuffle(R, a).slice(0, n); }
  // part:pickN:end
  const MEDIA = { ba: "場所と季節", kimari: "季節の決まり", nagasa: "昼の長さ" };

  // 選び肢（数字）：まちがいの候補は「冬と夏を取りちがえる」「地軸の傾きを足し引きしない」「緯度をそのまま答える」など
  function numPool(lat, s, ans) {
    const a = fmt(ans);
    const c = [90 - lat + TILT, 90 - lat, 90 - lat - TILT, lat, lat + TILT, lat - TILT].map((x) => Math.round(x * 10) / 10);
    const seen = new Set([a]), out = [];
    for (const x of c) { const f = fmt(x); if (!seen.has(f) && x > 0 && x < 90) { seen.add(f); out.push(f); } }
    return out;
  }
  const WHERE = ["北緯", "北緯", "北緯"];
  const PLACE = ["の場所", "の町", "の平地", "の海ぞいの町"];
  const FORM_N = [
    (p, lat, sn) => `北緯${lat}°${p}。${sn}、太陽が真南に来たときの高さ（南中高度）は？`,
    (p, lat, sn) => `北緯${lat}°${p}で、${sn}の太陽の南中高度は？`,
  ];
  function nmake(lat, s) {
    const ans = noon(lat, s), A = fmt(ans);
    return (R, lv) => {
      const pi = ri(R, 0, PLACE.length - 1), fi = ri(R, 0, FORM_N.length - 1), pool = numPool(lat, s, ans);
      // むずかしいは、季節を取りちがえた値（夏と冬を逆にした値）を必ず入れる
      const swap = fmt(Math.round((90 - lat - SEASON[s].dec) * 10) / 10);
      let ds;
      if (lv === 0) ds = pickN(R, pool, 2).map((x) => x);
      else if (lv === 1) ds = pickN(R, pool, 3);
      else { const sw = pool.includes(swap) ? [swap] : []; ds = [...sw, ...pickN(R, pool.filter((x) => !sw.includes(x)), 3 - sw.length)]; }
      return { type: "act", media: MEDIA.ba, q: FORM_N[fi](PLACE[pi], lat, SEASON[s].name), opts: shuffle(R, [A, ...ds]), ans: A, rev: false, v: `${pi}.${fi}:${ds.map((x) => pool.indexOf(x)).join(".")}` };
    };
  }
  // 南中高度を求める問題。id は n<緯度><季節>
  const N = (lv, lat, s, look) => {
    const ans = noon(lat, s), A = fmt(ans), sn = SEASON[s].name;
    return { id: `n${lat}${s}`, lv, a: -1, ans: A, grp: SEASON[s].grp, col: "ba", name: `北緯${lat}°・${sn}：${A}`, look,
      key: `南中高度 ＝ 90° − 緯度 ＋ 太陽の赤緯。${s === "b" ? "春分・秋分のころの赤緯は0°です。" : `${sn}の赤緯は${s === "g" ? "＋" : "−"}${TILT}°です。`}`,
      why: `南中高度は 90° − 緯度 ＋ 太陽の赤緯 です。北緯${lat}°の${sn}は、90° − ${lat}°${s === "b" ? "" : ` ${s === "g" ? "＋" : "−"} ${TILT}°`} ＝ ${A}。`,
      src: ["takasa", "kisetsu"], make: nmake(lat, s), lat, s };
  };
  // 逆の問題：南中高度から、いつごろかを当てる
  const RQ = ["夏至のころ", "春分・秋分のころ", "冬至のころ", "季節がちがっても、同じ高さ"];
  const FORM_R = [
    (p, lat, h) => `北緯${lat}°${p}。太陽の南中高度が${h}になるのは、いつごろ？`,
    (p, lat, h) => `北緯${lat}°${p}で、正午ごろの太陽の高さ（南中高度）が${h}。いまは？`,
  ];
  function rmake(lat, s) {
    const h = fmt(noon(lat, s));
    return (R, lv) => {
      const pi = ri(R, 0, PLACE.length - 1), fi = ri(R, 0, FORM_R.length - 1);
      return { type: "act", media: MEDIA.ba, q: FORM_R[fi](PLACE[pi], lat, h), opts: shuffle(R, RQ.slice()), ans: SEASON[s].name, rev: false, v: `${pi}.${fi}` };
    };
  }
  const RV = (lv, lat, s, look) => {
    const h = fmt(noon(lat, s)), sn = SEASON[s].name;
    return { id: `r${lat}${s}`, lv, a: -1, ans: sn, grp: SEASON[s].grp, col: "ba", name: `北緯${lat}°で南中高度${h}：${sn}`, look,
      key: "南中高度は、夏至のころ1年でいちばん高く、冬至のころ1年でいちばん低くなります。",
      why: `北緯${lat}°では、夏至のころは${fmt(noon(lat, "g"))}、春分・秋分のころは${fmt(noon(lat, "b"))}、冬至のころは${fmt(noon(lat, "t"))}です。${h}は${sn}です。`,
      src: ["takasa", "nagasa"], make: rmake(lat, s), lat, s };
  };
  // 決まりの問題。ans：答え、ws：まちがいの選び肢の候補（やさしいは2つ、ほかは3つ使う）、sit：問いの言い方
  function fact(col, sit, ans, ws) {
    return (R, lv) => {
      const si = ri(R, 0, sit.length - 1), ds = pickN(R, ws, lv === 0 ? 2 : 3);
      return { type: "fact", media: MEDIA[col], q: sit[si], opts: shuffle(R, [ans, ...ds]), ans, rev: false, v: `${si}:${ds.map((d) => ws.indexOf(d)).join(".")}` };
    };
  }
  const F = (id, lv, col, src, name, look, key, why, sit, ans, ws) => ({ id, lv, a: -1, ans, grp: null, col, name, look, key, why, src: [src], make: fact(col, sit, ans, ws) });

  const KINDS = [
    // ---- やさしい ----
    N(0, 30, "b", "春分・秋分のころは、赤緯が0°です。"),
    N(0, 35, "b", "春分・秋分のころは、赤緯が0°です。"),
    N(0, 40, "b", "春分・秋分のころは、赤緯が0°です。"),
    F("riyu", 0, "kimari", "kisetsu", "季節が変わるのは、地球が自転軸を傾けたまま公転するから", "太陽までの距離のせいではありません。", "地球が自転軸を傾けたまま太陽の周りを回るので、季節が変わります。",
      "国立天文台「暦Wiki 季節はなぜ変化するのか？」は、季節の変化は、地球が自転軸を傾けたまま公転することで起こり、太陽からの距離の変化が原因ではないとしています。",
      ["季節が変わるのは、なぜ？", "春・夏・秋・冬があるのは、どうして？", "国立天文台の暦Wikiで、季節が変わる理由は？"], "自転軸が傾いたまま公転するから", ["太陽までの距離が大きく変わるから", "月の満ち欠けが変わるから", "太陽の大きさが変わるから", "雲の量が変わるから", "地球の自転が止まるから"]),
    F("takai", 0, "nagasa", "nagasa", "南中高度が高いと、昼は長い", "高い所にある太陽は、長く空にいます。", "南中高度が高くなると、昼は長く、夜は短くなります。",
      "国立天文台「暦Wiki 昼や夜の長さの季節変化」は、南中高度が高くなると昼は長く、夜は短くなるとしています。",
      ["南中高度が高くなると、昼の長さは？", "太陽が高く上がるころ、昼は？", "国立天文台の暦Wikiで、南中高度が高いときの昼の長さは？"], "長くなる", ["短くなる", "変わらない", "夜と同じになる", "なくなる"]),
    // ---- ふつう ----
    N(1, 30, "g", "夏至のころは、赤緯が＋23.4°です。"),
    N(1, 35, "g", "夏至のころは、赤緯が＋23.4°です。"),
    N(1, 43, "g", "夏至のころは、赤緯が＋23.4°です。"),
    N(1, 30, "t", "冬至のころは、赤緯が−23.4°です。"),
    N(1, 35, "t", "冬至のころは、赤緯が−23.4°です。"),
    N(1, 43, "t", "冬至のころは、赤緯が−23.4°です。"),
    F("katamuki", 1, "kimari", "kisetsu", "地球の自転軸は公転面に対して約23.4°傾いている", "90°の4分の1より、少し小さい角度です。", "地球の自転軸は、公転面に対して約23.4°傾いています。",
      "国立天文台「暦Wiki 季節はなぜ変化するのか？」は、地球の自転軸が公転面に対して約23.4°傾いているとしています。",
      ["地球の自転軸は、公転面に対して約何°傾いている？", "季節をつくる、地軸の傾きは約何°？", "国立天文台の暦Wikiで、自転軸の傾きは？"], "約23.4°", ["約10°", "約45°", "約66.6°", "約90°", "約5°"]),
    F("hikui", 1, "nagasa", "nagasa", "南中高度が低いと、昼は短い", "低い所にある太陽は、すぐに沈みます。", "南中高度が低くなると、昼は短く、夜は長くなります。",
      "国立天文台「暦Wiki 昼や夜の長さの季節変化」は、南中高度が低くなると昼は短く、夜は長くなるとしています。",
      ["南中高度が低くなると、昼の長さは？", "太陽があまり高く上がらないころ、昼は？", "国立天文台の暦Wikiで、南中高度が低いときの昼の長さは？"], "短くなる", ["長くなる", "変わらない", "夜と同じになる", "なくなる"]),
    F("ido", 1, "nagasa", "nagasa", "昼と夜の長さの変化の度合いは、緯度で異なる", "同じ季節でも、北と南で差があります。", "季節による昼と夜の長さの変わり方は、緯度によって異なります。",
      "国立天文台「暦Wiki 昼や夜の長さの季節変化」は、昼や夜の長さの変化の度合いは緯度によって異なるとしています。",
      ["季節による昼と夜の長さの変わり方は、何によって異なる？", "昼の長さの変化の大きさは、何で変わる？", "国立天文台の暦Wikiで、変化の度合いが異なる理由は？"], "緯度", ["経度", "標高", "海までの距離", "天気", "人口"]),
    // ---- むずかしい ----
    RV(2, 35, "g", "季節がちがうと、南中高度は変わります。"),
    RV(2, 35, "t", "季節がちがうと、南中高度は変わります。"),
    RV(2, 40, "b", "夏至と冬至のちょうど中ほどです。"),
    RV(2, 30, "g", "季節がちがうと、南中高度は変わります。"),
    RV(2, 43, "t", "季節がちがうと、南中高度は変わります。"),
    N(2, 50, "g", "夏至のころは、赤緯が＋23.4°です。"),
    N(2, 40, "t", "冬至のころは、赤緯が−23.4°です。"),
    F("sa", 2, "kimari", "kisetsu", "夏至と冬至の南中高度の差は、地軸の傾きの2倍（46.8°）", "同じ場所の、夏と冬の高さの差です。", "同じ場所の夏至と冬至の南中高度の差は、地軸の傾き23.4°の2倍で46.8°です。",
      "夏至のころの赤緯は＋23.4°、冬至のころは−23.4°です。だから南中高度の差は 23.4° × 2 ＝ 46.8° です（地軸の傾き約23.4°は国立天文台「暦Wiki」）。",
      ["同じ場所の夏至と冬至の南中高度は、何°ちがう？", "夏至のころと冬至のころで、南中高度の差は？", "地軸の傾き23.4°から考えて、夏と冬の南中高度の差は？"], "46.8°", ["23.4°", "66.6°", "90°", "35°", "0°"]),
    F("nashi", 2, "kimari", "kisetsu", "自転軸が公転面に垂直だと、季節変化は生じない", "水星や金星が例にあがっています。", "自転軸が公転面に垂直だと、季節変化は生じません。",
      "国立天文台「暦Wiki 季節はなぜ変化するのか？」は、自転軸が公転面に垂直だと季節変化が生じないとして、水星や金星を例にあげています。",
      ["自転軸が公転面に垂直な惑星では、季節の変化は？", "もし地球の自転軸が公転面に垂直だったら、季節は？", "水星や金星のように、自転軸がほぼ垂直なとき、季節変化は？"], "生じない", ["とても極端になる", "南北で逆になる", "1年中夏になる", "1年中冬になる"]),
    F("shubun", 2, "nagasa", "hito", "春分・秋分でも、昼と夜の長さは等しくない", "日の出入りは太陽の上辺で決めます。", "春分・秋分のころも、昼と夜の長さは等しくありません。昼のほうが少し長くなります。",
      "国立天文台「暦Wiki 昼と夜の等しい日」は、春秋分でも昼と夜は等しくなく、日の出入りを太陽の上辺で決めることなどで昼が長くなるとしています。",
      ["春分・秋分のころの昼と夜の長さは？", "春分の日と秋分の日。昼と夜の長さは？", "国立天文台の暦Wikiで、春秋分の昼と夜は？"], "昼のほうが少し長い", ["ぴったり同じ", "夜のほうが少し長い", "昼のほうがずっと長い", "夜のほうがずっと長い"]),
  ];
  const BY = Object.fromEntries(KINDS.map((k) => [k.id, k]));
  const kindsOf = (lv) => KINDS.filter((k) => k.lv === lv).map((k) => k.id);

  // part:seedOf:begin（shared-workflows の template/parts/data/seedOf.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function seedOf(str) { let h = 2166136261; for (const ch of String(str)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  // part:seedOf:end
  // part:rng:begin（shared-workflows の template/parts/data/rng.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // part:rng:end

  // 1問を作る。tag は「種類|種」（例 "n35g|2026-12-14:d0"）。同じ tag ならいつも同じ問題
  function make(tag) {
    const [kind] = String(tag).split("|"), k = Object.prototype.hasOwnProperty.call(BY, kind) ? BY[kind] : null;
    if (!k) return null;
    const p = k.make(rng(seedOf(tag)), k.lv);
    return { tag, kind, lv: k.lv, name: k.name, look: k.look, key: k.key, why: k.why, grp: k.grp, gwhy: k.grp ? GRP_WHY[k.grp] : "", src: k.src.map((s) => SRC[s]), ...p };
  }
  const keyOf = (P) => `${P.kind}:${P.q}:${P.opts.slice().sort().join("/")}`;

  // part:hardPick:begin（shared-workflows の template/parts/data/hardPick.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function hardPick(date, pool, extra, n) { const ord = (a) => a.slice().sort((x, y) => seedOf("hard-order:" + x) - seedOf("hard-order:" + y)), p = ord(pool), e = ord(extra || []); while (p.length < 2 * n && e.length) p.push(e.shift()); const s = (Math.floor(Date.parse(date) / 864e5) * n) % p.length; return Array.from({ length: Math.min(n, p.length) }, (_, i) => p[(s + i) % p.length]); }
  // part:hardPick:end
  // 2026-12-24 から上級の種類は前の日と重ならないよう回して選ぶ（上級が前の日と同じ種類 63%。5種類から3つをでたらめに選ぶと6割重なる）。
  // 足りない種類は「ふつう」から足す。今日のむずかしい1問は上級の3種類のほかから選ぶ。過去の日の問題は変えない
  const HARD_ROT_FROM = "2026-12-24";
  const hardWin = (date) => hardPick(date, kindsOf(2), kindsOf(1), 3);
  function dailyTags(date) {
    const R = rng(seedOf("day:" + date)), e = pickN(R, kindsOf(0), 2), n = pickN(R, kindsOf(1), 2), h = pickN(R, date >= HARD_ROT_FROM ? kindsOf(2).filter((x) => !hardWin(date).includes(x)) : kindsOf(2), 1);
    return [...e, ...n, ...h].map((id, i) => `${id}|${date}:d${i}`);
  }
  function hardTags(date) {
    if (date >= HARD_ROT_FROM) return hardWin(date).map((id, i) => `${id}|${date}:h${i}`);
    const dh = dailyTags(date)[4].split("|")[0], R = rng(seedOf("hard:" + date)), h = pickN(R, kindsOf(2).filter((x) => x !== dh), 3);
    return h.map((id, i) => `${id}|${date}:h${i}`);
  }

  const NCH = { KINDS, BY, GROUPS, GRP_WHY, LV, SRC, SEASON, TILT, noon, fmt, MEDIA, kindsOf, seedOf, rng, make, keyOf, dailyTags, hardTags, pickN };
  if (typeof module !== "undefined" && module.exports) module.exports = NCH; else root.NCH = NCH;
})(typeof self !== "undefined" ? self : this);
