function dilutionPH(initialPH, steps) {
  const waterIonProduct = 1e-14;
  const hydronium = 10 ** -initialPH;
  const acidConcentration = (hydronium - waterIonProduct / hydronium) / 10 ** steps;
  // Use the positive root of the charge-balance equation with water self-ionisation.
  const dilutedHydronium = (acidConcentration + Math.sqrt(acidConcentration ** 2 + 4 * waterIonProduct)) / 2;
  return -Math.log10(dilutedHydronium);
}

registerStemLab({
  id: 'ph-dilution',
  name: 'pH and dilution',
  subject: SCIENCE,
  topic: 'Acids and pH',
  summary: 'Dilute a virtual acid with water and see how a tenfold change in concentration appears on the pH scale.',
  description: 'pH is the negative base-ten logarithm of hydronium concentration in this model. A tenfold dilution of a sufficiently acidic solution raises the pH by about one. Near pH 7, water itself contributes appreciably to the hydronium concentration.',
  model: 'The model dilutes a fully dissociated acid with pure water at 25 °C. It includes water self-ionisation and assumes ideal mixing. It leaves out dissolved carbon dioxide and other solutes.',
  question: 'Does a tenfold dilution always add one pH unit?',
  investigation: [
    'Start at pH 3 and set Tenfold dilutions to 0. Record pH and hydronium concentration. Predict the pH after one dilution, then check.',
    'Record the same two readings after five and six dilutions. Keep starting pH fixed.',
    'Subtract the earlier pH from the later one in each pair. Does each tenfold dilution have the same effect? Explain why ions from water matter near neutral pH.'
  ],
  resource: ['OpenStax · pH and pOH', 'https://openstax.org/books/chemistry-2e/pages/14-2-ph-and-poh'],
  controls: [
    rangeControl('start', 'Starting pH', 2, 6, 3, .25),
    rangeControl('steps', 'Tenfold dilutions', 0, 6, 1)
  ],
  actions: [['Dilute another 10×', state => { state.steps = Math.min(state.steps + 1, 6); }]],
  paint(ctx, {start, steps}) {
    const current = dilutionPH(start, steps);
    const reading = current >= 6.995 ? '≈ 7.00' : current.toFixed(2);
    plate(ctx, 'pH and dilution', 'Each step gives ten times the total volume of the previous sample.');

    roundBox(ctx, 22, 86, 202, 311, 11, '#10252d', '#58767b');
    labText(ctx, 'Solution pH', 45, 119, 17);
    roundBox(ctx, 47, 138, 151, 74, 8, '#deebcf', '#778c70', 2);
    textAt(ctx, reading, 124, 174, '#1e4736', 35, 'center');
    labText(ctx, 'Dilution factor', 45, 244, 16);
    labText(ctx, fmt(10 ** steps, 0) + '×', 45, 271, 28, gold);
    line(ctx, 46, 302, 199, 302, '#597a7d');
    labText(ctx, 'Hydronium', 45, 330, 16);
    labText(ctx, (10 ** -current).toExponential(2) + ' mol/L', 45, 357, 16, teal);

    roundBox(ctx, 240, 86, 458, 311, 11, '#f4f5eb');
    const box = {x: 288, y: 135, width: 372, height: 198};
    const graph = seniorPlot(ctx, box, 0, 6, 2, 8, 'Number of tenfold dilutions', 'pH',
      {formatX: value => fmt(value, 1), formatY: value => fmt(value, 1)});
    const neutral = graph.toY(7);
    ctx.save();
    ctx.setLineDash([5, 4]);
    line(ctx, box.x, neutral, box.x + box.width, neutral, '#778e83', 1.5);
    ctx.restore();
    textAt(ctx, 'Pure water', 656, neutral - 11, '#455f55', 14, 'right');
    const points = Array.from({length: 61}, (_, i) => [i / 10, dilutionPH(start, i / 10)]);
    tracePoints(ctx, points, graph.toX, graph.toY, '#18775e', 3);
    circle(ctx, graph.toX(steps), graph.toY(current), 6, '#a24430', '#fff', 1.6);
    return [
      ['Dilution factor', fmt(10 ** steps, 0) + '×'],
      ['Solution pH', reading],
      ['Hydronium concentration', (10 ** -current).toExponential(2) + ' mol/L']
    ];
  }
});
