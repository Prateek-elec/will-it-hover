// Planning tools: goal finder, shopping list and build progress. Everything the visitor types stays in this browser.
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.AtlasPlanner = factory(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const maxPayload = (b) => b.payload_max_g || (b.order < 5 ? 500 : 2000);

  // For every parts build, keep its frame and controller, and try each motor, propeller, ESC and battery.
  // Returns one version per build: no failed check, goal met, fewest changes and cautions. Then the nearest miss if nothing fits.
  function find(A, builds, db, goal) {
    const hits = []; let near = null, tried = 0;
    for (const b of builds) {
      if (b.kind !== 'parts' || goal.payload_g > maxPayload(b)) continue; let best = null;
      for (const m of db.motors) for (const p of m.props) for (const e of db.escs) for (const k of db.batteries) {
        const parts = {}; if (m.id !== b.parts.motor) parts.motor = m.id; if (parts.motor || p.id !== b.parts.prop) parts.prop = p.id; if (e.id !== b.parts.esc) parts.esc = e.id; if (k.id !== b.parts.battery) parts.battery = k.id;
        const r = A.analyse(b, db, { parts, payload_g: goal.payload_g, air: goal.air }); tried++; if (r.verdict === 'fail' || !r.hover_min || goal.max_g && r.auw_g > goal.max_g) continue;
        const changes = ['motor', 'esc', 'battery'].filter((q) => parts[q]).length + (parts.prop && !parts.motor ? 1 : 0), score = changes + r.checks.reduce((s, c) => s + (c.status === 'warn' ? 1.5 : c.status === 'unknown' ? .5 : 0), 0), hit = { build: b, parts, r, changes, score };
        if (r.hover_min < goal.minutes) { if (!near || r.hover_min > near.r.hover_min) near = hit; continue; }
        if (!best || score < best.score || score === best.score && r.auw_g < best.r.auw_g) best = hit;
      }
      if (best) hits.push(best);
    }
    return { hits: hits.sort((a, b) => a.r.auw_g - b.r.auw_g), near, tried };
  }

  // Unit prices are the visitor's own. Lines without a price are counted, never guessed.
  function total(lines, price) { let sum = 0, priced = 0; for (const l of lines) { const p = price[l.label]; if (p > 0) { sum += p * l.qty; priced++; } } return { sum, priced, of: lines.length }; }
  const shop = (r) => r.lines.filter((l) => l.label !== 'Payload');
  function csv(lines, price, cur) {
    const q = (v) => { let s = String(v == null ? '' : v); if (/^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
    return [['Part', 'Quantity', `Unit price (${cur})`, 'Line total', 'Link'], ...lines.map((l) => { const p = price[l.label]; return [l.label, l.qty, p || '', p ? +(p * l.qty).toFixed(2) : '', l.link || '']; })].map((r) => r.map(q).join(',')).join('\r\n');
  }
  // Storage can be blocked or full. The page must still work then.
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('atlas:' + k)) || d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('atlas:' + k, JSON.stringify(v)); return true; } catch (e) { return false; } } };
  return { find, total, shop, csv, store, maxPayload };
});
