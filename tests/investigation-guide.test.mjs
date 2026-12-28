import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {createContext, runInContext} from 'node:vm';

const context = createContext();
for (const file of ['labs/classroom-guides', 'app/observations']) {
  runInContext(readFileSync(new URL(`../src/js/${file}.js`, import.meta.url), 'utf8'), context);
}
const steps = runInContext('classroomGuides', context);
const next = context.nextGuideStep;

test('Moon captures lead to the second trial and then the explanation', () => {
  const moon = steps['moon-phases'];
  assert.equal(next(moon, 0, 1), 1);
  assert.equal(next(moon, 1, 2), 2);
  assert.equal(next(moon, 2, 1), 2);
});

test('a shared capture step stays visible until B is saved', () => {
  const pulse = steps['pulse-recovery'];
  assert.equal(next(pulse, 1, 1), 1);
  assert.equal(next(pulse, 1, 2), 2);
});

test('optional captures leave manual steps alone and never advance past the end', () => {
  assert.equal(next(steps['seed-flight'], 1, 1), 1);
  assert.equal(next(['Capture a sample.', 'Compare.'], 0, 1), 0);
  assert.equal(next(steps['seedling-light-trial'], 2, 2), 2);
});
