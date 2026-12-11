const phaseNames = [
  'New Moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous',
  'Full Moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'
];
const lunarMonth = 29.5;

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
