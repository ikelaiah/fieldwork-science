const buoyancyBlockVolume = 100;

function buoyancyState(blockDensity, liquidDensity) {
  const submerged = Math.min(1, blockDensity / liquidDensity);
  const volumeToForce = buoyancyBlockVolume * 9.81 / 1000;
  return {
    submerged,
    weight: blockDensity * volumeToForce,
    upthrust: liquidDensity * submerged * volumeToForce,
    outcome: blockDensity < liquidDensity ? 'Floating' : blockDensity > liquidDensity ? 'Sinking' : 'Suspended'
  };
}

registerStemLab({
  id: 'float-or-sink',
  name: 'Float or sink',
  subject: SCIENCE,
  topic: 'Density and buoyancy',
  summary: 'Change the density of a block and the liquid around it. See which force wins and how much liquid moves aside.',
  description: 'A liquid pushes up on a block with a force equal to the weight of the liquid it displaces. A floating block displaces just enough liquid for that force to balance its weight.',
  model: 'The block has a volume of 100 cm³. Gravity is 9.81 m/s². A sinking block is shown fully underwater before it reaches the bottom. The model leaves out drag, surface tension and contact with the tank.',
  question: 'Can the same block sink in one liquid and float in another?',
  investigation: [
    'Set block density to 1.1 g/cm³ and liquid density to 1.0 g/cm³. Capture A.',
    'Keep the block density fixed. Increase the liquid density to 1.2 g/cm³ and capture B.',
    'Which liquid made the same block float? Use the two densities to explain your answer. Then match both densities at 1.0 g/cm³. Compare weight with upthrust, the upward force of the liquid.'
  ],
  resource: ['OpenStax · Archimedes’ principle', 'https://openstax.org/books/college-physics-2e/pages/11-7-archimedes-principle'],
  controls: [
    rangeControl('block', 'Block density', .4, 1.6, .8, .05, 'g/cm³'),
    rangeControl('liquid', 'Liquid density', .75, 1.25, 1, .05, 'g/cm³')
  ],
  paint(ctx, {block, liquid}) {
    const {submerged, weight, upthrust, outcome} = buoyancyState(block, liquid);
    plate(ctx, 'Float or sink', 'Start with the same block and change the liquid.');
    const waterline = 184;
    const side = 95;
    const blockTop = outcome === 'Floating' ? waterline - side * (1 - submerged) : 218;

    roundBox(ctx, 24, 86, 360, 304, 12, '#11262e', '#58767b');
    labText(ctx, 'Test tank', 44, 114, 16);
    ctx.fillStyle = '#1a3b49';
    ctx.fillRect(52, 137, 304, 232);
    const water = ctx.createLinearGradient(0, waterline, 0, 369);
    water.addColorStop(0, '#327d98');
    water.addColorStop(1, '#174f6d');
    ctx.fillStyle = water;
    ctx.fillRect(52, waterline, 304, 185);
    line(ctx, 52, waterline, 356, waterline, '#99def5', 2);
    roundBox(ctx, 153, blockTop, side, side, 3, '#e4a96e', '#f8d9a1', 2);
    for (let offset = 15; offset < side; offset += 15) {
      line(ctx, 156, blockTop + offset, 245, blockTop + offset, '#7e503e55', 1.5);
    }
    ctx.fillStyle = '#1d647e55';
    ctx.fillRect(153, Math.max(blockTop, waterline), side, side * submerged);
    line(ctx, 52, 137, 52, 369, '#7aa4ad', 2);
    line(ctx, 52, 369, 356, 369, '#7aa4ad', 2);
    line(ctx, 356, 369, 356, 137, '#7aa4ad', 2);
    labText(ctx, 'Liquid surface', 342, waterline - 13, 13, pale, 'right');

    roundBox(ctx, 402, 86, 294, 304, 12, '#edf4ef');
    textAt(ctx, outcome, 426, 119, '#1d443e', 24);
    textAt(ctx, 'Forces on the block', 426, 154, '#34525a', 16);
    for (const [y, label, value, colour] of [
      [190, 'Weight ↓', weight, '#a7513e'],
      [250, 'Upthrust ↑', upthrust, '#176d80']
    ]) {
      textAt(ctx, label, 426, y - 11, '#273f47', 15);
      textAt(ctx, fmt(value) + ' N', 672, y - 11, '#273f47', 15, 'right');
      roundBox(ctx, 426, y, 246, 13, 6, '#d1dfdb');
      roundBox(ctx, 426, y, 246 * value / 1.6, 13, 6, colour);
    }
    line(ctx, 426, 292, 672, 292, '#c4d7ce');
    textAt(ctx, 'Liquid displaced', 426, 321, '#34525a', 15);
    textAt(ctx, fmt(submerged * buoyancyBlockVolume, 1) + ' cm³', 426, 351, '#1d443e', 25);
    return [
      ['Outcome', outcome],
      ['Weight', fmt(weight) + ' N'],
      ['Upthrust', fmt(upthrust) + ' N'],
      ['Liquid displaced', fmt(submerged * buoyancyBlockVolume, 1) + ' cm³']
    ];
  }
});
