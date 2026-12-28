#!/usr/bin/env node
// Builds docs/data.js, builds/*.md, and the README gallery and table from data/.
// `--check` changes nothing and fails if any generated file is out of date.
const fs = require('fs'), path = require('path');
const { A, ROOT, load, kg, PROOF } = require('./lib.js');
const X = require('../docs/explain.js');
const { db, builds, real } = load(), checkOnly = process.argv.includes('--check'), stale = [];
function put(rel, text) {
  const p = path.join(ROOT, rel), old = fs.existsSync(p) ? fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n') : null;
  if (old === text) return;
  if (checkOnly) stale.push(rel); else { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text); }
}
put('docs/data.js', 'window.ATLAS_DATA=' + JSON.stringify({ db, builds, proof: PROOF, real }) + ';\n');

const SITE = 'https://prateek-elec.github.io/will-it-hover/', has = (n) => fs.existsSync(path.join(ROOT, 'docs/assets/renders', n + '.jpg'));
const kinds = (b) => X.partsOf(b, b.kind === 'parts' ? A.resolve(b, db) : null);
const span = (r) => { const a = r.hover_min_low.toFixed(0), b = r.hover_min.toFixed(0); return a === b ? `~${b} min` : `${a}–${b} min`; };
const MARK = { pass: '✅ OK', warn: '⚠️ Caution', fail: '❌ Problem', unknown: '❔ Unknown' };
const li = (a) => a.map((x) => `- ${x}`).join('\n'), ol = (a) => a.map((x, i) => `${i + 1}. ${x}`).join('\n');
for (const b of builds) {
  const m = [`<!-- Generated from data/builds/${b.id}.json. Edit that file, then run: node scripts/generate.js -->`, `# ${b.name}`, `**${b.tagline}.**`,
    ...['', '-parts'].filter((s) => has(b.id + s)).map((s) => `![${b.name}${s ? ', taken apart, with every part named' : ''}](../docs/assets/renders/${b.id}${s}.jpg)`), `[Open it in 3D](${SITE}#build=${b.id})`,
    `| | |\n|---|---|\n| Good for | ${b.use.join(', ')} |\n| Level | ${b.level} |\n| Firmware | ${b.firmware} |\n| Proof | **${PROOF[b.proof][0]}.** ${PROOF[b.proof][1]} |`];
  let src; const G = A.guide(b, b.kind === 'parts' ? A.analyse(b, db) : null);
  if (b.kind === 'parts') {
    const r = A.analyse(b, db), c = r.config;
    m.push(`## Key numbers\n\n| Takeoff weight | Hover time | Thrust-to-weight | Hover power | Full-throttle current |\n|---|---|---|---|---|\n| ${kg(r.auw_g)} | ${span(r)} | ${r.twr.toFixed(1)}:1 | ${r.hover_w.toFixed(0)} W | ${r.max_total_a.toFixed(0)} A |\n\nSteady hover to 20 % battery${c.payload ? `, carrying ${kg(c.payload)}` : ', no extra payload'}. ${Math.round(r.estimated_g)} g of the weight is estimated.${r.hover.extrapolated ? ' Hover is below the lowest bench-test point, so the time is extrapolated.' : ''}`);
    m.push(`## Parts\n\n| Part | Qty | Weight |\n|---|---:|---:|\n${r.lines.map((l) => `| ${l.link ? `[${l.label}](${l.link})` : l.label}${l.estimate ? ' *(est.)*' : ''} | ${l.qty} | ${l.total ? Math.round(l.total) + ' g' : 'included'} |`).join('\n')}\n| **Takeoff weight** | | **${Math.round(r.auw_g)} g** |`);
    m.push(`## Compatibility check\n\n| Result | Check | Detail |\n|---|---|---|\n${r.checks.map((k) => `| ${MARK[k.status]} | ${k.title} | ${k.detail} |`).join('\n')}`);
    const used = [c.frame, c.motor, c.esc, c.fc, c.battery].filter(Boolean);
    m.push(`### Notes on the parts\n\n${li(used.filter((p) => p.notes).map((p) => `**${p.name}:** ${p.notes}`))}`);
    src = used.flatMap((p) => p.sources);
  } else {
    m.push(`## [${b.kit.name}](${b.kit.sources[0]})\n\n| | |\n|---|---|\n${b.kit.facts.map((f) => `| ${f[0]} | ${f[2] ? `[${f[1]}](${f[2]})` : f[1]} |`).join('\n')}`);
    if (b.links) m.push(li(b.links.map((l) => `[${l[0]}](${l[1]})`)));
    src = b.kit.sources;
  }
  m.push(`## Learn each part\n\nOpen a part to see inside it and read how it works, how to choose one and what goes wrong.\n\n${kinds(b).map((k) => `[${X[k].name}](${SITE}#build=${b.id}&part=${k})`).join(' · ')}`);
  m.push(`## Why this combination\n\n${li(G.why)}`);
  if (b.wiring) {
    const ids = {}, id = (n) => ids[n] || (ids[n] = 'n' + Object.keys(ids).length);
    m.push('## Wiring\n\n```mermaid\nflowchart LR\n' + G.wiring.map((w) => `  ${id(w[0])}["${w[0]}"] -->|"${w[2]}"| ${id(w[1])}["${w[1]}"]`).join('\n') + '\n```');
  }
  m.push(`## Setup, in order\n\n${ol(G.setup.map((x) => { const d = A.docs(b, x, G.flies); return x + (d.length ? ` *ArduPilot docs: ${d.map((q) => `[${q.name}](${q.url})`).join(', ')}*` : ''); }))}`, `The [nine tests before you fly](${SITE.replace(/#.*$/, '')}guide.html#test) are explained in the guide.`, `## Mistakes to avoid\n\n${li(G.mistakes)}`, `## Other options\n\n${li(b.alternatives.map((a) => `**[${a[0]}](${a[2]}):** ${a[1]}`))}`);
  m.push(`## Sources\n\n${li([...new Set(src)].map((s) => `<${s}>`))}`, `---\n\n[All builds](../README.md#the-builds) · Built this? [Send your measured weight and flight time](https://github.com/Prateek-elec/will-it-hover/issues/new?template=build-report.yml)`);
  put(`builds/${b.id}.md`, m.join('\n\n') + '\n');
}
const readme = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8').replace(/\r\n/g, '\n');
const table = '| Build | Weight | Hover time | Thrust-to-weight | Level | Proof |\n|---|---:|---:|---:|---|---|\n' + builds.map((b) => {
  const r = b.kind === 'parts' && A.analyse(b, db);
  return `| [**${b.name}**](builds/${b.id}.md) | ${b.weight_label || 'not recorded'} | ${r ? span(r) : 'see build'} | ${r ? r.twr.toFixed(1) + ':1' : '-'} | ${b.level} | ${PROOF[b.proof][0]} |`;
}).join('\n');
const pics = builds.filter((b) => has(b.id)).map((b) => `<a href="builds/${b.id}.md"><img src="docs/assets/renders/${b.id}.jpg" width="49%" alt="${b.name}"></a>`).join('\n');
const slot = /(<!-- builds:start -->\n)[\s\S]*?(<!-- builds:end -->)/;
if (!slot.test(readme)) throw new Error('README.md has lost its builds:start and builds:end markers');
const pct = (v) => `${Math.abs(v * 100).toFixed(0)} %`, two = (a, z) => a === z ? `${a}` : `${a}–${z}`, R = real.map((x) => A.real(x, db, builds)), S = A.realSum(R);
const proofTable = `We set the calculator to the weight and battery of drones that other people built and timed. In ${S.n} comparisons, **${S.hit} match, ${S.near} are within 15 %, and ${S.off} is far off.**\n\n| Drone | Real weight | Our own estimate | They say | We calculate | Result |\n|---|---:|---:|---|---|---|\n` + real.map((x, i) => `| [${x.name}](${x.link}) | ${x.auw_g ? x.auw_g + ' g' : 'not given'} | ${R[i].own_g ? `${Math.round(R[i].own_g)} g` : '-'} | ${two(...x.says)} min ${x.how} (${x.who}) | ${two(Math.round(R[i].low), Math.round(R[i].high))} min | ${R[i].gap ? `${pct(R[i].gap)} too ${R[i].gap > 0 ? 'high' : 'low'}` : 'Matches'} |`).join('\n') + `\n\nOur own weight estimate was too high on all ${S.heavy.length} drones where we could compare it, by ${S.heavy[0]} to ${S.heavy[S.heavy.length - 1]} %. The result is measured from the nearest end of our range.`;
const slot2 = /(<!-- real:start -->\n)[\s\S]*?(<!-- real:end -->)/;
if (!slot2.test(readme)) throw new Error('README.md has lost its real:start and real:end markers');
put('README.md', readme.replace(slot, (_, a, z) => `${a}${pics}\n\n${table}\n${z}`).replace(slot2, (_, a, z) => `${a}${proofTable}\n${z}`));
if (stale.length) { console.error('Out of date, run "node scripts/generate.js":\n  ' + stale.join('\n  ')); process.exit(1); }
console.log(checkOnly ? 'Generated files are up to date.' : `Generated ${builds.length} build pages.`);
