#!/usr/bin/env node
// Builds docs/data.js, builds/*.md, the README table and the hero image from data/.
// `--check` changes nothing and fails if any generated file is out of date.
const fs = require('fs'), path = require('path');
const { A, ROOT, load, kg, PROOF } = require('./lib.js');
const D = require('../docs/draw.js');
const { db, builds } = load(), checkOnly = process.argv.includes('--check'), stale = [];
function put(rel, text) {
  const p = path.join(ROOT, rel), old = fs.existsSync(p) ? fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n') : null;
  if (old === text) return;
  if (checkOnly) stale.push(rel); else { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text); }
}
put('docs/data.js', 'window.ATLAS_DATA=' + JSON.stringify({ db, builds, proof: PROOF }) + ';\n');

const L = D.lineup(builds, db);
put('docs/assets/lineup.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${L.w} ${L.h}" role="img" aria-label="Drones from 75 mm to a spray hexacopter, drawn to the same scale"><style>.arm{stroke:#10273a}.body,.motor{fill:#10273a}.prop{fill:#c43d00;fill-opacity:.17;stroke:#c43d00;stroke-width:7}.hit{fill:none}.lbl{font:650 78px system-ui,sans-serif;fill:#10273a;text-anchor:middle}.sub{font:62px system-ui,sans-serif;fill:#4c6475;text-anchor:middle}.ruler line{stroke:#4c6475;stroke-width:6}.ruler text{font:60px system-ui,sans-serif;fill:#4c6475}</style><rect width="${L.w}" height="${L.h}" fill="#eaf0f3"/>${L.svg}</svg>\n`);

const MARK = { pass: '✅ OK', warn: '⚠️ Caution', fail: '❌ Problem', unknown: '❔ Unknown' };
const li = (a) => a.map((x) => `- ${x}`).join('\n'), ol = (a) => a.map((x, i) => `${i + 1}. ${x}`).join('\n');
for (const b of builds) {
  const m = [`<!-- Generated from data/builds/${b.id}.json. Edit that file, then run: node scripts/generate.js -->`, `# ${b.name}`, `**${b.tagline}.**`,
    `| | |\n|---|---|\n| Good for | ${b.use.join(', ')} |\n| Level | ${b.level} |\n| Firmware | ${b.firmware} |\n| Proof | **${PROOF[b.proof][0]}.** ${PROOF[b.proof][1]} |`];
  let src;
  if (b.kind === 'parts') {
    const r = A.analyse(b, db), c = r.config;
    m.push(`## Key numbers\n\n| Takeoff weight | Hover time | Thrust-to-weight | Hover power | Full-throttle current |\n|---|---|---|---|---|\n| ${kg(r.auw_g)} | ~${r.hover_min.toFixed(0)} min | ${r.twr.toFixed(1)}:1 | ${r.hover_w.toFixed(0)} W | ${r.max_total_a.toFixed(0)} A |\n\nSteady hover to 20 % battery${c.payload ? `, carrying ${kg(c.payload)}` : ', no extra payload'}. ${Math.round(r.estimated_g)} g of the weight is estimated.${r.hover.extrapolated ? ' Hover is below the lowest bench-test point, so the time is extrapolated.' : ''}`);
    m.push(`## Parts\n\n| Part | Qty | Weight |\n|---|---:|---:|\n${r.lines.map((l) => `| ${l.label}${l.estimate ? ' *(est.)*' : ''} | ${l.qty} | ${l.total ? Math.round(l.total) + ' g' : 'included'} |`).join('\n')}\n| **Takeoff weight** | | **${Math.round(r.auw_g)} g** |`);
    m.push(`## Compatibility check\n\n| Result | Check | Detail |\n|---|---|---|\n${r.checks.map((k) => `| ${MARK[k.status]} | ${k.title} | ${k.detail} |`).join('\n')}`);
    const used = [c.frame, c.motor, c.esc, c.fc, c.battery].filter(Boolean);
    m.push(`### Notes on the parts\n\n${li(used.filter((p) => p.notes).map((p) => `**${p.name}:** ${p.notes}`))}`);
    src = used.flatMap((p) => p.sources);
  } else {
    m.push(`## ${b.kit.name}\n\n| | |\n|---|---|\n${b.kit.facts.map((f) => `| ${f[0]} | ${f[1]} |`).join('\n')}`);
    if (b.links) m.push(li(b.links.map((l) => `[${l[0]}](${l[1]})`)));
    src = b.kit.sources;
  }
  m.push(`## Why this combination\n\n${li(b.why)}`);
  if (b.wiring) {
    const ids = {}, id = (n) => ids[n] || (ids[n] = 'n' + Object.keys(ids).length);
    m.push('## Wiring\n\n```mermaid\nflowchart LR\n' + b.wiring.map((w) => `  ${id(w[0])}["${w[0]}"] -->|"${w[2]}"| ${id(w[1])}["${w[1]}"]`).join('\n') + '\n```');
  }
  m.push(`## Setup, in order\n\n${ol(b.setup)}`, `## Mistakes to avoid\n\n${li(b.mistakes)}`, `## Other options\n\n${li(b.alternatives.map((a) => `**${a[0]}:** ${a[1]}`))}`);
  m.push(`## Sources\n\n${li([...new Set(src)].map((s) => `<${s}>`))}`, `---\n\n[All builds](../README.md#the-builds) · Built this? [Send your measured weight and flight time](https://github.com/Prateek-elec/drone-build-atlas/issues/new?template=build-report.yml)`);
  put(`builds/${b.id}.md`, m.join('\n\n') + '\n');
}
const readme = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8').replace(/\r\n/g, '\n');
const table = '| Build | Weight | Hover time | Thrust-to-weight | Level | Proof |\n|---|---:|---:|---:|---|---|\n' + builds.map((b) => {
  const r = b.kind === 'parts' && A.analyse(b, db);
  return `| [**${b.name}**](builds/${b.id}.md) | ${b.weight_label || 'not recorded'} | ${r ? '~' + r.hover_min.toFixed(0) + ' min' : 'see build'} | ${r ? r.twr.toFixed(1) + ':1' : '-'} | ${b.level} | ${PROOF[b.proof][0]} |`;
}).join('\n');
put('README.md', readme.replace(/(<!-- builds:start -->\n)[\s\S]*?(\n<!-- builds:end -->)/, (_, a, z) => a + table + z));
if (stale.length) { console.error('Out of date, run "node scripts/generate.js":\n  ' + stale.join('\n  ')); process.exit(1); }
console.log(checkOnly ? 'Generated files are up to date.' : `Generated ${builds.length} build pages.`);
