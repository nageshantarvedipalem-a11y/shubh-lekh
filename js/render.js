// Canvas renderer shared by the VIDEO and PDF formats.
// Everything is drawn in a 1080 x 1920 (9:16) coordinate space.
const W = 1080, H = 1920, VIDEO_SECONDS = 22;
const FONTS = {
  script: "'Great Vibes', cursive",
  serif: "'Cormorant Garamond', Georgia, serif",
  caps: "'Cinzel', Georgia, serif",
  deva: "'Tiro Devanagari Hindi', 'Cormorant Garamond', serif",
};

async function loadFonts() {
  const list = ["120px 'Great Vibes'", "40px 'Cormorant Garamond'", "italic 40px 'Cormorant Garamond'", "600 40px 'Cormorant Garamond'", "40px 'Cinzel'", "600 40px 'Cinzel'", "40px 'Tiro Devanagari Hindi'"];
  list.push("60px 'Pinyon Script'");
  try { await Promise.all(list.map(f => document.fonts.load(f, "अ Aa"))); } catch (e) {}
  if (typeof loadPearl === "function") await loadPearl();
  if (typeof loadTemple === "function") await loadTemple();
}

// deterministic pseudo random
function rnd(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = x => 1 - Math.pow(1 - clamp(x), 3);
function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
}

// ---------- decorations ----------
function drawBackground(c, th, t) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, th.bg1); g.addColorStop(0.55, th.bg2); g.addColorStop(1, th.bg1);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const r = c.createRadialGradient(W / 2, 700, 50, W / 2, 700, 900);
  r.addColorStop(0, hexA(th.accent, 0.22 + 0.04 * Math.sin(t * 1.5))); r.addColorStop(1, hexA(th.accent, 0));
  c.fillStyle = r; c.fillRect(0, 0, W, H);
  // subtle pattern
  c.fillStyle = hexA(th.primary, th.motif === "garden" ? 0.07 : 0.09);
  for (let y = 40; y < H; y += 60) for (let x = (y / 60 % 2) * 30 + 20; x < W; x += 60) {
    c.beginPath(); c.arc(x, y, th.motif === "temple" ? 2.4 : 1.8, 0, 7); c.fill();
  }
}

function drawFrame(c, th) {
  c.save();
  c.strokeStyle = th.primary; c.lineWidth = 4; c.strokeRect(36, 36, W - 72, H - 72);
  c.lineWidth = 1.5; c.strokeRect(54, 54, W - 108, H - 108);
  // corner ornaments
  [[54, 54, 1, 1], [W - 54, 54, -1, 1], [54, H - 54, 1, -1], [W - 54, H - 54, -1, -1]].forEach(([x, y, sx, sy]) => {
    c.save(); c.translate(x, y); c.scale(sx, sy);
    c.beginPath(); c.moveTo(0, 90); c.quadraticCurveTo(10, 10, 90, 0); c.stroke();
    c.beginPath(); c.arc(26, 26, 9, 0, 7); c.fillStyle = th.primary; c.fill();
    c.restore();
  });
  c.restore();
}

function drawArch(c, th, glow) {
  c.save();
  c.shadowColor = hexA(th.accent, 0.8); c.shadowBlur = 30 * glow;
  c.strokeStyle = th.primary; c.lineWidth = 6;
  const L = 130, R = W - 130, top = 330, base = 1700;
  c.beginPath();
  c.moveTo(L, base); c.lineTo(L, 720);
  // mughal / jharokha arch with scallops
  c.bezierCurveTo(L, 520, W / 2 - 220, 470, W / 2, top);
  c.bezierCurveTo(W / 2 + 220, 470, R, 520, R, 720);
  c.lineTo(R, base); c.stroke();
  c.lineWidth = 2; c.shadowBlur = 0;
  c.beginPath(); c.moveTo(L + 26, base); c.lineTo(L + 26, 730);
  c.bezierCurveTo(L + 26, 545, W / 2 - 200, 500, W / 2, 372);
  c.bezierCurveTo(W / 2 + 200, 500, R - 26, 545, R - 26, 730); c.lineTo(R - 26, base); c.stroke();
  // finial
  c.fillStyle = th.primary;
  c.beginPath(); c.moveTo(W / 2, top - 70); c.quadraticCurveTo(W / 2 + 22, top - 30, W / 2, top - 6); c.quadraticCurveTo(W / 2 - 22, top - 30, W / 2, top - 70); c.fill();
  c.restore();
}

function drawBell(c, th, x, len, t, i) {
  const ang = 0.13 * Math.sin(t * 2.2 + i * 1.3);
  c.save(); c.translate(x, 0); c.rotate(ang);
  c.strokeStyle = hexA(th.primary, 0.9); c.lineWidth = 3;
  c.beginPath(); c.moveTo(0, 0); c.lineTo(0, len); c.stroke();
  // flowers on the rope
  for (let y = 30; y < len - 20; y += 38) {
    c.fillStyle = th.petals[(y / 38 | 0) % th.petals.length];
    c.beginPath(); c.arc(0, y, 11, 0, 7); c.fill();
  }
  c.translate(0, len);
  const g = c.createLinearGradient(-40, 0, 40, 0);
  g.addColorStop(0, "#8a6418"); g.addColorStop(0.45, "#f7dc84"); g.addColorStop(1, "#7a5512");
  c.fillStyle = g;
  c.beginPath(); c.moveTo(-10, 0); c.bezierCurveTo(-36, 18, -30, 60, -46, 82); c.lineTo(46, 82); c.bezierCurveTo(30, 60, 36, 18, 10, 0); c.closePath(); c.fill();
  c.fillStyle = "#6b4a10"; c.beginPath(); c.arc(4 * Math.sin(t * 4 + i), 90, 9, 0, 7); c.fill();
  c.restore();
}

function drawGarland(c, th, t) {
  const y0 = 70, sag = 120;
  for (let k = 0; k < 2; k++) {
    const x0 = k ? W / 2 : 0, x1 = k ? W : W / 2;
    for (let i = 0; i <= 26; i++) {
      const u = i / 26, x = x0 + (x1 - x0) * u;
      const y = y0 + sag * 4 * u * (1 - u) + 3 * Math.sin(t * 2 + i);
      c.fillStyle = th.petals[i % th.petals.length];
      c.beginPath(); c.arc(x, y, 16, 0, 7); c.fill();
      c.fillStyle = hexA("#000000", 0.12); c.beginPath(); c.arc(x + 4, y + 4, 6, 0, 7); c.fill();
    }
  }
}

function drawFlame(c, x, y, s, t, seed) {
  const f = 1 + 0.12 * Math.sin(t * 13 + seed) + 0.06 * Math.sin(t * 29 + seed);
  const glow = c.createRadialGradient(x, y - 30 * s, 5, x, y - 30 * s, 130 * s);
  glow.addColorStop(0, "rgba(255,200,90,0.55)"); glow.addColorStop(1, "rgba(255,160,40,0)");
  c.fillStyle = glow; c.fillRect(x - 140 * s, y - 170 * s, 280 * s, 280 * s);
  c.save(); c.translate(x, y); c.scale(s, s * f);
  const g = c.createLinearGradient(0, -70, 0, 0);
  g.addColorStop(0, "#fff7c2"); g.addColorStop(0.5, "#ffb52e"); g.addColorStop(1, "#e2531f");
  c.fillStyle = g;
  c.beginPath(); c.moveTo(0, -70); c.bezierCurveTo(22, -35, 18, -4, 0, 0); c.bezierCurveTo(-18, -4, -22, -35, 0, -70); c.fill();
  c.restore();
}

function drawDiya(c, th, x, y, t, s = 1) {
  drawFlame(c, x, y - 8 * s, 0.9 * s, t, x);
  c.save(); c.translate(x, y); c.scale(s, s);
  const g = c.createLinearGradient(-90, 0, 90, 0);
  g.addColorStop(0, "#7a3d12"); g.addColorStop(0.5, "#d9873a"); g.addColorStop(1, "#6e3510");
  c.fillStyle = g;
  c.beginPath(); c.moveTo(-95, 0); c.quadraticCurveTo(0, 95, 95, 0); c.quadraticCurveTo(0, 22, -95, 0); c.fill();
  c.strokeStyle = th.primary; c.lineWidth = 3; c.beginPath(); c.moveTo(-70, 24); c.quadraticCurveTo(0, 60, 70, 24); c.stroke();
  c.restore();
}

function drawRose(c, x, y, r, col, t, seed) {
  c.save(); c.translate(x, y); c.rotate(0.05 * Math.sin(t + seed));
  for (let layer = 0; layer < 4; layer++) {
    const rr = r * (1 - layer * 0.22), n = 6 + layer;
    c.fillStyle = layer % 2 ? col : hexA("#ffffff", 0.25);
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + layer * 0.5;
      c.beginPath(); c.ellipse(Math.cos(a) * rr * 0.45, Math.sin(a) * rr * 0.45, rr * 0.55, rr * 0.38, a, 0, 7);
      c.fillStyle = layer % 2 ? col : hexA(col, 0.75); c.fill();
    }
  }
  c.fillStyle = hexA("#7a2b3a", 0.35); c.beginPath(); c.arc(0, 0, r * 0.18, 0, 7); c.fill();
  c.restore();
}
function drawLeaf(c, x, y, len, ang, col) {
  c.save(); c.translate(x, y); c.rotate(ang); c.fillStyle = col;
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len / 2, -len / 4, len, 0); c.quadraticCurveTo(len / 2, len / 4, 0, 0); c.fill();
  c.restore();
}
function drawBouquet(c, th, x, y, sx, sy, t) {
  c.save(); c.translate(x, y); c.scale(sx, sy);
  for (let i = 0; i < 9; i++) drawLeaf(c, 40 + i * 18, 40 + rnd(i) * 120, 150, -0.6 + i * 0.25 + 0.04 * Math.sin(t + i), hexA(th.accent, 0.85));
  drawRose(c, 120, 110, 95, "#e89aa6", t, 1);
  drawRose(c, 260, 60, 70, "#f4c2c2", t, 2);
  drawRose(c, 60, 260, 70, "#f1b6b9", t, 3);
  drawRose(c, 230, 200, 48, "#ffffff", t, 4);
  c.restore();
}

function drawGopuram(c, th, t) {
  c.save();
  const base = 1830, cx = W / 2;
  c.fillStyle = hexA(th.primary, 0.16); c.strokeStyle = hexA(th.primary, 0.75); c.lineWidth = 3;
  let w = 620, y = base;
  for (let i = 0; i < 7; i++) {
    const h = 62 - i * 3, w2 = w * 0.86;
    c.beginPath(); c.moveTo(cx - w / 2, y); c.lineTo(cx - w2 / 2, y - h); c.lineTo(cx + w2 / 2, y - h); c.lineTo(cx + w / 2, y); c.closePath(); c.fill(); c.stroke();
    for (let k = -3; k <= 3; k++) { c.beginPath(); c.arc(cx + k * w2 / 8, y - h / 2, 6, 0, 7); c.stroke(); }
    y -= h; w = w2;
  }
  // barrel roof + kalasams
  c.beginPath(); c.ellipse(cx, y, w / 2, 40, 0, Math.PI, 0); c.fill(); c.stroke();
  for (let k = -2; k <= 2; k++) {
    c.fillStyle = th.primary; c.beginPath(); c.ellipse(cx + k * w / 6, y - 52, 10, 16, 0, 0, 7); c.fill();
  }
  c.restore();
}
function drawJasmine(c, th, x, t, i) {
  c.save(); c.translate(x, 0); c.rotate(0.03 * Math.sin(t * 1.6 + i));
  for (let y = 20; y < 820; y += 26) {
    c.fillStyle = "#ffffff"; c.beginPath(); c.arc(3 * Math.sin(y / 40), y, 9, 0, 7); c.fill();
    if (y % 104 === 20) { c.fillStyle = "#f29a1d"; c.beginPath(); c.arc(0, y + 13, 11, 0, 7); c.fill(); }
  }
  c.restore();
}
function drawLamp(c, th, x, y, t) {
  c.save(); c.fillStyle = th.primary;
  c.fillRect(x - 6, y - 230, 12, 230);
  c.beginPath(); c.ellipse(x, y, 70, 16, 0, 0, 7); c.fill();
  c.beginPath(); c.ellipse(x, y - 230, 60, 14, 0, 0, 7); c.fill();
  c.restore();
  [-44, 0, 44].forEach((dx, i) => drawFlame(c, x + dx, y - 240, 0.45, t, i * 3 + x));
}

function drawPetals(c, th, t, n = 46) {
  for (let i = 0; i < n; i++) {
    const sp = 90 + rnd(i) * 110;
    const y = ((rnd(i + 9) * (H + 200)) + t * sp) % (H + 200) - 100;
    const x = rnd(i + 3) * W + Math.sin(t * 0.9 + i) * 50;
    c.save(); c.translate(x, y); c.rotate(t * (rnd(i + 5) - 0.5) * 3 + i);
    c.fillStyle = hexA(th.petals[i % th.petals.length], 0.9);
    c.beginPath(); c.ellipse(0, 0, 14 + rnd(i) * 8, 7 + rnd(i + 1) * 4, 0, 0, 7); c.fill();
    c.restore();
  }
}
function drawSparkles(c, th, t) {
  for (let i = 0; i < 36; i++) {
    const a = 0.5 + 0.5 * Math.sin(t * 3 + i * 2.1);
    const x = rnd(i + 50) * W, y = 200 + rnd(i + 80) * (H - 400);
    c.fillStyle = hexA(th.accent, a * 0.8);
    c.beginPath(); c.arc(x, y, 2 + a * 3, 0, 7); c.fill();
  }
}

function drawDecor(c, th, t, opts = {}) {
  drawBackground(c, th, t);
  if (th.motif === "temple") drawGopuram(c, th, t);
  drawSparkles(c, th, t);
  if (th.motif === "palace") {
    drawArch(c, th, 0.7 + 0.3 * Math.sin(t * 2));
    [150, 300, 780, 930].forEach((x, i) => drawBell(c, th, x, [210, 300, 300, 210][i], t, i));
    drawGarland(c, th, t);
    drawDiya(c, th, W / 2, 1780, t);
  } else if (th.motif === "garden") {
    drawBouquet(c, th, 0, 0, 1, 1, t);
    drawBouquet(c, th, W, H, -1, -1, t);
    drawBouquet(c, th, W, 0, -0.7, 0.7, t);
    drawBouquet(c, th, 0, H, 0.7, -0.7, t);
  } else {
    drawJasmine(c, th, 110, t, 0); drawJasmine(c, th, 170, t, 1);
    drawJasmine(c, th, W - 110, t, 2); drawJasmine(c, th, W - 170, t, 3);
    drawLamp(c, th, 150, 1810, t); drawLamp(c, th, W - 150, 1810, t);
  }
  drawFrame(c, th);
  if (!opts.noPetals) drawPetals(c, th, t);
}

// ---------- text helpers ----------
function txt(c, s, x, y, font, color, alpha = 1, opts = {}) {
  if (!s) return;
  c.save(); c.globalAlpha *= alpha; c.font = font; c.fillStyle = color; c.textAlign = opts.align || "center"; c.textBaseline = "middle";
  if (opts.glow) { c.shadowColor = opts.glow; c.shadowBlur = 24; }
  if (opts.spacing) { try { c.letterSpacing = opts.spacing + "px"; } catch (e) {} }
  let size = parseInt(font.match(/(\d+)px/)[1]);
  const maxW = opts.maxW || 700;
  while (c.measureText(s).width > maxW && size > 20) { size -= 2; c.font = font.replace(/\d+px/, size + "px"); }
  c.fillText(s, x, y); c.restore();
}
function wrapLines(c, s, font, maxW) {
  c.font = font; const words = String(s || "").split(/\s+/); const lines = []; let line = "";
  words.forEach(w => { const test = line ? line + " " + w : w; if (c.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test; });
  if (line) lines.push(line); return lines;
}
function para(c, s, x, y, font, color, alpha, lh, maxW = 700) {
  wrapLines(c, s, font, maxW).forEach((l, i) => txt(c, l, x, y + i * lh, font, color, alpha, { maxW }));
}
function divider(c, th, y, alpha = 1, w = 300) {
  c.save(); c.globalAlpha *= alpha; c.strokeStyle = th.primary; c.fillStyle = th.primary; c.lineWidth = 2;
  c.beginPath(); c.moveTo(W / 2 - w / 2, y); c.lineTo(W / 2 - 18, y); c.moveTo(W / 2 + 18, y); c.lineTo(W / 2 + w / 2, y); c.stroke();
  c.translate(W / 2, y); c.rotate(Math.PI / 4); c.fillRect(-8, -8, 16, 16); c.restore();
}

// scene envelope: fades in over 0.8s, out over 0.6s
function env(t, a, b) {
  if (t < a || t > b) return 0;
  return Math.min(ease((t - a) / 0.8), b >= VIDEO_SECONDS ? 1 : ease((b - t) / 0.6));
}

// ---------- content ----------
function namesBlock(c, th, d, y, a, scale = 1) {
  txt(c, d.groom, W / 2, y, `${Math.round(150 * scale)}px ${FONTS.script}`, th.accent, a, { glow: hexA(th.accent, 0.6) });
  txt(c, "weds", W / 2, y + 120 * scale, `italic ${Math.round(54 * scale)}px ${FONTS.serif}`, th.text, a);
  txt(c, d.bride, W / 2, y + 240 * scale, `${Math.round(150 * scale)}px ${FONTS.script}`, th.accent, a, { glow: hexA(th.accent, 0.6) });
}

function drawVideoFrame(c, th, d, t) {
  if (th.premium === "pearl") return drawPearlVideo(c, d, t);
  if (th.premium === "temple") return drawTempleVideo(c, d, t);
  drawDecor(c, th, t);
  const evs = (d.events || []).filter(e => e.name).slice(0, 6);
  // S1 blessing
  let a = env(t, 0.8, 4.4);
  if (a) {
    txt(c, d.blessing, W / 2, 760, `52px ${FONTS.deva}`, th.accent, a, { glow: hexA(th.accent, .5) });
    divider(c, th, 850, a);
    para(c, d.family, W / 2, 940, `italic 44px ${FONTS.serif}`, th.text, a, 58);
  }
  // S2 names
  a = env(t, 4.6, 9.4);
  if (a) {
    const s = 0.9 + 0.1 * ease((t - 4.6) / 1.5);
    txt(c, "TOGETHER WITH THEIR FAMILIES", W / 2, 700, `600 34px ${FONTS.caps}`, th.text, a, { spacing: 4 });
    namesBlock(c, th, d, 880, a, s);
  }
  // S3 date & venue
  a = env(t, 9.6, 13.6);
  if (a) {
    txt(c, "SAVE THE DATE", W / 2, 680, `600 40px ${FONTS.caps}`, th.primary, a, { spacing: 6 });
    divider(c, th, 740, a);
    txt(c, fmtDate(d.date, { weekday: "long" }), W / 2, 830, `italic 56px ${FONTS.serif}`, th.text, a);
    txt(c, fmtDate(d.date, { day: "numeric", month: "long", year: "numeric" }), W / 2, 930, `600 80px ${FONTS.serif}`, th.accent, a, { glow: hexA(th.accent, .5) });
    txt(c, fmtTime(d.time), W / 2, 1030, `44px ${FONTS.serif}`, th.text, a);
    divider(c, th, 1110, a);
    txt(c, d.venue, W / 2, 1200, `600 58px ${FONTS.serif}`, th.accent, a);
    txt(c, d.city, W / 2, 1275, `italic 44px ${FONTS.serif}`, th.text, a);
  }
  // S4 events
  a = env(t, 13.8, 18.4);
  if (a) {
    txt(c, "THE CELEBRATIONS", W / 2, 560, `600 42px ${FONTS.caps}`, th.primary, a, { spacing: 5 });
    divider(c, th, 620, a);
    const bottom = th.motif === "temple" ? 1300 : 1600, gap = Math.min(170, (bottom - 730) / Math.max(1, evs.length - 1));
    evs.forEach((e, i) => {
      const ea = a * ease((t - 14.2 - i * 0.45) / 0.7), y = 730 + i * gap;
      txt(c, e.name, W / 2, y, `76px ${FONTS.script}`, th.accent, ea, { maxW: 640 });
      txt(c, [fmtDate(e.date, { day: "numeric", month: "short", weekday: "short" }), fmtTime(e.time).replace(" onwards", ""), e.place].filter(Boolean).join("  ·  "), W / 2, y + 66, `38px ${FONTS.serif}`, th.text, ea, { maxW: 620 });
    });
  }
  // S5 closing
  a = env(t, 18.6, VIDEO_SECONDS + 1);
  if (a) {
    const n = wrapLines(c, d.story || "We can't wait to celebrate with you!", `italic 46px ${FONTS.serif}`, 700).length;
    para(c, d.story || "We can't wait to celebrate with you!", W / 2, 640, `italic 46px ${FONTS.serif}`, th.text, a, 60);
    const ny = 640 + n * 60 + 150;
    namesBlock(c, th, d, ny, a, 0.75);
    txt(c, "YOUR PRESENCE IS OUR BLESSING", W / 2, ny + 330, `600 34px ${FONTS.caps}`, th.primary, a, { spacing: 4 });
    if (d.phone) txt(c, "RSVP  " + d.phone, W / 2, ny + 395, `40px ${FONTS.serif}`, th.text, a);
  }
  // opening doors (0 – 1.6s)
  if (t < 1.8) {
    const p = ease(t / 1.6), off = p * W / 2;
    [[-off, 0], [W / 2 + off, 1]].forEach(([x, k]) => {
      c.fillStyle = th.bg1; c.fillRect(x, 0, W / 2, H);
      c.strokeStyle = th.primary; c.lineWidth = 6; c.strokeRect(x + 30, 30, W / 2 - 60, H - 60);
      c.fillStyle = th.primary; c.beginPath(); c.arc(k ? x + 60 : x + W / 2 - 60, H / 2, 18, 0, 7); c.fill();
    });
  }
}

// PDF pages (static)
function drawPdfPage(c, th, d, page) {
  if (th.premium === "pearl") return drawPearlPdf(c, d, page);
  if (th.premium === "temple") return drawTemplePdf(c, d, page);
  const t = 2.2;
  drawDecor(c, th, t, { noPetals: page === 2 });
  const up = th.motif === "temple" ? 200 : 0;
  c.save(); c.translate(0, -up);
  if (page === 1) {
    txt(c, d.blessing, W / 2, 560, `46px ${FONTS.deva}`, th.accent, 1);
    divider(c, th, 625);
    para(c, d.family, W / 2, 690, `italic 38px ${FONTS.serif}`, th.text, 1, 50);
    para(c, d.invite, W / 2, 820, `italic 36px ${FONTS.serif}`, th.text, 1, 48, 720);
    namesBlock(c, th, d, 990, 1, 0.85);
    divider(c, th, 1290);
    txt(c, fmtDate(d.date), W / 2, 1370, `600 52px ${FONTS.serif}`, th.accent, 1);
    txt(c, fmtTime(d.time), W / 2, 1435, `38px ${FONTS.serif}`, th.text, 1);
    txt(c, d.venue, W / 2, 1520, `600 48px ${FONTS.serif}`, th.accent, 1);
    txt(c, d.city, W / 2, 1580, `italic 38px ${FONTS.serif}`, th.text, 1);
  } else {
    txt(c, "THE CELEBRATIONS", W / 2, 520, `600 44px ${FONTS.caps}`, th.primary, 1, { spacing: 5 });
    divider(c, th, 585);
    const pe = (d.events || []).filter(e => e.name).slice(0, 6), pgap = Math.min(165, (up ? 640 : 800) / Math.max(1, pe.length));
    pe.forEach((e, i) => {
      const y = 690 + i * pgap;
      txt(c, e.name, W / 2, y, `74px ${FONTS.script}`, th.accent, 1, { maxW: 640 });
      txt(c, [fmtDate(e.date, { weekday: "short", day: "numeric", month: "short" }), fmtTime(e.time).replace(" onwards", ""), e.place].filter(Boolean).join("  ·  "), W / 2, y + 64, `36px ${FONTS.serif}`, th.text, 1, { maxW: 620 });
    });
    const yb = up ? 1450 : 1700;
    txt(c, "YOUR PRESENCE IS OUR BLESSING", W / 2, yb - 70, `600 30px ${FONTS.caps}`, th.primary, 1, { spacing: 4 });
    txt(c, d.groom + "  &  " + d.bride, W / 2, yb, `70px ${FONTS.script}`, th.accent, 1, { maxW: 640 });
    if (d.phone) txt(c, "RSVP  " + d.phone, W / 2, yb + 70, `34px ${FONTS.serif}`, th.text, 1);
  }
  c.restore();
}

// ---------- background music for the video (generated, royalty-free) ----------
function scheduleMusic(ac, dest, start, dur) {
  const notes = [0, 2, 4, 7, 9, 12, 9, 7, 4, 2, 4, 7, 9, 7, 4, 2]; // pentatonic phrase
  const base = 261.63;
  // drone
  [base / 2, base * 0.75].forEach(f => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = "sine"; o.frequency.value = f; g.gain.value = 0.0001;
    g.gain.exponentialRampToValueAtTime(0.05, start + 2); g.gain.setValueAtTime(0.05, start + dur - 2); g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g); g.connect(dest); o.start(start); o.stop(start + dur);
  });
  for (let i = 0, tt = start + 1.6; tt < start + dur - 1; i++, tt += 0.62) {
    const f = base * Math.pow(2, notes[i % notes.length] / 12);
    [1, 2.01, 3.02].forEach((h, k) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = "sine"; o.frequency.value = f * h;
      g.gain.setValueAtTime(0.0001, tt); g.gain.exponentialRampToValueAtTime(0.09 / (k + 1), tt + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, tt + 1.4);
      o.connect(g); g.connect(dest); o.start(tt); o.stop(tt + 1.5);
    });
  }
}

// ---------- exports ----------
async function exportPDF(d) {
  await loadFonts();
  const th = THEMES[d.theme] || THEMES.royal;
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF({ unit: "px", format: [W, H], orientation: "portrait", hotfixes: ["px_scaling"] });
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const c = cv.getContext("2d");
  for (let p = 1; p <= 2; p++) {
    drawPdfPage(c, th, d, p);
    if (p > 1) pdf.addPage([W, H], "portrait");
    pdf.addImage(cv.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, W, H);
  }
  pdf.save(`${d.groom}-weds-${d.bride}-invite.pdf`.replace(/\s+/g, "-"));
}

async function recordVideo(d, onProgress, withMusic = true) {
  await loadFonts();
  const th = THEMES[d.theme] || THEMES.royal;
  const scale = 720 / W;
  const cv = document.createElement("canvas"); cv.width = 720; cv.height = 1280; const c = cv.getContext("2d");
  const stream = cv.captureStream(30);
  let ac;
  if (withMusic) {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const dest = ac.createMediaStreamDestination();
    scheduleMusic(ac, dest, ac.currentTime + 0.05, VIDEO_SECONDS);
    dest.stream.getAudioTracks().forEach(tr => stream.addTrack(tr));
  }
  const types = ["video/mp4;codecs=avc1,mp4a", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm"];
  const mime = types.find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || "";
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 6_000_000 });
  const chunks = []; rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  const done = new Promise(r => rec.onstop = r);
  rec.start(250);
  const t0 = performance.now();
  await new Promise(resolve => {
    (function frame() {
      const t = (performance.now() - t0) / 1000;
      c.setTransform(scale, 0, 0, scale, 0, 0);
      drawVideoFrame(c, th, d, Math.min(t, VIDEO_SECONDS));
      onProgress && onProgress(Math.min(1, t / VIDEO_SECONDS));
      if (t < VIDEO_SECONDS) requestAnimationFrame(frame); else resolve();
    })();
  });
  rec.stop(); await done; if (ac) ac.close();
  const ext = mime.includes("mp4") ? "mp4" : "webm";
  return { blob: new Blob(chunks, { type: mime || "video/webm" }), ext };
}
