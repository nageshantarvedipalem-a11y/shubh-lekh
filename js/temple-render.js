// "Mandir Sunset" premium theme: painted temple artwork from Canva, temple doors that open,
// swinging bells, swaying banana leaves and brass lamps. Video + PDF.
// Needs render.js (W, H, ease, clamp, rnd) and pearl-render.js (pt, wrapPt, cover, dust, vignette, win, stag).
const TEMPLE = {};
const TEMPLE_SRC = {
  hero: "assets/temple-hero.jpg", gopuram: "assets/temple-gopuram.webp", bananaL: "assets/temple-banana-l.webp",
  bananaR: "assets/temple-banana-r.webp", lamp: "assets/temple-lamp.webp", jasmine: "assets/temple-jasmine.webp", bells: "assets/temple-bells.webp",
};
let templeReady;
function loadTemple() {
  if (!templeReady) templeReady = Promise.all(Object.entries(TEMPLE_SRC).map(([k, src]) => new Promise(res => {
    const im = new Image(); im.onload = () => { TEMPLE[k] = im; res(); }; im.onerror = res; im.src = src;
  })));
  return templeReady;
}
const T_SCRIPT = "'Great Vibes', cursive";
const T_CREAM = "#fbeed2", T_GOLD = "#e3c36f", T_MUTED = "#e8d3a8";

// draw an image by width at x (left), y (top)
function tImg(c, im, x, y, w, a = 1) {
  if (!im || a <= 0) return; const h = im.height * w / im.width;
  c.save(); c.globalAlpha *= a; c.drawImage(im, x, y, w, h); c.restore(); return h;
}
// hanging strand that swings from its top-centre
function tSwing(c, im, cx, top, w, ang, a = 1) {
  if (!im || a <= 0) return; const h = im.height * w / im.width;
  c.save(); c.globalAlpha *= a; c.translate(cx, top); c.rotate(ang); c.drawImage(im, -w / 2, 0, w, h); c.restore();
}
// leaf cluster that sways from its bottom edge
function tSway(c, im, x, bottom, w, ang, flip = false, a = 1) {
  if (!im || a <= 0) return; const h = im.height * w / im.width;
  c.save(); c.globalAlpha *= a; c.translate(x + (flip ? w : 0), bottom); c.rotate(ang); if (flip) c.scale(-1, 1);
  c.drawImage(im, 0, -h, w, h); c.restore();
}
function tGold(c, y0, y1) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, "#fff0c2"); g.addColorStop(.45, "#e3c36f"); g.addColorStop(1, "#b88a35"); return g;
}
function tText(c, s, x, y, size, family, fill, a = 1, opts = {}) {
  if (fill === "gold2") fill = tGold(c, y - size * .55, y + size * .45);
  pt(c, s, x, y, size, family, fill, a, opts);
}
// rich maroon wall with gold kolam dots and a double gold border
function templeBg(c, t = 0, border = true) {
  const g = c.createRadialGradient(W / 2, H * .42, 80, W / 2, H / 2, H * .8);
  g.addColorStop(0, "#7d1a2a"); g.addColorStop(.55, "#561020"); g.addColorStop(1, "#2c050c");
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = "rgba(227,195,111,.07)";
  for (let y = 40; y < H; y += 80) for (let x = (y / 80 % 2) * 40 + 20; x < W; x += 80) {
    c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill();
  }
  if (!border) return;
  c.strokeStyle = "rgba(227,195,111,.75)"; c.lineWidth = 3; c.strokeRect(34, 34, W - 68, H - 68);
  c.strokeStyle = "rgba(227,195,111,.35)"; c.lineWidth = 1.5; c.strokeRect(48, 48, W - 96, H - 96);
  [[34, 34], [W - 34, 34], [34, H - 34], [W - 34, H - 34]].forEach(([x, y]) => {
    c.save(); c.translate(x, y); c.rotate(Math.PI / 4); c.fillStyle = "#e3c36f"; c.fillRect(-11, -11, 22, 22); c.restore();
  });
}
function tOrn(c, y, a = 1, w = 300) {
  c.save(); c.globalAlpha *= a;
  const g = c.createLinearGradient(W / 2 - w / 2, 0, W / 2 + w / 2, 0);
  g.addColorStop(0, "rgba(227,195,111,0)"); g.addColorStop(.4, "#e3c36f"); g.addColorStop(.6, "#e3c36f"); g.addColorStop(1, "rgba(227,195,111,0)");
  c.strokeStyle = g; c.lineWidth = 2; c.beginPath(); c.moveTo(W / 2 - w / 2, y); c.lineTo(W / 2 + w / 2, y); c.stroke();
  c.fillStyle = "#e3c36f"; c.translate(W / 2, y);
  for (let i = 0; i < 8; i++) { c.rotate(Math.PI / 4); c.beginPath(); c.ellipse(0, -11, 4, 10, 0, 0, 7); c.fill(); }
  c.restore();
}
function tRosette(c, x, y, r) {
  c.save(); c.translate(x, y); c.fillStyle = "#d9b45a";
  for (let i = 0; i < 8; i++) { c.rotate(Math.PI / 4); c.beginPath(); c.ellipse(0, -r * .55, r * .2, r * .45, 0, 0, 7); c.fill(); }
  c.fillStyle = "#7a4d12"; c.beginPath(); c.arc(0, 0, r * .22, 0, 7); c.fill();
  c.fillStyle = "#f6dc93"; c.beginPath(); c.arc(-r * .06, -r * .06, r * .1, 0, 7); c.fill(); c.restore();
}
// one carved temple door leaf (w x h); mirror puts the knocker on the left edge
function templeDoor(c, x, y, w, h, mirror = false) {
  c.save(); c.translate(x, y);
  const g = c.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, mirror ? "#4a0c16" : "#6a1524"); g.addColorStop(.5, "#5a1020"); g.addColorStop(1, mirror ? "#6a1524" : "#4a0c16");
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  const m = Math.max(14, w * .05), bw = Math.max(5, w * .016);
  c.strokeStyle = "#d9b45a"; c.lineWidth = bw; c.strokeRect(m, m, w - 2 * m, h - 2 * m);
  // studs along frame
  c.fillStyle = "#e9c97a";
  const sr = Math.max(2.5, w * .009);
  for (let yy = m * 2; yy < h - m; yy += w * .07) { c.beginPath(); c.arc(m, yy, sr, 0, 7); c.arc(w - m, yy, sr, 0, 7); c.fill(); }
  // carved panels
  const cols = 2, rows = 5, px = m * 2.1, py = m * 2.1, pw = (w - px * 2 - m * (cols - 1)) / cols, ph = (h - py * 2 - m * (rows - 1)) / rows;
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
    const X = px + k * (pw + m), Y = py + r * (ph + m);
    const pg = c.createLinearGradient(X, Y, X + pw, Y + ph); pg.addColorStop(0, "#741a2b"); pg.addColorStop(1, "#4b0d18");
    c.fillStyle = pg; c.beginPath(); c.roundRect(X, Y, pw, ph, Math.min(pw, ph) * .12); c.fill();
    c.strokeStyle = "rgba(233,201,122,.85)"; c.lineWidth = bw * .55; c.stroke();
    c.strokeStyle = "rgba(233,201,122,.35)"; c.lineWidth = bw * .3;
    c.beginPath(); c.roundRect(X + pw * .1, Y + ph * .1, pw * .8, ph * .8, Math.min(pw, ph) * .1); c.stroke();
    tRosette(c, X + pw / 2, Y + ph / 2, Math.min(pw, ph) * .3);
  }
  // knocker ring on the inner edge
  const kx = mirror ? m * 2.6 : w - m * 2.6, ky = h * .52, kr = w * .07;
  c.strokeStyle = "#e9c97a"; c.lineWidth = bw * 1.2; c.beginPath(); c.arc(kx, ky + kr * .9, kr, 0, 7); c.stroke();
  c.fillStyle = "#e9c97a"; c.beginPath(); c.arc(kx, ky, kr * .35, 0, 7); c.fill();
  // inner edge shadow
  const sh = c.createLinearGradient(mirror ? 0 : w, 0, mirror ? 30 : w - 30, 0);
  sh.addColorStop(0, "rgba(0,0,0,.45)"); sh.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = sh; c.fillRect(0, 0, w, h);
  c.restore();
}
function tPetals(c, t, n = 34, a = 1) {
  const cols = ["#f29a1d", "#f7c948", "#e4572e", "#ffffff", "#d81b60"];
  for (let i = 0; i < n; i++) {
    const sp = 90 + rnd(i) * 140, y = ((rnd(i + 9) * H + t * sp) % (H + 60)) - 30;
    const x = rnd(i + 4) * W + Math.sin(t * 1.2 + i) * 40;
    c.save(); c.globalAlpha = a * .9; c.translate(x, y); c.rotate(t * 2 + i); c.fillStyle = cols[i % cols.length];
    c.beginPath(); c.ellipse(0, 0, 9 + rnd(i + 1) * 6, 5 + rnd(i + 2) * 3, 0, 0, 7); c.fill(); c.restore();
  }
}
function tGlow(c, x, y, r, a) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(255,214,120,${a})`); g.addColorStop(1, "rgba(255,180,60,0)");
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
}
function evLine(e) {
  return [fmtDate(e.date, { weekday: "short", day: "numeric", month: "short" }), fmtTime(e.time).replace(" onwards", ""), e.place].filter(Boolean).join("  ·  ");
}
function archCard(c, x, y, w, h, a = 1) {
  c.save(); c.globalAlpha *= a;
  const r = w / 2;
  const path = (i) => { c.beginPath(); c.moveTo(x + i, y + h - i); c.lineTo(x + i, y + r); c.arc(x + w / 2, y + r, r - i, Math.PI, 0); c.lineTo(x + w - i, y + h - i); c.closePath(); };
  path(0); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "rgba(60,8,18,.92)"); g.addColorStop(1, "rgba(40,5,12,.92)");
  c.fillStyle = g; c.fill(); c.strokeStyle = "#e3c36f"; c.lineWidth = 3; c.stroke();
  path(12); c.strokeStyle = "rgba(227,195,111,.4)"; c.lineWidth = 1.5; c.stroke(); c.restore();
}
function sideBells(c, t, a = 1, len = 760) {
  const im = TEMPLE.bells; if (!im) return;
  tSwing(c, im, 110, -40, 150, Math.sin(t * 2.1) * .07, a);
  tSwing(c, im, W - 110, -40, 150, Math.sin(t * 2.1 + 1.3) * .07, a);
}

// event name inside an arch card: one line if it fits, otherwise two balanced lines
function cardName(c, name, x, y, maxW, a) {
  c.font = `70px ${T_SCRIPT}`;
  if (c.measureText(name).width <= maxW) return tText(c, name, x, y, 70, T_SCRIPT, "gold2", a, { maxW, blur: 0 });
  const w = name.split(/\s+/); let best = 1, diff = 1e9;
  for (let i = 1; i < w.length; i++) { const d = Math.abs(c.measureText(w.slice(0, i).join(" ")).width - c.measureText(w.slice(i).join(" ")).width); if (d < diff) { diff = d; best = i; } }
  if (w.length < 2) return tText(c, name, x, y, 70, T_SCRIPT, "gold2", a, { maxW, blur: 0 });
  tText(c, w.slice(0, best).join(" "), x, y - 34, 56, T_SCRIPT, "gold2", a, { maxW, blur: 0 });
  tText(c, w.slice(best).join(" "), x, y + 30, 56, T_SCRIPT, "gold2", a, { maxW, blur: 0 });
}

// ---------- VIDEO ----------
function drawTempleVideo(c, d, t) {
  const evs = (d.events || []).filter(e => e.name).slice(0, 5);
  if (t < 4.6) {
    // scene 1: carved temple doors open onto the painted temple
    const p = ease((t - 2.1) / 2.0);
    const z = 1.28 - .08 * p;
    cover(c, TEMPLE.hero, z, .5, .4);
    if (p > 0) tGlow(c, W / 2, H * .45, 300 + p * 1400, .95 * (1 - p * .75));
    if (p < 1) {
      const k = 1 - p * .97, dw = W / 2;
      c.save(); c.scale(k, 1); templeDoor(c, 0, 0, dw, H, false); c.fillStyle = `rgba(0,0,0,${p * .5})`; c.fillRect(0, 0, dw, H); c.restore();
      c.save(); c.translate(W, 0); c.scale(-k, 1); c.translate(0, 0);
      c.scale(-1, 1); c.translate(-dw, 0); templeDoor(c, 0, 0, dw, H, true); c.fillStyle = `rgba(0,0,0,${p * .5})`; c.fillRect(0, 0, dw, H); c.restore();
    }
    // lintel with bells and jasmine
    const la = 1 - clamp((t - 3.4) / .8);
    c.save(); c.globalAlpha = la;
    const lg = c.createLinearGradient(0, 0, 0, 120); lg.addColorStop(0, "#3a0710"); lg.addColorStop(1, "#5e1222");
    c.fillStyle = lg; c.fillRect(0, 0, W, 110); c.fillStyle = "#d9b45a"; c.fillRect(0, 104, W, 8);
    for (let x = 40; x < W; x += 80) tRosette(c, x, 55, 30);
    c.restore();
    const sw = Math.sin(t * 2.4) * .06 * (1 + p * 2);
    tSwing(c, TEMPLE.bells, W * .2, 60, 190, sw, la);
    tSwing(c, TEMPLE.bells, W * .8, 60, 190, -sw, la);
    tSwing(c, TEMPLE.jasmine, W * .38, 90, 120, sw * .6, la * .95);
    tSwing(c, TEMPLE.jasmine, W * .62, 90, 120, -sw * .6, la * .95);
    tText(c, d.blessing, W / 2, H * .79, 44, "'Tiro Devanagari Hindi', serif", "gold2", win(t, .3, 2.4));
    tText(c, "YOU ARE INVITED", W / 2, H * .85, 36, "'Cinzel', serif", T_CREAM, win(t, .6, 2.4), { spacing: 12 });
    if (t > 4.2) { c.fillStyle = `rgba(255,236,190,${(1 - clamp((t - 4.2) / .4)) * .5})`; c.fillRect(0, 0, W, H); }
    return;
  }
  if (t < 10.2) {
    // scene 2: painted temple, banana leaves framing, names
    const k = (t - 4.6) / 5.6;
    cover(c, TEMPLE.hero, 1.2 - .12 * ease(k), .5, .4);
    const g = c.createLinearGradient(0, H * .5, 0, H); g.addColorStop(0, "rgba(40,6,12,0)"); g.addColorStop(1, "rgba(40,6,12,.82)");
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    const li = ease((t - 4.7) / 1.4);
    tSway(c, TEMPLE.bananaL, -260 + li * 170, H + 40, 420, Math.sin(t * 1.1) * .025);
    tSway(c, TEMPLE.bananaR, W - 160 - li * 170, H + 40, 420, -Math.sin(t * 1.1 + .7) * .025, false);
    tSwing(c, TEMPLE.jasmine, 70, -200 + li * 140, 110, Math.sin(t * 1.8) * .05);
    tSwing(c, TEMPLE.jasmine, W - 70, -200 + li * 140, 110, Math.sin(t * 1.8 + 1) * .05);
    const out = 1 - clamp((t - 9.7) / .5);
    tText(c, "SHUBH VIVAH", W / 2, H * .695, 34, "'Cinzel', serif", T_CREAM, stag(t, 5.6, 0) * out, { spacing: 14 });
    tText(c, d.groom, W / 2, H * .765, 150, T_SCRIPT, "gold2", stag(t, 5.6, 1) * out, { shadow: "rgba(0,0,0,.6)", maxW: 760 });
    tText(c, "weds", W / 2, H * .83, 50, "'Cormorant Garamond', serif", T_CREAM, stag(t, 5.6, 2) * out, { italic: true });
    tText(c, d.bride, W / 2, H * .895, 150, T_SCRIPT, "gold2", stag(t, 5.6, 3) * out, { shadow: "rgba(0,0,0,.6)", maxW: 760 });
    tPetals(c, t, 26, .8);
    if (t > 9.7) { c.fillStyle = `rgba(44,5,12,${clamp((t - 9.7) / .5)})`; c.fillRect(0, 0, W, H); }
    return;
  }
  if (t < 19.4) {
    templeBg(c, t);
    if (t < 10.7) { c.fillStyle = `rgba(44,5,12,${1 - clamp((t - 10.2) / .5)})`; c.fillRect(0, 0, W, H); }
    let a = win(t, 10.3, 14.9);
    if (a) {
      // gopuram rises
      const gr = ease((t - 10.3) / 1.6);
      if (TEMPLE.gopuram) { const gw = 760; c.save(); c.beginPath(); c.rect(0, 0, W, 700); c.clip(); tImg(c, TEMPLE.gopuram, (W - gw) / 2, 130 + (1 - gr) * 520, gw, a); c.restore(); }
      tText(c, d.blessing, W / 2, 780, 42, "'Tiro Devanagari Hindi', serif", "gold2", stag(t, 10.8, 0) * a);
      tOrn(c, 840, stag(t, 10.8, 0) * a);
      wrapPt(c, d.family, W / 2, 920, 38, "'Cormorant Garamond', serif", T_MUTED, stag(t, 11.1, 0) * a, 50, 780, { italic: true });
      tText(c, d.groom, W / 2, 1110, 128, T_SCRIPT, "gold2", stag(t, 11.6, 0) * a, { maxW: 600 });
      tText(c, "with", W / 2, 1200, 44, "'Cormorant Garamond', serif", T_CREAM, stag(t, 11.6, 1) * a, { italic: true });
      tText(c, d.bride, W / 2, 1290, 128, T_SCRIPT, "gold2", stag(t, 11.6, 2) * a, { maxW: 600 });
      tOrn(c, 1390, stag(t, 12.6, 0) * a);
      tText(c, fmtDate(d.date).toUpperCase(), W / 2, 1470, 38, "'Cinzel', serif", T_CREAM, stag(t, 12.8, 0) * a, { spacing: 5, maxW: 600 });
      tText(c, fmtTime(d.time), W / 2, 1530, 36, "'Cormorant Garamond', serif", T_MUTED, stag(t, 12.9, 0) * a, { italic: true });
      tText(c, d.venue, W / 2, 1625, 80, T_SCRIPT, "gold2", stag(t, 13.1, 0) * a, { maxW: 600 });
      tText(c, d.city, W / 2, 1700, 36, "'Cormorant Garamond', serif", T_MUTED, stag(t, 13.2, 0) * a, { italic: true, maxW: 600 });
      // brass lamps flanking with flicker
      const la = stag(t, 11.0, 0) * a, fl = .55 + .2 * Math.sin(t * 13) + .1 * Math.sin(t * 7.3);
      if (TEMPLE.lamp) {
        tGlow(c, 120, 1265, 160, fl * la * .7); tGlow(c, W - 120, 1265, 160, fl * la * .7);
        tImg(c, TEMPLE.lamp, 20, 1150, 200, la); tImg(c, TEMPLE.lamp, W - 220, 1150, 200, la);
      }
    }
    a = win(t, 15.0, 19.4);
    if (a) {
      sideBells(c, t, a);
      tText(c, "Wedding Festivities", W / 2, 260, 100, T_SCRIPT, "gold2", stag(t, 15.0, 0) * a);
      tText(c, "MARK YOUR CALENDARS", W / 2, 350, 28, "'Cinzel', serif", T_CREAM, stag(t, 15.0, 1) * a, { spacing: 10 });
      const n = Math.max(evs.length, 1), cols = n > 2 ? 2 : 1, rows = Math.ceil(n / cols);
      const cw = cols === 2 ? 400 : 560, ch = Math.min(560, (1440 - (rows - 1) * 40) / rows);
      evs.forEach((e, i) => {
        const col = cols === 2 ? i % 2 : 0, row = cols === 2 ? i / 2 | 0 : i;
        const x = cols === 2 ? W / 2 - cw - 20 + col * (cw + 40) : (W - cw) / 2, y = 430 + row * (ch + 40);
        const ea = stag(t, 15.5, i, .45) * a;
        c.save(); c.translate(x + cw / 2, y + ch); c.scale(.9 + .1 * ea, .9 + .1 * ea); c.translate(-(x + cw / 2), -(y + ch));
        archCard(c, x, y, cw, ch, ea);
        tText(c, ["I", "II", "III", "IV", "V"][i], x + cw / 2, y + cw * .3, 26, "'Cinzel', serif", T_GOLD, ea, { spacing: 6, blur: 0 });
        cardName(c, e.name, x + cw / 2, y + ch * .55, cw - 70, ea);
        tText(c, fmtDate(e.date, { weekday: "short", day: "numeric", month: "short" }).toUpperCase(), x + cw / 2, y + ch * .72, 24, "'Cinzel', serif", T_CREAM, ea, { spacing: 3, maxW: cw - 70, blur: 0 });
        tText(c, [fmtTime(e.time).replace(" onwards", ""), e.place].filter(Boolean).join(" · "), x + cw / 2, y + ch * .83, 28, "'Cormorant Garamond', serif", T_MUTED, ea, { italic: true, maxW: cw - 70, blur: 0 });
        c.restore();
      });
    }
    dust(c, t, 40, "240,200,110");
    if (t > 19.0) { c.fillStyle = `rgba(255,236,190,${clamp((t - 19.0) / .4) * .9})`; c.fillRect(0, 0, W, H); }
    return;
  }
  // scene 5: closing on the temple
  cover(c, TEMPLE.hero, 1.08 + .1 * ease((t - 19.4) / 2.6), .5, .35);
  c.fillStyle = "rgba(40,6,12,.45)"; c.fillRect(0, 0, W, H); vignette(c, .5);
  if (t < 19.8) { c.fillStyle = `rgba(255,236,190,${(1 - clamp((t - 19.4) / .4)) * .9})`; c.fillRect(0, 0, W, H); }
  tSway(c, TEMPLE.bananaL, -90, H + 40, 420, Math.sin(t * 1.1) * .025);
  tSway(c, TEMPLE.bananaR, W - 330, H + 40, 420, -Math.sin(t * 1.1 + .7) * .025);
  tText(c, "WITH LOVE & BLESSINGS", W / 2, H * .36, 32, "'Cinzel', serif", T_CREAM, stag(t, 19.6, 0), { spacing: 10 });
  tText(c, d.groom, W / 2, H * .43, 124, T_SCRIPT, "gold2", stag(t, 19.6, 1), { shadow: "rgba(0,0,0,.6)", maxW: 760 });
  tText(c, "&", W / 2, H * .485, 54, "'Cormorant Garamond', serif", T_CREAM, stag(t, 19.6, 1), { italic: true });
  tText(c, d.bride, W / 2, H * .54, 124, T_SCRIPT, "gold2", stag(t, 19.6, 2), { shadow: "rgba(0,0,0,.6)", maxW: 760 });
  tText(c, fmtDate(d.date, { day: "numeric", month: "long", year: "numeric" }), W / 2, H * .605, 46, "'Cormorant Garamond', serif", T_CREAM, stag(t, 19.6, 3), { italic: true });
  if (d.phone) tText(c, "RSVP  " + d.phone, W / 2, H * .65, 36, "'Cormorant Garamond', serif", T_CREAM, stag(t, 19.6, 3));
  tPetals(c, t, 40);
}

// ---------- PDF ----------
function drawTemplePdf(c, d, page) {
  const evs = (d.events || []).filter(e => e.name).slice(0, 6), o = { blur: 0 };
  templeBg(c);
  if (page === 1) {
    tImg(c, TEMPLE.gopuram, (W - 700) / 2, 90, 700);
    tSway(c, TEMPLE.bananaL, -30, H - 50, 220, 0, false, .95);
    tSway(c, TEMPLE.bananaR, W - 190, H - 50, 220, 0, false, .95);
    tSwing(c, TEMPLE.bells, 120, 50, 120, 0); tSwing(c, TEMPLE.bells, W - 120, 50, 120, 0);
    tText(c, d.blessing, W / 2, 680, 40, "'Tiro Devanagari Hindi', serif", "gold2", 1, o);
    tOrn(c, 740);
    const n = wrapPt(c, d.family, W / 2, 820, 36, "'Cormorant Garamond', serif", T_MUTED, 1, 48, 760, { italic: true, blur: 0 });
    let y = 820 + n * 48 + 20;
    const m = wrapPt(c, d.invite, W / 2, y, 34, "'Cormorant Garamond', serif", T_CREAM, 1, 46, 740, o);
    y += m * 46 + 110;
    const o2 = { blur: 0, maxW: 640 };
    tText(c, d.groom, W / 2, y, 140, T_SCRIPT, "gold2", 1, o2);
    tText(c, "weds", W / 2, y + 100, 42, "'Cormorant Garamond', serif", T_CREAM, 1, { italic: true, blur: 0 });
    tText(c, d.bride, W / 2, y + 200, 140, T_SCRIPT, "gold2", 1, o2);
    y += 320; tOrn(c, y);
    tText(c, fmtDate(d.date).toUpperCase(), W / 2, y + 75, 36, "'Cinzel', serif", T_CREAM, 1, { spacing: 4, blur: 0, maxW: 640 });
    tText(c, fmtTime(d.time), W / 2, y + 130, 36, "'Cormorant Garamond', serif", T_MUTED, 1, { italic: true, blur: 0 });
    tText(c, d.venue, W / 2, y + 225, 78, T_SCRIPT, "gold2", 1, { blur: 0, maxW: 620 });
    tText(c, d.city, W / 2, y + 295, 36, "'Cormorant Garamond', serif", T_MUTED, 1, { italic: true, blur: 0 });
  } else {
    // arched painting window
    const ax = 170, aw = W - 340, top = 110, ah = 760;
    c.save(); c.beginPath(); c.moveTo(ax, top + ah); c.lineTo(ax, top + aw / 2); c.arc(W / 2, top + aw / 2, aw / 2, Math.PI, 0); c.lineTo(ax + aw, top + ah); c.closePath();
    c.save(); c.clip(); if (TEMPLE.hero) c.drawImage(TEMPLE.hero, 0, 120, 1080, 1080 * ah / aw, ax, top, aw, ah); c.restore();
    c.strokeStyle = "#e3c36f"; c.lineWidth = 6; c.stroke(); c.restore();
    tImg(c, TEMPLE.lamp, 30, 560, 150); tImg(c, TEMPLE.lamp, W - 180, 560, 150);
    tText(c, "Wedding Festivities", W / 2, 960, 92, T_SCRIPT, "gold2", 1, o);
    tOrn(c, 1030);
    const gap = Math.min(140, 700 / Math.max(evs.length, 1));
    evs.forEach((e, i) => {
      const y = 1120 + i * gap;
      tText(c, e.name, W / 2, y, 66, T_SCRIPT, "gold2", 1, o);
      tText(c, evLine(e), W / 2, y + 55, 30, "'Cormorant Garamond', serif", T_MUTED, 1, { italic: true, blur: 0, maxW: 840 });
    });
    tText(c, `${d.groom} & ${d.bride}`, W / 2, 1800, 60, T_SCRIPT, "gold2", 1, { blur: 0, maxW: 700 });
  }
}
