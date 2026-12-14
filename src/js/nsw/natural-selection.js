const mothHabitat = {
  pale: {text: 'Pale bark', light: .92, dark: .64},
  dark: {text: 'Dark bark', light: .64, dark: .92},
  mixed: {text: 'Equal survival', light: .78, dark: .78}
};
const initialDarkAllele = .30;

function darkMothShare(darkAllele) {
  return 1 - (1 - darkAllele) ** 2;
}

function nextMothGeneration(darkAllele, habitat) {
  const {light, dark} = mothHabitat[habitat];
  const other = 1 - darkAllele;
  const totalSurvival = (darkAllele ** 2 + 2 * darkAllele * other) * dark + other ** 2 * light;
  return (darkAllele ** 2 + darkAllele * other) * dark / totalSurvival;
}

function drawSelection(ctx, habitat, history) {
  scenePanel(ctx, '#e9e7d9', '#8e916541');
  fitImage(ctx, seniorAssets.bark, 0, 0, 320, 420);
  ctx.fillStyle = habitat === 'dark' ? '#292033a1' : habitat === 'mixed' ? '#392a434d' : '#fff1cd39';
  ctx.fillRect(0, 0, 320, 420);
  roundBox(ctx, 20, 21, 182, 39, 7, '#362d38e7');
  textAt(ctx, mothHabitat[habitat].text, 32, 41, '#fff5eb', 18);
  roundBox(ctx, 20, 126, 280, 192, 9, '#413940cc');
  fitImage(ctx, seniorAssets.moths, 25, 131, 270, 182, 'contain');
  textAt(ctx, 'Peppered moth forms', 160, 345, '#fff7eb', 17, 'center');

  roundBox(ctx, 336, 16, 369, 388, 12, '#fffcf6', '#b9afa3');
  const generations = Math.max(4, Math.ceil((history.length - 1) / 4) * 4);
  const {toX, toY} = seniorPlot(ctx, {x: 389, y: 88, width: 287, height: 218},
    0, generations, 0, 100, 'Generation', 'Population share (%)');
  const points = history.map((allele, index) => [index, darkMothShare(allele) * 100]);
  const pale = points.map(([index, share]) => [index, 100 - share]);
  tracePoints(ctx, pale, toX, toY, '#a57236', 2.5);
  tracePoints(ctx, points, toX, toY, '#62447c', 2.5);
  for (const point of pale.slice(-1)) circle(ctx, toX(point[0]), toY(point[1]), 4.7, '#a57236');
  for (const point of points.slice(-1)) circle(ctx, toX(point[0]), toY(point[1]), 4.7, '#62447c');
  line(ctx, 387, 377, 410, 377, '#a57236', 3);
  textAt(ctx, 'Pale form', 420, 377, '#5b4d45', 14);
  line(ctx, 516, 377, 539, 377, '#62447c', 3);
  textAt(ctx, 'Dark form', 549, 377, '#51435e', 14);
}

function setupSelection() {
  const ctx = sceneContext();
  simulationControls(`
    <div class="control"><label for="moth-habitat">Habitat</label>
      <select id="moth-habitat"><option value="pale">Pale bark</option><option value="dark">Dark bark</option>
        <option value="mixed">Equal survival</option></select></div>
    <div class="control-rows"><button class="button primary" type="button" id="moth-next">Advance one generation</button>
      <button class="button" type="button" id="moth-reset">Reset</button></div>
    <p class="feedback" id="moth-note" role="status"></p>
    <p class="hint">Try a few generations, then change habitat. The next generation uses the new conditions.</p>`);
  const habitat = $('#moth-habitat');
  const next = $('#moth-next');
  let history = [initialDarkAllele];
  function render() {
    const generation = history.length - 1;
    const share = darkMothShare(history.at(-1));
    const rates = mothHabitat[habitat.value];
    next.disabled = generation >= 24;
    const paleSurvival = Math.round(rates.light * 100);
    const darkSurvival = Math.round(rates.dark * 100);
    $('#moth-note').textContent = `Model survival each generation: pale ${paleSurvival}%, dark ${darkSurvival}%.`;
    writeMeasures([['Generation', String(generation)], ['Pale moths', `${((1 - share) * 100).toFixed(1)}%`],
      ['Dark moths', `${(share * 100).toFixed(1)}%`]], {generation, history, rates});
    drawSelection(ctx, habitat.value, history);
  }
  habitat.addEventListener('change', render);
  next.addEventListener('click', () => {
    history.push(nextMothGeneration(history.at(-1), habitat.value));
    render();
  });
  $('#moth-reset').addEventListener('click', () => {
    history = [initialDarkAllele];
    habitat.value = 'pale';
    render();
  });
  const removeArt = watchImages([seniorAssets.moths, seniorAssets.bark], render);
  render();
  return removeArt;
}
