function displayMean(values) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}


function peaCross(first, second) {
  return [...first].flatMap(a => [...second].map(b => [a, b].sort().join('')));
}

const roundSeed = genotype => genotype.includes('R');

function drawInheritance(ctx, first, second, sample) {
  scenePanel(ctx, '#eee8dc', '#9b8b6748');
  roundBox(ctx, 12, 16, 306, 388, 13, '#fff5dc', '#b7a681');
  fitImage(ctx, year12Assets.peas, 22, 94, 286, 213, 'contain');
  textAt(ctx, 'Round', 96, 294, '#55474b', 15, 'center');
  textAt(ctx, 'Wrinkled', 235, 294, '#55474b', 15, 'center');
  roundBox(ctx, 19, 19, 222, 39, 8, '#3d382ce3');
  textAt(ctx, 'Mendelian inheritance', 34, 39, '#fff7e7', 18);
  roundBox(ctx, 22, 340, 272, 46, 9, '#3e372ce7');
  textAt(ctx, 'Round and wrinkled pea seeds', 158, 363, '#fff5e3', 15, 'center');
  roundBox(ctx, 332, 16, 372, 388, 13, '#fffcf5', '#b4a492');
  textAt(ctx, 'Punnett square', 353, 48, '#423648', 21);
  const results = peaCross(first, second);
  const x = 442, y = 129, box = 79, gap = 7;
  textAt(ctx, 'Parent 2 gametes', 525, 77, '#685467', 14, 'center');
  for (let i = 0; i < 2; i++) {
    textAt(ctx, second[i], x + box / 2 + i * (box + gap), 108, '#4e3d56', 19, 'center', 800);
    textAt(ctx, first[i], 413, y + box / 2 + i * (box + gap), '#4e3d56', 19, 'center', 800);
  }
  textAt(ctx, 'Parent 1', 353, 108, '#685467', 14);
  for (let i = 0; i < results.length; i++) {
    const left = x + i % 2 * (box + gap);
    const top = y + Math.floor(i / 2) * (box + gap);
    const round = roundSeed(results[i]);
    roundBox(ctx, left, top, box, box, 8, round ? '#e6e8cb' : '#efdcd8', round ? '#a1a87a' : '#b29088');
    textAt(ctx, results[i], left + box / 2, top + 29, '#463549', 23, 'center', 760);
    textAt(ctx, round ? 'Round' : 'Wrinkled', left + box / 2, top + 55, '#5c4c54', 12, 'center');
  }
  const share = results.filter(roundSeed).length / results.length;
  textAt(ctx, `Expected: ${share * 100}% round · ${(1 - share) * 100}% wrinkled`, 354, 329, '#4c4257', 15);
  if (sample) textAt(ctx, `Sample: ${sample.round} round · ${sample.n - sample.round} wrinkled`, 354, 364, '#526449', 15);
}

function setupInheritance() {
  const ctx = sceneContext();
  const names = {RR: 'RR (two capitals)', Rr: 'Rr (one capital)', rr: 'rr (both lowercase)'};
  const options = Object.entries(names).map(([code, name]) =>
    `<option value="${code}"${code === 'Rr' ? ' selected' : ''}>${name} · ${roundSeed(code) ? 'round' : 'wrinkled'}</option>`
  ).join('');
  simulationControls(`
    <div class="control"><label for="pea-parent-a">Parent 1 genotype</label><select id="pea-parent-a">${options}</select></div>
    <div class="control"><label for="pea-parent-b">Parent 2 genotype</label><select id="pea-parent-b">${options}</select></div>
    <div class="control"><label for="pea-n">Sample size</label><select id="pea-n"><option value="20">20 seeds</option><option value="100">100 seeds</option></select></div>
    <div class="control-rows"><button class="button primary" type="button" id="pea-draw">Draw offspring</button></div>
    <p class="feedback" id="pea-result" role="status">The grid shows the four equally likely allele combinations.</p>`);
  const a = $('#pea-parent-a');
  const b = $('#pea-parent-b');
  const n = $('#pea-n');
  const message = $('#pea-result');
  let sample = null;

  function render() {
    const outcomes = peaCross(a.value, b.value);
    const share = outcomes.filter(roundSeed).length / 4;
    const genotypeShares = [...new Set(outcomes)].sort().map(genotype =>
      names[genotype] + ' ' + outcomes.filter(value => value === genotype).length * 25 + '%'
    ).join(', ');
    const genotypeNote = 'Expected genotypes: ' + genotypeShares + '.';
    message.textContent = sample
      ? sample.round + ' round and ' + (sample.n - sample.round) + ' wrinkled seeds in this sample. ' + genotypeNote
      : genotypeNote;
    writeMeasures([
      ['Expected round', `${share * 100}%`], ['Expected wrinkled', `${(1 - share) * 100}%`],
      ['Sampled seeds', sample ? String(sample.n) : '—'],
      ['Sample round', sample ? `${sample.round} of ${sample.n}` : '—']
    ], {first: a.value, second: b.value, outcomes, sample}, 'Punnett square cells, ' + outcomes.map(cell => names[cell]).join(', ') + '. ' + message.textContent);
    drawInheritance(ctx, a.value, b.value, sample);
  }
  function clearSample() {
    sample = null;
    render();
  }
  for (const select of [a, b, n]) select.addEventListener('change', clearSample);
  $('#pea-draw').addEventListener('click', () => {
    const outcomes = peaCross(a.value, b.value);
    sample = {n: +n.value, round: 0};
    for (let i = 0; i < sample.n; i++) {
      if (roundSeed(outcomes[Math.floor(Math.random() * 4)])) sample.round++;
    }
    message.textContent = `${sample.round} round and ${sample.n - sample.round} wrinkled seeds in this sample.`;
    render();
  });
  const remove = watchImages([year12Assets.peas], render);
  render();
  return remove;
}
