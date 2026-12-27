// Top-view drawings, all in real millimetres so sizes compare honestly.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.AtlasDraw = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const f = (n) => Math.round(n * 10) / 10;
  function dims(b, db) {
    if (b.plane) return b.size_mm ? { w: b.size_mm, h: 1110, plane: true, vtol: !!b.vtol } : null;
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
        (d.vtol ? [[-300, -h * .36], [300, -h * .36], [0, h * .42]] : [[0, -h * .93]]).map((p) => `<circle class="prop" cx="${p[0]}" cy="${f(p[1])}" r="127"/>`).join('');
    }
    const arm = Math.max(5, d.r * .07), hub = d.r * .28;
    return d.pts.map((p) => `<line class="arm" x1="0" y1="0" x2="${f(p[0])}" y2="${f(p[1])}" stroke-width="${f(arm)}"/>`).join('') +
      `<rect class="body" x="${f(-hub)}" y="${f(-hub * 1.25)}" width="${f(hub * 2)}" height="${f(hub * 2.5)}" rx="${f(hub * .3)}"/>` +
      d.pts.map((p) => `<circle class="prop" cx="${f(p[0])}" cy="${f(p[1])}" r="${f(d.prop / 2)}"/><circle class="motor" cx="${f(p[0])}" cy="${f(p[1])}" r="${f(arm * .9)}"/>`).join('');
  }
  // Wiring as a left-to-right graph. Power runs are marked by the parts they pass through.
  const X = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function wiring(edges) {
    const nodes = {}, inc = {}; edges.forEach(([a, b, t]) => { nodes[a] = nodes[a] || 0; nodes[b] = nodes[b] || 0; (inc[b] = inc[b] || []).push([a, t]); });
    for (let k = 0; k < 12; k++) edges.forEach(([a, b]) => { nodes[b] = Math.max(nodes[b], nodes[a] + 1); });
    const names = Object.keys(nodes), out = {}; edges.forEach(([a, b]) => { out[a] = Math.min(out[a] || 99, nodes[b]); });
    names.forEach((n) => { if (!inc[n] && !/^Battery/.test(n)) nodes[n] = Math.max(0, out[n] - 1); });
    const cols = []; names.forEach((n) => (cols[nodes[n]] = cols[nodes[n]] || []).push(n));
    const W = 1240, bw = Math.min(236, (W - 70 * (cols.length - 1)) / cols.length), step = (W - bw) / Math.max(1, cols.length - 1), tall = Math.max(...cols.map((c) => c.length)), bh = 68, gap = 24, H = tall * (bh + gap) + 10, pos = {};
    cols.forEach((c, i) => c.forEach((n, j) => { pos[n] = [i * step, (H - (c.length * (bh + gap) - gap)) / 2 + j * (bh + gap)]; }));
    const power = (a, b) => /^(Battery|Power)/.test(a) && !/Pixhawk|controller/i.test(b) || /motors$/.test(b) && /ESC/.test(a);
    const wrap = (t, n) => { const w = t.split(' '), l = ['']; w.forEach((q) => { if ((l[l.length - 1] + ' ' + q).trim().length > n) l.push(q); else l[l.length - 1] = (l[l.length - 1] + ' ' + q).trim(); }); return l.length > 2 ? [l[0], l.slice(1).join(' ').slice(0, n - 1).replace(/[ ,]+$/, '') + '…'] : l; };
    let g = '';
    edges.forEach(([a, b]) => { const p = pos[a], q = pos[b], x1 = p[0] + bw, y1 = p[1] + bh / 2, x2 = q[0], y2 = q[1] + bh / 2, same = x2 <= x1, m = (x1 + x2) / 2, low = (H - 4 - (y1 + y2) / 8) / .75; g += `<path${power(a, b) ? ' class="pw"' : ''} d="${same ? `M${f(p[0] + bw / 2)} ${f(p[1] < q[1] ? p[1] + bh : p[1])}V${f(p[1] < q[1] ? q[1] : q[1] + bh)}` : nodes[b] - nodes[a] > 1 ? `M${f(x1)} ${f(y1)}C${f(x1 + 90)} ${f(low)} ${f(x2 - 90)} ${f(low)} ${f(x2)} ${f(y2)}` : `M${f(x1)} ${f(y1)}C${f(m)} ${f(y1)} ${f(m)} ${f(y2)} ${f(x2)} ${f(y2)}`}"/>`; });
    names.forEach((n) => { const p = pos[n], sub = (inc[n] || []).length === 1 ? wrap(inc[n][0][1], Math.floor(bw / 6.4)) : inc[n] ? [inc[n].length + ' connections, listed below'] : []; g += `<g><rect${/^Battery/.test(n) ? ' class="src"' : ''} x="${f(p[0])}" y="${f(p[1])}" width="${f(bw)}" height="${bh}"/><text x="${f(p[0] + 14)}" y="${f(p[1] + (sub.length === 2 ? 23 : sub.length ? 30 : 40))}">${X(n)}</text>${sub.map((s, i) => `<text class="s" x="${f(p[0] + 14)}" y="${f(p[1] + (sub.length === 2 ? 41 : 49) + i * 15)}">${X(s)}</text>`).join('')}</g>`; });
    return `<svg class="wire" viewBox="-2 0 ${W + 4} ${f(H)}" role="img" aria-label="Wiring diagram. The same connections are listed below.">${g}</svg>`;
  }
  return { dims, shape, wiring };
});
