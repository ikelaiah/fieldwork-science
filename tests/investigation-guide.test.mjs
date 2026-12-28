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

function trial(phase, day) {
  return {readings:new Map([['Moon phase', phase], ['Cycle day', day]]), settings:[day]};
}

test('Moon guidance checks the requested phase in each slot and retains off-guide captures', () => {
  const hint = pair => context.comparisonHint('moon-phases', pair);
  const first = trial('First quarter', '7.4');
  const last = trial('Last quarter', '22.1');
  const newMoon = trial('New Moon', '0');
  const pair = [newMoon, newMoon];
  assert.equal(hint([]), null);
  assert.equal(hint([first]), null);
  assert.equal(hint([last]).phase, 'First quarter');
  assert.match(hint(pair).message, /same phase/);
  assert.deepEqual(pair, [newMoon, newMoon]);
  assert.equal(hint([first, first]).slot, 1);
  assert.equal(hint([first, newMoon]).phase, 'Last quarter');
  assert.equal(hint([first, last]), null);
});

test('matching readings only trigger the repeat reminder with matching settings', () => {
  const hint = pair => context.comparisonHint('forces-and-motion', pair);
  const a = {settings:['Mass · 2 kg'], readings:new Map([['Speed','0 m/s']])};
  assert.equal(hint([a]), null);
  assert.match(hint([a, a]).message, /same settings and readings/);
  assert.equal(hint([a, {...a, settings:['Mass · 4 kg']}]), null);
  assert.equal(hint([a, {...a, readings:new Map([['Speed','1 m/s']])}]), null);
});

test('capture status preserves the instructions for saved and mismatched trials', () => {
  const step = steps['moon-phases'][1];
  const state = {pair: [trial('First quarter', '7.4')]};
  assert.equal(context.stepWithStatus(step, state), step);
  state.pair.push(trial('First quarter', '7.4'));
  state.hint = context.comparisonHint('moon-phases', state.pair);
  const correction = context.stepWithStatus(step, state);
  assert.match(correction, /Select Last quarter, then Replace B/);
  assert.doesNotMatch(correction, /Capture B/);
  assert.match(context.stepWithStatus(step, state, 'Last quarter'), /Choose Replace B/);
  state.pair[1] = trial('Last quarter', '22.1');
  state.hint = context.comparisonHint('moon-phases', state.pair);
  assert.equal(context.stepWithStatus(step, state), step + ' · B saved');
  const shared = 'Capture A, move the screen and capture B.';
  assert.equal(context.stepWithStatus(shared, state), shared + ' · A saved · B saved');
});

test('Moon suggestions precede capture, prioritise repairs and stop at a valid pair', () => {
  const state = {pair: []};
  const target = () => {
    state.hint = context.comparisonHint('moon-phases', state.pair);
    return context.moonCaptureTarget(state);
  };
  assert.equal(target().phase, 'First quarter');
  state.pair.push(trial('New Moon', '0.0'));
  assert.equal(target().slot, 0);
  state.pair[0] = trial('First quarter', '7.4');
  assert.equal(target().phase, 'Last quarter');
  state.pair.push(state.pair[0]);
  assert.equal(target().slot, 1);
  state.pair[1] = trial('Last quarter', '22.1');
  assert.equal(target(), null);
});

test('guided keyboard actions select the next phase before saving and finish at the pair', () => {
  const state = {pair: []};
  const action = phase => context.moonCaptureAction(state, phase);
  assert.equal(action('New Moon'), 'suggest-phase');
  assert.equal(action('First quarter'), 'capture');
  state.pair.push(trial('First quarter', '7.4'));
  assert.equal(action('First quarter'), 'suggest-phase');
  assert.equal(action('Last quarter'), 'capture');
  state.pair.push(trial('Last quarter', '22.1'));
  assert.equal(action('Last quarter'), 'view-pair');
  state.pair[0] = trial('New Moon', '0.0');
  state.hint = context.comparisonHint('moon-phases', state.pair);
  assert.equal(action('Last quarter'), 'suggest-phase');
  assert.equal(action('First quarter'), 'replace-a');
});

test('Moon instructions name the suggested action before the corresponding capture', () => {
  const [a, b] = steps['moon-phases'];
  assert.match(a, /^Select First quarter.*Capture A/);
  assert.match(b, /Select Last quarter.*Capture B/);
});

test('incorrect A changes the live instruction from phase selection to replacement', () => {
  const pair = [trial('Last quarter', '22.1')];
  const state = {pair, hint: context.comparisonHint('moon-phases', pair)};
  const prompt = phase => context.stepWithStatus(steps['moon-phases'][0], state, phase);
  assert.match(prompt('Last quarter'), /^Select First quarter, then Replace A/);
  assert.match(prompt('First quarter'), /^Choose Replace A/);
  assert.doesNotMatch(prompt('First quarter'), /Capture A|Select First quarter/);
});

test('only a matching phase with A alone needs an explicit repeat', () => {
  const first = trial('First quarter', '7.4');
  const repeat = context.repeatsMoonPhase;
  assert.equal(repeat([], 'First quarter'), false);
  assert.equal(repeat([first], 'First quarter'), true);
  assert.equal(repeat([first], 'Last quarter'), false);
  assert.equal(repeat([first, first], 'First quarter'), false);
});

test('Moon previews cannot advance the active step or override a repair', () => {
  const a = trial('First quarter', '7.4');
  const b = trial('Last quarter', '22.1');
  for (const [pair, active] of [[[], 0], [[a], 1], [[a,b], 2], [[a,a], 1], [[b,b], 0]]) {
    const state = {pair, hint: context.comparisonHint('moon-phases', pair)};
    for (const step of [0, 1, 2]) assert.equal(context.moonGuideStep({...state, step}), active);
  }
});
