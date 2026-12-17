const solarPanelArea = 1.6;
const solarPanelEfficiency = .2;
const degreesToRadians = Math.PI / 180;

function solarPower(irradiance, elevation, tilt) {
  const incidence = Math.abs(90 - elevation - tilt) * degreesToRadians;
  return irradiance * solarPanelArea * solarPanelEfficiency * Math.cos(incidence);
}

registerStemLab({
  id: 'solar-panel-angle',
  name: 'Solar panel angle',
  subject: SCIENCE,
  topic: 'Solar energy',
  keywords: 'electricity electrical power watts',
  summary: 'Tilt a solar panel for a low morning Sun or a high midday Sun. See how alignment affects power.',
  description: 'The same beam of sunlight spreads over more panel area when it hits at an angle. Output is highest when the panel face is perpendicular to the incoming light.',
  model: 'The example panel is 1.6 m² and converts 20% of intercepted light to electricity. The Sun stays in the same plane as the panel tilt. Direct light is modelled, with no shade, reflected light or temperature losses.',
  question: 'Should the same panel angle be used for a low Sun and a high Sun?',
  hint: 'The filled dot shows the current output. The outlined dot shows the maximum for this Sun elevation.',
  investigation: [
    'Set Sun elevation to 25°. Start with a horizontal panel and capture A.',
    'Keep the same elevation and beam intensity. Adjust the tilt for maximum power and capture B.',
    'Repeat at 70° Sun elevation with the same beam intensity. Compare the two best tilts and peak powers in watts. Where does the panel normal (the line at right angles to the panel) point?'
  ],
  resource: ['U.S. Department of Energy · Solar photovoltaic system design basics', 'https://www.energy.gov/cmei/systems/solar-photovoltaic-system-design-basics'],
  controls: [
    rangeControl('elevation', 'Sun elevation', 15, 90, 35, 1, '°'),
    rangeControl('tilt', 'Panel tilt from horizontal', 0, 90, 35, 1, '°'),
    rangeControl('irradiance', 'Beam intensity', 200, 1000, 800, 25, 'W/m²')
  ],
  paint(ctx, {elevation, tilt, irradiance}) {
    const power = solarPower(irradiance, elevation, tilt);
    const bestTilt = 90 - elevation;
    plate(ctx, 'Solar panel angle', 'Compare the incoming rays with the direction the panel faces.');

    roundBox(ctx, 22, 86, 326, 315, 12, '#112831', '#58767b');
    labText(ctx, 'Panel in profile', 42, 112, 16);
    const cx = 183;
    const cy = 252;
    const sun = elevation * degreesToRadians;
    const angle = tilt * degreesToRadians;
    const dx = Math.cos(sun);
    const dy = Math.sin(sun);
    for (const offset of [-44, 0, 44]) {
      const x = cx - offset * dy;
      const y = cy + offset * dx;
      arrow(ctx, x - 107 * dx, y - 107 * dy, x - 12 * dx, y - 12 * dy, '#f5cd7f', 2, 8);
    }
    line(ctx, cx, cy, cx, 341, '#93a9ac', 6);
    roundBox(ctx, 148, 335, 70, 14, 4, '#5c7278');
    line(ctx, 43, 349, 328, 349, '#8da4a2', 2);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-angle);
    roundBox(ctx, -74, -11, 148, 22, 4, '#408898', '#bfe6e5', 2);
    for (const x of [-45, -15, 15, 45]) line(ctx, x, -9, x, 9, '#bfe6e5', 1);
    ctx.restore();
    ctx.save();
    ctx.setLineDash([5, 4]);
    line(ctx, cx, cy, cx - 66 * Math.sin(angle), cy - 66 * Math.cos(angle), '#b4ffe5', 1.5);
    ctx.restore();
    labText(ctx, 'Dashed line shows where the panel faces', 185, 377, 13, pale, 'center');

    roundBox(ctx, 365, 86, 333, 315, 12, '#f4f5eb');
    const box = {x: 416, y: 139, width: 247, height: 191};
    const graph = seniorPlot(ctx, box, 0, 90, 0, 320, 'Panel tilt (°)', 'Power (W)', {formatX: value => fmt(value, 1)});
    const points = Array.from({length: 91}, (_, angle) => [angle, solarPower(irradiance, elevation, angle)]);
    tracePoints(ctx, points, graph.toX, graph.toY, '#18716e', 3);
    circle(ctx, graph.toX(bestTilt), graph.toY(solarPower(irradiance, elevation, bestTilt)), 5, '#f4f5eb', '#18716e', 2);
    circle(ctx, graph.toX(tilt), graph.toY(power), 5.5, '#a24430', '#fff', 1.3);
    return [
      ['Panel power', fmt(power, 1) + ' W'],
      ['Angle from panel normal', fmt(Math.abs(bestTilt - tilt)) + '°'],
      ['Tilt at maximum power', bestTilt + '°'],
      ['Power at best tilt', fmt(solarPower(irradiance, elevation, bestTilt), 1) + ' W']
    ];
  }
});
