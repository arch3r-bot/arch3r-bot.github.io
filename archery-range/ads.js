/* Draws the finished ads on a canvas. The page preview and the PNG export use this same code. */
(function (root) {
  'use strict';
  const HEAD = 'Anton, Impact, "Arial Narrow", sans-serif', BODY = 'Barlow, Arial, sans-serif', PEN = '"Permanent Marker", "Comic Sans MS", cursive';
  const SIZES = { square: [1080, 1080], portrait: [1080, 1350], story: [1080, 1920] };
  const GREY = '#8b8587', FEATHER = '#8f959b';

  const fonts = () => root.document && document.fonts ? Promise.all(['60px Anton', '600 40px Barlow', '40px "Permanent Marker"'].map(f => document.fonts.load(f).catch(() => 0))) : Promise.resolve();

  function wrap(x, text, w) {
    const out = []; let line = '';
    for (const word of String(text).split(' ')) { const t = line ? line + ' ' + word : word; if (line && x.measureText(t).width > w) { out.push(line); line = word; } else line = t; }
    if (line) out.push(line); return out;
  }
  // Largest size at which the text fits the box. Returns the lines and the size.
  function fit(x, text, w, h, max, font, lead, one) {
    for (let s = max; s > 14; s -= 2) { x.font = font(s); const l = wrap(x, text, w); if ((!one || l.length === 1) && l.length * s * lead <= h && l.every(t => x.measureText(t).width <= w)) return { l, s }; }
    return { l: [text], s: 14 };
  }
  function text(x, str, X, Y, w, h, max, fill, o) {
    const p = Object.assign({ font: s => `400 ${s}px ${HEAD}`, lead: .98, align: 'left', v: 'top' }, o), f = fit(x, str, w, h, max, p.font, p.lead, p.one);
    x.font = p.font(f.s);
    for (let k = w; k > w * .4; k -= 12) { const l = wrap(x, str, k); if (l.length > f.l.length || l.some(t => x.measureText(t).width > k)) break; f.l = l; } // even out the lines
    x.fillStyle = fill; x.textAlign = p.align; x.textBaseline = 'alphabetic';
    const tall = f.l.length * f.s * p.lead, y0 = p.v === 'mid' ? Y + (h - tall) / 2 : p.v === 'bottom' ? Y + h - tall : Y, X0 = p.align === 'center' ? X + w / 2 : p.align === 'right' ? X + w : X;
    f.l.forEach((t, i) => x.fillText(t, X0, y0 + i * f.s * p.lead + f.s * .8)); return tall;
  }
  const box = (x, X, Y, w, h, c) => { x.fillStyle = c; x.fillRect(X, Y, w, h); };
  const disc = (x, X, Y, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); };
  const poly = (x, pts, c) => { x.fillStyle = c; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fill(); };
  const at = (x, X, Y, turn, f) => { x.save(); x.translate(X, Y); x.rotate(turn * Math.PI / 180); f(); x.restore(); };

  // A stand-in shop product, drawn around 0,0 inside a 200 x 200 square.
  function mug(x, X, Y, k, C) {
    x.save(); x.translate(X, Y); x.scale(k, k); x.fillStyle = 'rgba(0,0,0,.16)'; x.beginPath(); x.ellipse(10, 80, 92, 13, 0, 0, 7); x.fill();
    x.strokeStyle = C.ivory; x.lineWidth = 20; x.beginPath(); x.arc(62, 4, 34, -1.5, 1.5); x.stroke(); x.fillStyle = C.ivory; x.beginPath(); x.roundRect(-72, -62, 134, 136, [6, 6, 34, 34]); x.fill(); x.save(); x.clip(); box(x, 14, -70, 60, 160, 'rgba(0,0,0,.13)'); x.restore(); x.fillStyle = '#3a1c14'; x.beginPath(); x.ellipse(-5, -60, 60, 13, 0, 0, 7); x.fill(); x.restore();
  }
  // The same product sold four different ways: plain, close up, in a set, and with an offer tag.
  const WAYS = [
    { bg: 'silver', draw(x, w, h, C) { mug(x, w / 2, h / 2, Math.min(w, h) / 215, C); } },
    { bg: 'red', draw(x, w, h, C) { const k = Math.min(h / 88, w / 185); mug(x, w * .54, h * .36 + 62 * k, k, C); } },
    { bg: 'ink', draw(x, w, h, C) { const k = Math.min(w / 700, h / 230); for (const d of [-1, 0, 1]) mug(x, w * .57 + d * 180 * k, h / 2, k, C); } },
    { bg: 'ivory', draw(x, w, h, C) { const k = Math.min(w / 375, h / 215), r = 48 * k, X = w / 2 + 52 * k, Y = h * .53; mug(x, w / 2 - 48 * k, Y, k, { ...C, ivory: C.burgundy }); poly(x, [[X, Y], [X + r, Y - r * .8], [X + r * 2.7, Y - r * .8], [X + r * 2.7, Y + r * .8], [X + r, Y + r * .8]], C.silver); disc(x, X + r * .75, Y, r * .17, C.ivory); x.fillStyle = C.ink; x.font = `400 ${r * 1.25}px ${HEAD}`; x.textAlign = 'center'; x.fillText('SET', X + r * 1.8, Y + r * .43); } }
  ];
  function mini(x, i, X, Y, w, h, C) {
    x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip(); box(x, X, Y, w, h, C[WAYS[i].bg]); x.translate(X, Y); WAYS[i].draw(x, w, h, C); x.restore();
  }

  const PICTURES = {
    grid: { ground: 'burgundy', ink: 'ivory', draw(x, r, C) {
      const gap = 26, w = (r.w - gap) / 2, h = (r.h - gap) / 2, strip = Math.min(84, h * .26);
      for (let i = 0; i < 4; i++) { const X = r.x + (i % 2) * (w + gap), Y = r.y + (i >> 1) * (h + gap);
        box(x, X + 10, Y + 10, w, h, 'rgba(0,0,0,.22)'); mini(x, i, X, Y, w, h - strip, C); box(x, X, Y + h - strip, w, strip, C.ivory);
        text(x, 'Stop rule in writing', X + 20, Y + h - strip, w - 40, strip, 52, C.ink, { v: 'mid' });
        disc(x, X + 54, Y + 54, 38, i === 2 ? C.ivory : C.ink); x.fillStyle = i === 2 ? C.ink : C.ivory; x.textAlign = 'center'; x.font = `400 54px ${HEAD}`; x.fillText(i + 1, X + 54, Y + 72); }
    } },
    receipt: { ground: 'ink', ink: 'ivory', draw(x, r, C, b) {
      const f = b.facts.join(' '), price = (f.match(/\$\d[\d,]*/) || ['One price'])[0], rows = [['4 ads', price]];
      if (/no subscription/i.test(f)) rows.push(['Subscription', 'None']); if (/no( subscription and no)? contract/i.test(f)) rows.push(['Contract', 'None']); if (/ad spend is separate/i.test(f)) rows.push(['Ad spend', 'Separate']);
      const w = r.w * .86, h = r.h - 24, n = 17;
      at(x, r.x + r.w / 2, r.y + r.h / 2, -2.5, () => {
        const edge = d => { const p = [[-w / 2 + d, -h / 2 + d], [w / 2 + d, -h / 2 + d]]; for (let i = 0; i <= n; i++) p.push([w / 2 - i * w / n + d, h / 2 + d - (i % 2 ? 0 : 24)]); return p; };
        poly(x, edge(16), 'rgba(255,255,255,.12)'); poly(x, edge(0), C.ivory);
        const L = -w / 2 + 48, W = w - 96, first = h * .4; let y = -h / 2 + 22;
        text(x, rows[0][0], L, y, W * .38, first - 20, 210, C.ink, { v: 'mid', one: true }); text(x, rows[0][1], L + W * .44, y, W * .56, first - 20, 250, C.ink, { align: 'right', v: 'mid' }); y += first;
        const rh = (h / 2 - 40 - y) / Math.max(1, rows.length - 1);
        rows.slice(1).forEach(([a, v]) => { x.strokeStyle = C.ink; x.lineWidth = 4; x.setLineDash([14, 12]); x.beginPath(); x.moveTo(L, y); x.lineTo(L + W, y); x.stroke(); x.setLineDash([]); text(x, a, L, y, W * .62, rh, Math.min(96, rh * .74), C.ink, { v: 'mid' }); text(x, v, L + W * .5, y, W * .5, rh, Math.min(96, rh * .74), v === 'None' ? C.red : C.ink, { align: 'right', v: 'mid' }); y += rh; });
        at(x, -w / 2 + 40, -h / 2 + 26, 32, () => { x.translate(-160, 0); arrow(x, 225, 1.25, C); });
      });
    } },
    meter: { ground: 'silver', ink: 'ink', draw(x, r, C) {
      const cw = r.w * .66, ch = r.h, line = r.y + ch * .4, mx = r.x + cw + 60, mw = r.w - cw - 60;
      box(x, r.x + 12, r.y + 12, cw, ch, 'rgba(0,0,0,.18)'); mini(x, 0, r.x, r.y, cw, ch, { ...C, silver: C.burgundy });
      x.save(); x.beginPath(); x.rect(r.x, r.y, cw, line - r.y); x.clip(); mini(x, 0, r.x, r.y, cw, ch, { silver: '#77716f', ivory: '#b9b4ad', red: GREY, burgundy: GREY, ink: '#5b5557' }); x.restore();
      box(x, mx, r.y, mw, ch, C.ivory); box(x, mx, line, mw, r.y + ch - line, C.burgundy);
      for (let i = 1; i < 9; i++) box(x, mx, r.y + ch * i / 10 - 2, mw * (i % 5 ? .2 : .36), 5, r.y + ch * i / 10 > line ? C.ivory : C.ink);
      text(x, '$', mx, line + 24, mw, r.y + ch - line - 130, 230, C.ivory, { align: 'center', v: 'mid' }); text(x, 'Ad spend', mx + 14, r.y + ch - 72, mw - 28, 64, 60, C.ivory, { align: 'center', v: 'mid' });
      box(x, 0, line - 13, 1080, 26, C.red);
      x.font = `400 62px ${HEAD}`; const t = 'Turn this ad off here', tw = x.measureText(t).width + 52; box(x, r.x - 20, line - 102, tw, 92, C.red); x.fillStyle = C.ivory; x.textAlign = 'left'; x.fillText(t, r.x + 6, line - 34);
    } },
    proofread: { ground: 'red', ink: 'ink', draw(x, r, C, b, c) {
      const w = r.w * .9, h = r.h * .86, X = r.x + r.w / 2, Y = r.y + r.h / 2;
      [[9, C.burgundy], [5.5, C.silver], [2, C.ink]].forEach(([a, col]) => at(x, X + a * 4, Y, a, () => box(x, -w / 2, -h / 2, w, h, col)));
      at(x, X, Y, -2, () => {
        box(x, -w / 2, -h / 2, w, h, C.ivory); const th = h * .62, p = 44;
        const f = fit(x, c.strike || ' ', w - p * 2, th - p, 270, s => `400 ${s}px ${HEAD}`, .94), top = -h / 2 + p;
        x.fillStyle = '#a4a9ad'; x.textAlign = 'left'; f.l.forEach((t, i) => { const y = top + i * f.s * .94 + f.s * .8; x.fillStyle = '#a4a9ad'; x.fillText(t, -w / 2 + p, y); });
        x.strokeStyle = C.red; x.lineCap = 'round'; x.lineWidth = Math.max(18, f.s * .13);
        f.l.forEach((t, i) => { const y = top + i * f.s * .94 + f.s * .5, tw = x.measureText(t).width; x.beginPath(); x.moveTo(-w / 2 + p - 14, y + 14); x.bezierCurveTo(-w / 2 + p + tw * .3, y - 18, -w / 2 + p + tw * .7, y + 20, -w / 2 + p + tw + 14, y - 12); x.stroke(); });
        const used = f.l.length * f.s * .94 + p;
        text(x, c.note || ' ', -w / 2 + p, -h / 2 + used, w - p * 2, h - used - 24, 190, C.red, { font: s => `400 ${s}px ${PEN}`, lead: 1.15, align: 'right', v: 'mid' });
      });
    } }
  };

  // A feathered archery arrow lying along the x axis, tail at 0, point at `len`.
  function arrow(x, len, k, C) {
    const shaft = x.createLinearGradient(0, -5 * k, 0, 5 * k); shaft.addColorStop(0, '#f3f5f6'); shaft.addColorStop(.5, C.silver); shaft.addColorStop(1, '#7d8389');
    box(x, 0, -3.2 * k, len - 20 * k, 6.4 * k, shaft);
    poly(x, [[len, 0], [len - 40 * k, -15 * k], [len - 30 * k, 0], [len - 40 * k, 15 * k]], shaft);
    for (const d of [-1, 1]) { poly(x, [[4 * k, d * 3 * k], [-10 * k, d * 21 * k], [46 * k, d * 21 * k], [66 * k, d * 3 * k]], d < 0 ? C.silver : FEATHER);
      x.strokeStyle = 'rgba(20,12,14,.35)'; x.lineWidth = 1.6 * k; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo((14 + i * 10) * k, d * 3 * k); x.lineTo((i * 10) * k, d * 20 * k); x.stroke(); } }
  }
  // The wordmark sits on its arrow.
  function logo(x, name, right, base, s, C, ink) {
    x.font = `400 ${s}px ${HEAD}`; x.textAlign = 'right'; x.textBaseline = 'alphabetic'; const n = String(name).toUpperCase(), w = x.measureText(n).width;
    x.fillStyle = C[ink]; x.fillText(n, right, base);
    x.save(); x.translate(right - w - s * .1, base + s * .42); arrow(x, w + s * .12, s / 62, ink === 'ink' ? { ...C, silver: '#4a4447' } : C); x.restore(); return w;
  }
  // Printed-poster texture: worn specks and a faint halftone. The same specks land in the same place every time.
  function grain(x, W, H) {
    let q = 7; const r = () => (q = q * 16807 % 2147483647) / 2147483647, n = W * H / 420;
    for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? 'rgba(255,244,225,.10)' : 'rgba(10,4,6,.13)'; const d = 1 + r() * 2.4; x.fillRect(r() * W, r() * H, d, d); }
  }

  function draw(x, size, c, brand) {
    const [W, H] = SIZES[size] || SIZES.square, C = brand.colors, P = PICTURES[c.visual] || PICTURES.grid, ink = C[P.ink], story = size === 'story';
    const p = 60, top = story ? 270 : 52, end = H - (story ? 380 : 48);
    box(x, 0, 0, W, H, C[P.ground] || P.ground); grain(x, W, H);
    const hh = text(x, c.headline, p, top, W - p * 2, H * (story ? .17 : .235), story ? 170 : 150, ink);
    const foot = 92, y = top + hh + 34;
    P.draw(x, { x: p, y, w: W - p * 2, h: end - foot - 26 - y }, C, brand, c);
    const lw = logo(x, brand.name, W - p, end - 34, 56, C, P.ink);
    text(x, c.support, p, end - foot, W - p * 2 - lw - 30, foot, 44, ink, { font: s => `600 ${s}px ${BODY}`, lead: 1.12, v: 'mid' });
  }
  // Paint one ad into a canvas element at the given pixel width.
  function paint(canvas, size, c, brand, width) {
    const [W, H] = SIZES[size], k = (width || W) / W; canvas.width = Math.round(W * k); canvas.height = Math.round(H * k);
    const x = canvas.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0); draw(x, size, c, brand); return canvas;
  }
  const png = (size, c, brand) => new Promise((ok, no) => paint(document.createElement('canvas'), size, c, brand).toBlob(b => b ? ok(b) : no(new Error('The image could not be made')), 'image/png'));
  root.Ads = { SIZES, fonts, paint, png, arrow };
})(globalThis);
