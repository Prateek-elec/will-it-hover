// Top-view drawings, all in real millimetres so sizes compare honestly.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.AtlasDraw = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const f = (n) => Math.round(n * 10) / 10;
  function dims(b, db) {
    if (b.plane) return b.size_mm ? { w: b.size_mm, h: 1110, plane: true } : null;
    let wb = b.size_mm, prop = b.prop_mm;
    if (b.parts) {
      const fr = db.frames.find((x) => x.id === b.parts.frame), m = db.motors.find((x) => x.id === b.parts.motor);
      wb = fr.wheelbase_mm; prop = m.props.find((x) => x.id === b.parts.prop).diameter_in * 25.4;
    }
    const n = b.motors, r = wb / 2, pts = [];
    for (let i = 0; i < n; i++) { const a = Math.PI * 2 * i / n + (n === 4 ? Math.PI / 4 : 0); pts.push([r * Math.cos(a), r * Math.sin(a)]); }
    const mx = Math.max(...pts.map((p) => p[0])), my = Math.max(...pts.map((p) => p[1]));
    return { w: 2 * mx + prop, h: 2 * my + prop, pts, prop, r };
  }
  function shape(d) {
    if (d.plane) {
      const w = d.w / 2, h = d.h / 2;
      return `<path class="body" d="M${-w} ${-h * .22} L${-60} ${-h * .3} L-60 ${-h * .75} Q0 ${-h * 1.15} 60 ${-h * .75} L60 ${-h * .3} L${w} ${-h * .22} L${w} ${h * .02} L60 ${h * .08} L30 ${h * .72} L210 ${h * .8} L210 ${h} L-210 ${h} L-210 ${h * .8} L-30 ${h * .72} L-60 ${h * .08} L${-w} ${h * .02}Z"/>` +
        [[-300, -h * .36], [300, -h * .36], [0, h * .42]].map((p) => `<circle class="prop" cx="${p[0]}" cy="${f(p[1])}" r="127"/>`).join('');
    }
    const arm = Math.max(5, d.r * .07), hub = d.r * .28;
    return d.pts.map((p) => `<line class="arm" x1="0" y1="0" x2="${f(p[0])}" y2="${f(p[1])}" stroke-width="${f(arm)}"/>`).join('') +
      `<rect class="body" x="${f(-hub)}" y="${f(-hub * 1.25)}" width="${f(hub * 2)}" height="${f(hub * 2.5)}" rx="${f(hub * .3)}"/>` +
      d.pts.map((p) => `<circle class="prop" cx="${f(p[0])}" cy="${f(p[1])}" r="${f(d.prop / 2)}"/><circle class="motor" cx="${f(p[0])}" cy="${f(p[1])}" r="${f(arm * .9)}"/>`).join('');
  }
  function lineup(builds, db, opt) {
    opt = opt || {};
    const items = builds.map((b) => ({ b, d: dims(b, db) })).filter((x) => x.d);
    const gap = 175, H = Math.max(...items.map((i) => i.d.h)), base = H + 60;
    let x = 60, out = '';
    items.forEach(({ b, d }) => {
      const slot = Math.max(d.w, 330), cx = x + slot / 2;
      out += `<g class="craft" data-id="${b.id}"${opt.interactive ? ` tabindex="0" role="button" aria-label="Show ${b.name}"` : ''}>` +
        `<rect class="hit" x="${f(x - gap / 2)}" y="0" width="${f(slot + gap)}" height="${f(base + 260)}"/>` +
        `<g transform="translate(${f(cx)} ${f(base - d.h / 2)})">${shape(d)}</g>` +
        `<text x="${f(cx)}" y="${f(base + 120)}" class="lbl">${b.short}</text><text x="${f(cx)}" y="${f(base + 205)}" class="sub">${b.weight_label}</text></g>`;
      x += slot + gap;
    });
    const W = x - gap + 60;
    out += `<g class="ruler"><line x1="60" y1="120" x2="1060" y2="120"/><line x1="60" y1="90" x2="60" y2="150"/><line x1="1060" y1="90" x2="1060" y2="150"/><text x="60" y="230">1 metre</text></g>`;
    return { svg: out, w: Math.round(W), h: Math.round(base + 260) };
  }
  return { dims, shape, lineup };
});
