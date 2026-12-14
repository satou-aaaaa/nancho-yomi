// アプリのアイコン（icon-192.png・icon-512.png）を作る。紺の地に、地平線の上の太陽と、真南で高く上がる道すじ（南中高度）。
// 使い方: node tools/make-icons.cjs（qa/ の playwright を使う）
const path = require("path");
const { chromium } = require(path.join(__dirname, "..", "qa", "node_modules", "playwright"));
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const s of [192, 512]) {
    const p = await b.newPage({ viewport: { width: s, height: s } });
    await p.setContent(`<body style="margin:0"><svg width="${s}" height="${s}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <rect width="100" height="100" fill="#123554"/>
      <rect y="76" width="100" height="24" fill="#0b1f33"/><path d="M8 76 H92" stroke="#fffdf7" stroke-width="4" stroke-linecap="round"/>
      <path d="M12 76 A38 52 0 0 1 88 76" fill="none" stroke="#fffdf7" stroke-width="3" stroke-dasharray="2 5" stroke-linecap="round"/>
      <path d="M50 76 V30" stroke="#f6d77a" stroke-width="3" stroke-linecap="round"/><path d="M50 76 L70 52" stroke="#fffdf7" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>
      <circle cx="50" cy="22" r="11" fill="#f6d77a"/>
      </svg></body>`);
    await p.screenshot({ path: path.join(__dirname, "..", `icon-${s}.png`), clip: { x: 0, y: 0, width: s, height: s } });
  }
  await b.close();
})();
