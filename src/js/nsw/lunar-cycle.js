const phaseNames = [
  'New Moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous',
  'Full Moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'
];
const lunarMonth = 29.5;

// Orientation in the lab's simplified Southern Hemisphere view.
function moonBrightSide(index) {
  if (index === 0) return 'No lit face';
  if (index === 4) return 'Whole disc';
  return index < 4 ? 'Left side' : 'Right side';
}

function moonAngle(day) {
  return (day % lunarMonth) / lunarMonth * Math.PI * 2;
}

function moonPhaseIndex(day) {
  // Identify the four phase events at the same tenth-of-a-day precision as the slider.
  const tick = Math.round(day * 10) % (lunarMonth * 10);
  for (let quarter = 0; quarter < 4; quarter++) {
    const eventTick = Math.round(quarter * lunarMonth * 10 / 4);
    if (tick === eventTick) return 2 * quarter;
    if (tick < eventTick) return 2 * quarter - 1;
  }
  return 7;
}

// Positions refer to the diagram, not compass directions in the observer’s sky.
function moonGeometry(day) {
  const positions = [
    'between the Sun and Earth, to the left of Earth',
    'below and to the left of Earth',
    'below Earth, at a right angle to the Sun–Earth line',
    'below and to the right of Earth',
    'to the right of Earth, opposite the Sun',
    'above and to the right of Earth',
    'above Earth, at a right angle to the Sun–Earth line',
    'above and to the left of Earth'
  ];
  const index = moonPhaseIndex(day);
  const quarter = index === 2 || index === 6;
  return `In the orbit diagram, sunlight travels from left to right. The Moon is ${positions[index]}. The half facing the Sun is lit.` +
    (quarter ? ' At this angle the boundary between light and dark crosses the centre of the disc we see from Earth.' : '');
}

// Reserve the two endpoints for the actual new and full Moon events.
function moonIllumination(day) {
  const angle = moonAngle(day);
  const percent = Math.round(50 * (1 - Math.cos(angle)));
  if (percent === 0 && angle !== 0) return '<1%';
  if (percent === 100 && angle !== Math.PI) return '>99%';
  return percent + '%';
}

function moonCycleExplanation(day) {
  const phase = moonPhaseIndex(day);
  const fractions = {2: 'one quarter', 4: 'halfway', 6: 'three quarters'};
  let progress;
  if (day >= lunarMonth) progress = 'One full cycle is complete. The next cycle starts now.';
  else if (phase === 0) progress = 'The cycle is starting at new Moon.';
  else if (fractions[phase]) progress = `The Moon is ${fractions[phase]} through its cycle.`;
  else progress = `About ${(100 * day / lunarMonth).toFixed(1)}% of the cycle has passed.`;
  return `${progress} From Earth we see ${moonIllumination(day)} of the Moon’s disc lit.`;
}
