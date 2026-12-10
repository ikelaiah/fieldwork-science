function flowFitPoints(outlier) {
  return [[1, 4], [2, 7.5], [3, 8.8], [4, 13.1], [5, 14.4], [6, 18.8], [7, 20.2], [8, outlier ? 10.5 : 24.8]];
}

registerStemLab({
  id: 'fit-a-line',
  name: 'Fit a line to data',
  subject: MATHEMATICS,
  topic: 'Scatterplots and regression',
  summary: 'Fit a line to water-flow measurements and see how a single unusual reading changes its predictions.',
  description: 'A residual is the measured value minus the predicted value. The least-squares line minimises the sum of squared residuals. Root mean squared error expresses the typical size of the residuals in litres.',
  model: 'The measurements are synthetic. One scenario swaps the last measurement for an unusually low reading. The automatic fit rounds both coefficients to two decimal places for the sliders.',
  question: 'How much can a single unusual measurement change the estimated flow rate?',
  investigation: [
    'Use the regular readings. Adjust the slope and intercept by eye, then use Fit least-squares line and capture A.',
    'Switch to Last reading unusually low. Watch the residuals, then fit the line again and capture B.',
    'Compare root mean squared error and predicted volume at 6 s for both fits. Which volume would you report, and what would you check about the unusual reading first?'
  ],
  resource: ['OpenStax · The regression equation', 'https://openstax.org/books/introductory-statistics-2e/pages/12-3-the-regression-equation'],
  controls: [
    choiceControl('outlier', 'Measurements', ['Regular readings', 'Last reading unusually low']),
    rangeControl('slope', 'Slope', 0, 4, 2.4, .01, 'L/s'),
    rangeControl('intercept', 'Intercept', -2, 8, 1, .01, 'L')
  ],
  actions: [['Fit least-squares line', state => {
    const fit = linearFit(flowFitPoints(state.outlier));
    state.slope = Number(fit.slope.toFixed(2));
    state.intercept = Number(fit.predict(0).toFixed(2));
  }]],
  paint(ctx, {outlier, slope, intercept}) {
    const points = flowFitPoints(outlier);
    const predict = time => slope * time + intercept;
    const error = Math.sqrt(points.reduce((total, [time, measured]) => total + (measured - predict(time)) ** 2, 0) / points.length);
    plate(ctx, 'Fit a line to data', 'Each vertical segment shows the gap between a measurement and the line.');

    const graph = axes(ctx, 0, 8, -8, 40, 'Elapsed time (s)', 'Water collected (L)');
    ctx.save();
    ctx.setLineDash([4, 4]);
    for (const [time, measured] of points) {
      line(ctx, graph.x(time), graph.y(measured), graph.x(time), graph.y(predict(time)), gold, 1.6);
    }
    ctx.restore();
    graphCurve(ctx, graph, predict, teal);
    for (const [time, measured] of points) circle(ctx, graph.x(time), graph.y(measured), 5.2, '#f6efe1', '#19303b', 1.3);
    const equation = fmt(slope) + 't ' + (intercept < 0 ? '− ' : '+ ') + fmt(Math.abs(intercept));
    return [
      ['Model volume (L)', equation],
      ['Estimated flow rate', fmt(slope) + ' L/s'],
      ['Root mean squared error', fmt(error) + ' L'],
      ['Predicted volume at 6 s', fmt(predict(6)) + ' L']
    ];
  }
});
