// "Ivory Pearl" premium theme: video + PDF drawn from the real Canva artwork.
// Uses W, H, VIDEO_SECONDS, ease, clamp, rnd from render.js
const PEARL = { env: null, paper: null, couple: null };
const PEARL_SRC = { env: "assets/pearl-envelope.jpg", paper: "assets/pearl-paper.jpg", couple: "assets/pearl-couple.jpg" };
let pearlReady;
function loadPearl() {
  if (!pearlReady) pearlReady = Promise.all(Object.entries(PEARL_SRC).map(([k, src]) => new Promise(res => {
    const im = new Image(); im.onload = () => { PEARL[k] = im; res(); }; im.onerror = res; im.src = src;
  })));
  return pearlReady;
}
try { document.fonts.load("60px 'Pinyon Script'"); } catch (e) {}
const SCRIPT = "'Pinyon Script', 'Great Vibes', cursive";
const SEAL = { x: 0.48 * W, y: 0.47 * H, r: 150 };
const INK = "#4b3b28";

function cover(c, im, z = 1, fx = 0.5, fy = 0.5, dy = 0) {
  if (!im) { c.fillStyle = "#f3ecdf"; c.fillRect(0, 0, W, H); return; }
  const s = Math.max(W / im.width, H / im.height) * z;
  const w = im.width * s, h = im.height * s;
  c.drawImage(im, (W - w) * fx, (H - h) * fy + dy, w, h);
}
function goldFill(c, x0, x1, t = 0) {
  if (t === "static") {
    const g = c.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, "#8a6526"); g.addColorStop(.45, "#b8913f"); g.addColorStop(.6, "#cfa955"); g.addColorStop(1, "#7f5d22");
    return g;
  }
  const g = c.createLinearGradient(x0, 0, x1, 0), o = ((t * 0.25) % 1.6) - 0.3;
  g.addColorStop(0, "#94702f"); g.addColorStop(clamp(o - 0.12), "#c9a352");
  g.addColorStop(clamp(o), "#fff1c4"); g.addColorStop(clamp(o + 0.12), "#cfa95a"); g.addColorStop(1, "#8f6a2c");
  return g;
}
// text with blur-in, fitting width
function pt(c, s, x, y, size, family, fill, a = 1, opts = {}) {
  if (!s || a <= 0) return;
  c.save(); c.globalAlpha *= clamp(a);
  let sz = size; const maxW = opts.maxW || 720;
  const font = () => `${opts.weight || ""} ${opts.italic ? "italic" : ""} ${sz}px ${family}`;
  c.font = font(); if (opts.spacing) try { c.letterSpacing = opts.spacing + "px"; } catch (e) {}
  while (c.measureText(s).width > maxW && sz > 18) { sz -= 2; c.font = font(); }
  const blur = opts.blur ?? (1 - clamp(a)) * 14;
  if (blur > 0.3) c.filter = `blur(${blur}px)`;
  c.textAlign = opts.align || "center"; c.textBaseline = "middle";
  if (opts.shadow) { c.shadowColor = opts.shadow; c.shadowBlur = 30; }
  const w = c.measureText(s).width;
  c.fillStyle = fill === "gold" ? goldFill(c, x - w / 2, x + w / 2, opts.t || 0) : fill;
  c.fillText(s, x, y + (1 - clamp(a)) * 22); c.restore();
}
function wrapPt(c, s, x, y, size, family, fill, a, lh, maxW = 700, opts = {}) {
  c.font = `${opts.italic ? "italic " : ""}${size}px ${family}`;
  const words = String(s || "").split(/\s+/), lines = []; let l = "";
  words.forEach(w => { const tt = l ? l + " " + w : w; if (c.measureText(tt).width > maxW && l) { lines.push(l); l = w; } else l = tt; });
  if (l) lines.push(l);
  lines.forEach((ln, i) => pt(c, ln, x, y + i * lh, size, family, fill, a, { ...opts, maxW }));
  return lines.length;
}
function ornament(c, y, a = 1, w = 320) {
  c.save(); c.globalAlpha *= a; c.strokeStyle = "#b48a3c"; c.fillStyle = "#b48a3c"; c.lineWidth = 2;
  const g = c.createLinearGradient(W / 2 - w / 2, 0, W / 2 + w / 2, 0);
  g.addColorStop(0, "rgba(180,138,60,0)"); g.addColorStop(.4, "#b48a3c"); g.addColorStop(.6, "#b48a3c"); g.addColorStop(1, "rgba(180,138,60,0)");
  c.strokeStyle = g; c.beginPath(); c.moveTo(W / 2 - w / 2, y); c.lineTo(W / 2 + w / 2, y); c.stroke();
  c.translate(W / 2, y); c.rotate(Math.PI / 4); c.fillRect(-9, -9, 18, 18); c.restore();
}
function dust(c, t, n = 60, col = "214,178,98") {
  for (let i = 0; i < n; i++) {
    const y = ((rnd(i + 3) * H) - t * (20 + rnd(i) * 50)) % H, yy = y < 0 ? y + H : y;
    const x = rnd(i + 7) * W + Math.sin(t * .6 + i) * 20, a = .3 + .4 * Math.sin(t * 2 + i * 1.7);
    c.fillStyle = `rgba(${col},${Math.max(0, a)})`; c.beginPath(); c.arc(x, yy, 1.5 + rnd(i + 2) * 3.5, 0, 7); c.fill();
  }
}
function vignette(c, k = .45) {
  const g = c.createRadialGradient(W / 2, H / 2, H * .25, W / 2, H / 2, H * .75);
  g.addColorStop(0, "rgba(40,28,12,0)"); g.addColorStop(1, `rgba(40,28,12,${k})`);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}
function monogram(c, d, x, y, size, a = 1, col = "#8a6a2a") {
  const s = `${(d.groom || "A").trim()[0] || ""} & ${(d.bride || "M").trim()[0] || ""}`;
  c.save(); c.globalAlpha *= a; c.font = `${size}px ${SCRIPT}`; c.textAlign = "center"; c.textBaseline = "middle";
  c.fillStyle = "rgba(255,245,210,.8)"; c.fillText(s, x, y + 2);
  c.fillStyle = col; c.fillText(s, x, y); c.restore();
}
const win = (t, a, b, fi = .9, fo = .7) => (t < a || t > b) ? 0 : Math.min(ease((t - a) / fi), b >= VIDEO_SECONDS ? 1 : ease((b - t) / fo));
const stag = (t, a, i, k = .35) => ease((t - a - i * k) / 1);

// ---------- VIDEO ----------
function drawPearlVideo(c, d, t) {
  const evs = (d.events || []).filter(e => e.name).slice(0, 5);
  if (t < 5.2) {
    // scene 1: envelope -> opening
    const z = 1 + 0.06 * ease(t / 3.4);
    const fx = SEAL.x / W, fy = SEAL.y / H;
    if (t < 3.3) {
      c.save(); c.translate(SEAL.x, SEAL.y); c.scale(z, z); c.translate(-SEAL.x, -SEAL.y);
      cover(c, PEARL.env); monogram(c, d, SEAL.x, SEAL.y + 8, 118, 1, "#5e4518");
      // glint over seal
      const gp = (t - 1.4) / 1.2;
      if (gp > 0 && gp < 1) {
        c.save(); c.beginPath(); c.arc(SEAL.x, SEAL.y, SEAL.r, 0, 7); c.clip();
        const gx = SEAL.x - SEAL.r * 1.5 + gp * SEAL.r * 3, g = c.createLinearGradient(gx - 60, 0, gx + 60, 0);
        g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(.5, "rgba(255,255,240,.7)"); g.addColorStop(1, "rgba(255,255,255,0)");
        c.fillStyle = g; c.fillRect(SEAL.x - SEAL.r, SEAL.y - SEAL.r, SEAL.r * 2, SEAL.r * 2); c.restore();
      }
      c.restore();
      pt(c, "You are invited", W / 2, H * 0.86, 40, "'Cinzel', serif", "#8a6a2a", win(t, .4, 3.0), { spacing: 10 });
    } else {
      const p = ease((t - 3.3) / 1.7);            // 0 -> 1 opening
      // revealed scene behind (couple, overexposed then settles)
      cover(c, PEARL.couple, 1.18);
      c.fillStyle = `rgba(255,250,235,${1 - p * .7})`; c.fillRect(0, 0, W, H);
      const flap = (poly, origin, axis) => {
        const k = Math.cos(p * Math.PI / 2 * 1.05);
        if (k <= 0.01) return;
        c.save(); c.translate(origin[0], origin[1]);
        axis === "x" ? c.scale(k, 1) : c.scale(1, k);
        c.translate(-origin[0], -origin[1]);
        c.beginPath(); poly.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.clip();
        cover(c, PEARL.env); c.fillStyle = `rgba(60,40,10,${p * .35})`; c.fillRect(0, 0, W, H); c.restore();
      };
      const cx = SEAL.x, cy = SEAL.y;
      flap([[0, H], [W, H], [cx, cy]], [cx, H], "y");
      flap([[0, 0], [W, 0], [cx, cy]], [cx, 0], "y");
      flap([[0, 0], [cx, cy], [0, H]], [0, cy], "x");
      flap([[W, 0], [cx, cy], [W, H]], [W, cy], "x");
      // seal pops and light burst
      c.save(); c.globalAlpha = 1 - clamp(p * 2.5); c.translate(cx, cy); c.scale(1 + p, 1 + p); c.translate(-cx, -cy);
      c.beginPath(); c.arc(cx, cy, SEAL.r, 0, 7); c.clip(); cover(c, PEARL.env); monogram(c, d, cx, cy + 8, 118, 1, "#5e4518"); c.restore();
      const br = 80 + p * 1800, g = c.createRadialGradient(cx, cy, 0, cx, cy, br);
      g.addColorStop(0, `rgba(255,253,240,${.95 * (1 - p * .9)})`); g.addColorStop(.4, `rgba(255,240,200,${.6 * (1 - p)})`); g.addColorStop(1, "rgba(255,240,200,0)");
      c.fillStyle = g; c.fillRect(0, 0, W, H);
    }
    dust(c, t, 40);
    return;
  }
  if (t < 10.4) {
    // scene 2: couple, Ken Burns + names
    const k = (t - 5.2) / 5.2;
    cover(c, PEARL.couple, 1.18 - 0.12 * ease(k), .5, .45);
    const g = c.createLinearGradient(0, H * .45, 0, H); g.addColorStop(0, "rgba(30,20,8,0)"); g.addColorStop(1, "rgba(30,20,8,.72)");
    c.fillStyle = g; c.fillRect(0, 0, W, H); vignette(c, .3);
    const out = 1 - clamp((t - 9.9) / .5);
    pt(c, "THE WEDDING OF", W / 2, H * .70, 34, "'Cinzel', serif", "#f3e2ad", stag(t, 5.6, 0) * out, { spacing: 12 });
    pt(c, d.groom, W / 2, H * .77, 150, SCRIPT, "#ffffff", stag(t, 5.6, 1) * out, { shadow: "rgba(0,0,0,.4)", maxW: 880 });
    pt(c, "&", W / 2, H * .835, 60, "'Cormorant Garamond', serif", "#f3e2ad", stag(t, 5.6, 2) * out, { italic: true });
    pt(c, d.bride, W / 2, H * .895, 150, SCRIPT, "#ffffff", stag(t, 5.6, 3) * out, { shadow: "rgba(0,0,0,.4)", maxW: 880 });
    dust(c, t, 50, "255,236,190");
    if (t > 9.9) { c.fillStyle = `rgba(250,245,235,${clamp((t - 9.9) / .5)})`; c.fillRect(0, 0, W, H); }
    return;
  }
  if (t < 19.2) {
    // scenes 3+4: paper — date then timeline
    cover(c, PEARL.paper, 1.02 + 0.04 * ((t - 10.4) / 8.8));
    if (t < 10.9) { c.fillStyle = `rgba(250,245,235,${1 - clamp((t - 10.4) / .5)})`; c.fillRect(0, 0, W, H); }
    let a = win(t, 10.6, 14.8);
    if (a) {
      pt(c, d.blessing, W / 2, 330, 40, "'Tiro Devanagari Hindi', serif", "#b48a3c", stag(t, 10.6, 0));
      ornament(c, 400, stag(t, 10.6, 0) * a);
      pt(c, "The Date", W / 2, 560, 130, SCRIPT, INK, stag(t, 10.6, 1) * a);
      const dt = new Date((d.date || "2027-02-14") + "T00:00:00");
      const vals = [String(dt.getDate()), dt.toLocaleString("en", { month: "short" }).toUpperCase(), String(dt.getFullYear())];
      ["DAY", "MONTH", "YEAR"].forEach((lab, i) => {
        const ca = stag(t, 11.6, i, .45) * a, x = W / 2 + (i - 1) * 250, y = 860;
        c.save(); c.globalAlpha = ca;
        c.fillStyle = "rgba(255,250,240,.95)"; c.strokeStyle = "rgba(180,138,60,.6)"; c.lineWidth = 2;
        c.beginPath(); c.roundRect(x - 105, y - 140, 210, 280, 26); c.fill(); c.stroke();
        // gold foil wipes away to reveal value
        const wipe = clamp((t - 12.3 - i * .45) / .8);
        c.save(); c.beginPath(); c.roundRect(x - 105, y - 140, 210, 280, 26); c.clip();
        if (wipe < 1) { c.fillStyle = goldFill(c, x - 105, x + 105, t * 2); c.fillRect(x - 105, y - 140 + 280 * wipe, 210, 280 * (1 - wipe)); }
        c.restore(); c.restore();
        pt(c, vals[i], x, y - 10, i === 1 ? 68 : 84, "'Cormorant Garamond', serif", INK, ca * clamp(wipe * 1.5), { weight: 600, blur: 0, maxW: 190 });
        pt(c, lab, x, y + 82, 24, "'Cinzel', serif", "#b48a3c", ca, { spacing: 6, blur: 0 });
      });
      pt(c, `${fmtDate(d.date, { weekday: "long" })} · ${fmtTime(d.time)}`, W / 2, 1100, 46, "'Cormorant Garamond', serif", "#7d6a52", stag(t, 13.2, 0) * a, { italic: true });
      pt(c, d.venue, W / 2, 1230, 96, SCRIPT, "gold", stag(t, 13.5, 0) * a, { t });
      pt(c, d.city, W / 2, 1320, 44, "'Cormorant Garamond', serif", "#7d6a52", stag(t, 13.8, 0) * a, { italic: true });
    }
    a = win(t, 15.0, 19.2);
    if (a) {
      pt(c, "Wedding Timeline", W / 2, 300, 110, SCRIPT, INK, stag(t, 15.0, 0) * a);
      pt(c, "MARK YOUR CALENDARS", W / 2, 390, 28, "'Cinzel', serif", "#b48a3c", stag(t, 15.0, 1) * a, { spacing: 10 });
      const gap = Math.min(250, 1250 / Math.max(evs.length, 1));
      evs.forEach((e, i) => {
        const ea = stag(t, 15.5, i, .4) * a, y = 560 + i * gap;
        pt(c, e.name, W / 2, y, 96, SCRIPT, "gold", ea, { t });
        pt(c, [fmtDate(e.date, { weekday: "short", day: "numeric", month: "short" }), fmtTime(e.time).replace(" onwards", ""), e.place].filter(Boolean).join("  ·  "),
          W / 2, y + 78, 36, "'Cormorant Garamond', serif", "#7d6a52", ea, { italic: true });
        if (i < evs.length - 1) ornament(c, y + gap / 2 + 40, ea * .7, 160);
      });
    }
    dust(c, t, 35);
    if (t > 18.8) { c.fillStyle = `rgba(250,245,235,${clamp((t - 18.8) / .4)})`; c.fillRect(0, 0, W, H); }
    return;
  }
  // scene 5: closing on couple
  cover(c, PEARL.couple, 1.35 - 0.1 * ease((t - 19.2) / 3), .5, .62);
  c.fillStyle = "rgba(30,20,8,.42)"; c.fillRect(0, 0, W, H); vignette(c, .5);
  if (t < 19.6) { c.fillStyle = `rgba(250,245,235,${1 - clamp((t - 19.2) / .4)})`; c.fillRect(0, 0, W, H); }
  pt(c, "WE CAN'T WAIT TO CELEBRATE WITH YOU", W / 2, H * .37, 30, "'Cinzel', serif", "#f3e2ad", stag(t, 19.4, 0), { spacing: 8 });
  pt(c, d.groom, W / 2, H * .45, 130, SCRIPT, "#ffffff", stag(t, 19.4, 1), { shadow: "rgba(0,0,0,.4)", maxW: 820 });
  pt(c, "&", W / 2, H * .505, 56, "'Cormorant Garamond', serif", "#f3e2ad", stag(t, 19.4, 1), { italic: true });
  pt(c, d.bride, W / 2, H * .56, 130, SCRIPT, "#ffffff", stag(t, 19.4, 2), { shadow: "rgba(0,0,0,.4)", maxW: 820 });
  pt(c, fmtDate(d.date, { day: "numeric", month: "long", year: "numeric" }), W / 2, H * .63, 44, "'Cormorant Garamond', serif", "#f3e2ad", stag(t, 19.4, 3), { italic: true });
  if (d.phone) pt(c, "RSVP  " + d.phone, W / 2, H * .68, 36, "'Cormorant Garamond', serif", "#ffffff", stag(t, 19.4, 3));
  dust(c, t, 60, "255,236,190");
}

// ---------- PDF ----------
function drawPearlPdf(c, d, page) {
  const evs = (d.events || []).filter(e => e.name).slice(0, 6);
  if (page === 1) {
    cover(c, PEARL.paper);
    // monogram seal
    const g = c.createRadialGradient(W / 2 - 20, 250, 10, W / 2, 270, 110);
    g.addColorStop(0, "#f3e2ad"); g.addColorStop(.6, "#d2ad5e"); g.addColorStop(1, "#9a7330");
    c.fillStyle = g; c.beginPath(); c.arc(W / 2, 270, 100, 0, 7); c.fill();
    monogram(c, d, W / 2, 275, 76, 1, "#6e5220");
    pt(c, d.blessing, W / 2, 450, 38, "'Tiro Devanagari Hindi', serif", "#b48a3c", 1, { blur: 0 });
    ornament(c, 510);
    const n = wrapPt(c, d.family, W / 2, 590, 38, "'Cormorant Garamond', serif", "#7d6a52", 1, 50, 720, { italic: true, blur: 0 });
    let y = 590 + n * 50 + 30;
    const m = wrapPt(c, d.invite, W / 2, y, 36, "'Cormorant Garamond', serif", INK, 1, 48, 720, { blur: 0 });
    y += m * 48 + 120;
    pt(c, d.groom, W / 2, y, 170, SCRIPT, "gold", 1, { blur: 0, t: "static" });
    pt(c, "with", W / 2, y + 120, 44, "'Cormorant Garamond', serif", "#7d6a52", 1, { italic: true, blur: 0 });
    pt(c, d.bride, W / 2, y + 240, 170, SCRIPT, "gold", 1, { blur: 0, t: "static" });
    y += 400; ornament(c, y);
    pt(c, fmtDate(d.date), W / 2, y + 80, 50, "'Cormorant Garamond', serif", INK, 1, { weight: 600, blur: 0 });
    pt(c, fmtTime(d.time), W / 2, y + 140, 38, "'Cormorant Garamond', serif", "#7d6a52", 1, { italic: true, blur: 0 });
    pt(c, d.venue, W / 2, y + 240, 84, SCRIPT, INK, 1, { blur: 0 });
    pt(c, d.city, W / 2, y + 315, 38, "'Cormorant Garamond', serif", "#7d6a52", 1, { italic: true, blur: 0 });
  } else {
    cover(c, PEARL.paper);
    // arched photo window
    const ax = 190, aw = W - 380, top = 130, ah = 640;
    c.save(); c.beginPath(); c.moveTo(ax, top + ah); c.lineTo(ax, top + aw / 2); c.arc(W / 2, top + aw / 2, aw / 2, Math.PI, 0); c.lineTo(ax + aw, top + ah); c.closePath();
    c.save(); c.clip(); c.drawImage(PEARL.couple, 0, 300, 1080, 1080 * ah / aw * 1.0, ax, top, aw, ah); c.restore();
    c.strokeStyle = "#b48a3c"; c.lineWidth = 4; c.stroke(); c.restore();
    pt(c, "Wedding Timeline", W / 2, 880, 96, SCRIPT, INK, 1, { blur: 0 });
    ornament(c, 950);
    const gap = Math.min(150, 760 / Math.max(evs.length, 1));
    evs.forEach((e, i) => {
      const y = 1040 + i * gap;
      pt(c, e.name, W / 2, y, 72, SCRIPT, "gold", 1, { blur: 0, t: "static" });
      pt(c, [fmtDate(e.date, { weekday: "short", day: "numeric", month: "short" }), fmtTime(e.time).replace(" onwards", ""), e.place].filter(Boolean).join("  ·  "),
        W / 2, y + 58, 32, "'Cormorant Garamond', serif", "#7d6a52", 1, { italic: true, blur: 0 });
    });
    pt(c, `${d.groom} & ${d.bride}`, W / 2, 1800, 64, SCRIPT, INK, 1, { blur: 0, maxW: 680 });
  }
}
