const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const X = require('../docs/explain.js'), { A, load } = require('../scripts/lib.js');
const { db, builds } = load(), read = (f) => fs.readFileSync(path.join(__dirname, '../docs', f), 'utf8');

test('every part of every build has a full explanation', () => {
  for (const b of builds) {
    const r = b.kind === 'parts' ? A.analyse(b, db) : null;
    for (const k of X.partsOf(b, r && r.config)) {
      const e = X[k]; assert.ok(e, `${b.id}: no explanation for ${k}`);
      assert.ok(e.name && e.what && e.how.length >= 2 && e.choose.length && e.fail.length && Object.keys(e.inside).length >= 3, `${k} is incomplete`);
      const why = e.because(r, b); assert.ok(Array.isArray(why) && why.length, `${b.id}/${k} does not say why`);
      assert.ok(!/undefined|NaN|null|Infinity/.test(why.join(' ')), `${b.id}/${k}: ${why.join(' ')}`);
    }
  }
});
test('numbered pieces in the text exist in the 3D models, and diagrams exist', () => {
  const models = read('parts3d.js'), pics = read('graphics.js');
  for (const [k, e] of Object.entries(X)) {
    for (const key of Object.keys(e.inside)) assert.ok(models.includes(`sub('${key}'`), `${k}: "${key}" is not in parts3d.js`);
    assert.match(pics, new RegExp(`\\n    ${e.graphic}\\(`), `${k}: diagram ${e.graphic} is missing`);
  }
});
