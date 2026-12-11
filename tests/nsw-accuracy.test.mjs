import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {createContext, runInContext} from 'node:vm';

const model = createContext();
for (const file of ['lunar-cycle', 'atoms']) {
  runInContext(readFileSync(new URL(`../src/js/nsw/${file}.js`, import.meta.url), 'utf8'), model);
}

test('quarter, full and new Moon each occupy one slider tick per cycle', () => {
  const classify = runInContext('day => phaseNames[moonPhaseIndex(day)]', model);
  const eventDays = [];
  for (let tick = 0; tick < 295; tick++) {
    const day = tick / 10;
    if (!/crescent|gibbous/.test(classify(day))) eventDays.push(day);
  }
  assert.deepEqual(eventDays, [0, 7.4, 14.8, 22.1]);
  for (const [day, name] of [
    [6, 'Waxing crescent'], [7.375, 'First quarter'], [7.5, 'Waxing gibbous'],
    [14.7, 'Waxing gibbous'], [14.75, 'Full Moon'], [14.9, 'Waning gibbous'],
    [22, 'Waning gibbous'], [22.125, 'Last quarter'], [22.2, 'Waning crescent'],
    [29.4, 'Waning crescent'], [29.5, 'New Moon']
  ]) assert.equal(classify(day), name, `Day ${day}`);
});

test('the first 18 elements each have two distinct isotopes with the same neutral electron count', () => {
  const elements = runInContext('elements', model);
  const shellCounts = runInContext('shellCounts', model);
  assert.equal(elements.length, 18);
  for (const [index, [symbol, , masses]] of elements.entries()) {
    const protons = index + 1;
    assert.equal(masses.length, 2, symbol);
    assert.equal(new Set(masses).size, 2, symbol);
    assert.ok(masses.every(mass => Number.isInteger(mass) && mass >= protons), symbol);
    assert.equal(shellCounts(protons).reduce((total, electrons) => total + electrons), protons, symbol);
  }
  const heliumMasses = Array.from(elements[1][2]);
  assert.deepEqual(heliumMasses, [4, 3]);
  const unstable = runInContext('radioactiveExamples', model);
  assert.ok(heliumMasses.every(mass => !unstable.has(`He-${mass}`)));
  assert.deepEqual(elements.flatMap(([symbol, , masses]) =>
    Array.from(masses, mass => `${symbol}-${mass}`).filter(isotope => unstable.has(isotope))
  ).join(','), 'Be-10,F-18,Na-22,Al-26,P-32');
});
