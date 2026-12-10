import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {createContext, runInContext} from 'node:vm';

const context = createContext();
for (const path of [
  'shared/canvas.js', 'labs/runtime.js', 'labs/investigations/motion.js',
  'labs/investigations/buoyancy.js', 'labs/investigations/dilution.js',
  'labs/investigations/solar.js', 'labs/investigations/regression.js'
]) {
  const script = readFileSync(new URL(`../src/js/${path}`, import.meta.url), 'utf8');
  runInContext(script, context, {filename: path});
}

const models = runInContext('({motionAt, buoyancyState, dilutionPH, solarPower, flowFitPoints, linearFit})', context);
const closeTo = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-8, `${actual} ≠ ${expected}`);

test('negative acceleration reverses motion and can return the cart to its origin', () => {
  const settings = {velocity: 3, acceleration: -1.5};
  const turningPoint = models.motionAt(settings, 2);
  closeTo(turningPoint.position, 3);
  closeTo(turningPoint.velocity, 0);
  const returnToOrigin = models.motionAt(settings, 4);
  closeTo(returnToOrigin.position, 0);
  closeTo(returnToOrigin.velocity, -3);
});

test('buoyancy balances weight while floating, and a dense block displaces its entire volume', () => {
  const floating = models.buoyancyState(0.8, 1);
  closeTo(floating.submerged, 0.8);
  closeTo(floating.upthrust, floating.weight);
  assert.equal(floating.outcome, 'Floating');
  const sinking = models.buoyancyState(1.2, 1);
  assert.equal(sinking.submerged, 1);
  assert.ok(sinking.upthrust < sinking.weight);
  assert.equal(sinking.outcome, 'Sinking');
  assert.equal(models.buoyancyState(1, 1).outcome, 'Suspended');
});

test('dilution approaches pH 7 from below, and pure water is neutral in the model', () => {
  closeTo(models.dilutionPH(3, 0), 3);
  assert.ok(Math.abs(models.dilutionPH(3, 1) - 4) < 0.001);
  assert.ok(models.dilutionPH(3, 5) < 7);
  assert.ok(models.dilutionPH(3, 5) > 6.9);
  closeTo(models.dilutionPH(7, 4), 7);
});

test('a solar panel receives maximum power facing the Sun and zero power edge-on', () => {
  closeTo(models.solarPower(1000, 35, 55), 320);
  closeTo(models.solarPower(1000, 90, 90), 0);
  closeTo(models.solarPower(500, 35, 55), 160);
  assert.ok(models.solarPower(1000, 35, 30) < 320);
});

test('the selected outlier shifts the slope of the fitted line', () => {
  const original = models.linearFit(models.flowFitPoints(0));
  const withOutlier = models.linearFit(models.flowFitPoints(1));
  assert.ok(original.slope > 0);
  assert.ok(withOutlier.slope < original.slope);
});
