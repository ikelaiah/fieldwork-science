import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {createContext, runInContext} from 'node:vm';

const labs = {};
const context = createContext({
  SCIENCE: 'science',
  registerStemLab: lab => { labs[lab.id] = lab; },
  choiceControl: (key, label, options) => ({key, options}),
  rangeControl: (key, label, min, max) => ({key, min, max})
});
runInContext(readFileSync(new URL('../src/js/labs/field-science.js', import.meta.url), 'utf8'), context);
const {discOverlap, umbraToMoon} = runInContext('({discOverlap, umbraToMoon})', context);

test('Earth’s umbra at the Moon’s distance is about 2.65 Moon radii', () => {
  // 6,371 km − 384,400 km × (696,000 − 6,371) / 149,600,000 ≈ 4,600 km; Moon radius 1,737.4 km.
  const umbra = 6371 - 384400 * (696000 - 6371) / 149600000;
  assert.ok(Math.abs(umbraToMoon - umbra / 1737.4) < .02);
});

test('a lunar eclipse stays total well off-centre, and the offset slider can clear the umbra', () => {
  const covered = offset => discOverlap(1, umbraToMoon, offset) / Math.PI;
  assert.equal(covered(1.6), 1);
  assert.ok(covered(2.5) > 0 && covered(2.5) < 1);
  const offset = labs['shadow-alignment'].controls.find(control => control.key === 'offset');
  assert.ok(offset.max >= 1 + umbraToMoon && -offset.min >= 1 + umbraToMoon);
  assert.equal(covered(offset.max), 0);
});
