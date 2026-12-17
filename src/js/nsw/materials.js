const materials = {
  copper: {name: 'Copper', structure: 'Metallic solid', test: ['Conducts', 'Stays solid', 'Low conductivity']},
  plastic: {name: 'Polyethylene', structure: 'Polymer', test: ['Insulates', 'Stays solid', 'Low conductivity']},
  salt: {name: 'Table salt', structure: 'Ionic solid', test: ['Insulates', 'Dissolves', 'Conducts']}
};
const materialTests = [
  {id: 'dry', label: 'Dry electrical test'},
  {id: 'mix', label: 'Mix with clean water'},
  {id: 'solution', label: 'Test the liquid'}
];

function materialExplanation(material, test) {
  if (test === 'dry') {
    if (material === 'copper') return 'Electrons can move through the copper and carry electric charge.';
    if (material === 'salt') return 'The ions are locked in the solid salt lattice, so they cannot carry charge through the solid.';
    return 'Electrons in the polymer are held in bonds, so the dry plastic is an insulator.';
  }
  if (test === 'mix') {
    if (material === 'salt') return 'Water separates the salt into dissolved sodium and chloride ions.';
    return 'The sample stays solid in clean water under these conditions.';
  }
  if (material === 'salt') return 'Dissolved sodium and chloride ions move through the liquid and carry charge.';
  return 'The virtual probes test the liquid, away from the solid sample. It stays close to the clean-water baseline.';
}

function drawCopper(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  for (let row = -1; row <= 1; row++) {
    oval(ctx, row * 4, row * 8, 48, 23, -.22, null, '#3e2528', 10);
    oval(ctx, row * 4, row * 8 - 1, 48, 23, -.22, null, '#bb6b42', 7);
    oval(ctx, row * 4, row * 8 - 2, 48, 23, -.22, null, '#ebad7d', 1.65);
  }
  wirePath(ctx, [[34, 27], [57, 24], [70, 15]], '#dd986b', 5);
  ctx.restore();
}

function drawGranules(ctx, x, y, salt, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const face = salt ? '#fcf3e1' : '#7da8ba';
  const shade = salt ? '#a49caa' : '#456879';
  for (let i = 0; i < 19; i++) {
    const dx = (i * 23 % 91) - 45;
    const dy = (i * 31 % 37) - 18;
    const size = 6 + i % 7;
    ctx.save();
    ctx.translate(dx, dy);
    ctx.rotate((i - 9) * .29);
    roundBox(ctx, -size / 2, -size / 2, size, size * .9, salt ? 1 : 3, face, shade, 1);
    ctx.restore();
  }
  ctx.restore();
}

function drawMaterials(ctx, material, test) {
  const sample = materials[material];
  const dry = test === 'dry';
  const conducts = (dry && material === 'copper') || (test === 'solution' && material === 'salt');
  scenePanel(ctx, '#e3e7ee', '#8192ad35');
  fitImage(ctx, expansionAssets.bench, 0, 0, 720, 420);
  roundBox(ctx, 16, 16, 393, 388, 13, '#f7f4f0ed', '#bcaeae');
  roundBox(ctx, 423, 16, 281, 388, 13, '#342b40f2', '#aa97b9');
  textAt(ctx, materialTests.find(item => item.id === test).label, 33, 43, '#423444', 19);
  textAt(ctx, 'Particle view', 449, 43, '#f4e8f0', 20);

  if (dry) {
    oval(ctx, 211, 240, 112, 68, 0, '#cbc9d2', '#6b6276', 2);
    oval(ctx, 211, 237, 102, 61, 0, '#eeeaf1', '#c4b8c8', 1);
    if (material === 'copper') drawCopper(ctx, 210, 233, 1.35);
    else drawGranules(ctx, 210, 239, material === 'salt', 1.5);
  } else {
    beaker(ctx, 212, 317, 164, 165, {waterLevel: .64});
    if (material === 'copper') drawCopper(ctx, 212, 291, .91);
    if (material === 'plastic') drawGranules(ctx, 211, 223, false, .95);
  }

  if (test !== 'mix') {
    roundBox(ctx, 155, 76, 116, 48, 9, '#393340', '#746879');
    const signal = conducts ? '#b8dea3' : '#d4c6d2';
    circle(ctx, 177, 100, 6, signal);
    textAt(ctx, conducts ? 'Conducts' : dry ? 'Insulates' : 'Low reading', 190, 100, signal, 14);
    const leftEnd = dry ? [163, 228] : [174, 255];
    const rightEnd = dry ? [250, 224] : [246, 255];
    wirePath(ctx, [[158, 110], [89, 110], [89, 162], leftEnd], '#ae614b', 4);
    wirePath(ctx, [[266, 110], [327, 110], [327, 166], rightEnd], '#79649d', 4);
    circle(ctx, ...leftEnd, 4.5, '#c59584', '#563b49');
    circle(ctx, ...rightEnd, 4.5, '#b2a2c4', '#514363');
  }
  textAt(ctx, sample.name, 34, 372, '#443448', 23);
  const particleColor = material === 'salt' ? ['#ebad9a', '#bda8db'] : ['#d1becc', '#ba987b'];
  if (material === 'salt') {
    for (let i = 0; i < 20; i++) {
      const x = dry ? 466 + i % 5 * 38 : 466 + i % 5 * 38 + 6 * Math.sin(i * 8);
      const y = dry ? 124 + Math.floor(i / 5) * 41 : 124 + Math.floor(i / 5) * 44 + 9 * Math.cos(i * 5);
      const positive = dry ? i % 2 === 0 : (i * 7 % 20) < 10;
      circle(ctx, x, y, 12, particleColor[positive ? 0 : 1], '#f6e2e8', .8);
      textAt(ctx, positive ? '+' : '−', x, y, '#42324c', 14, 'center', 800);
    }
    textAt(ctx, dry ? 'Ions fixed in a lattice' : 'Ions can move in water', 449, 340, '#f0dde9', 15);
    textAt(ctx, '+ sodium ion   − chloride ion', 449, 366, '#e5cce3', 13);
  } else if (material === 'copper') {
    for (let i = 0; i < 20; i++) {
      const x = 467 + i % 5 * 39;
      const y = 121 + Math.floor(i / 5) * 45;
      circle(ctx, x, y, 13, '#d69f80', '#f0c6a7');
      if (i % 3 === 1) circle(ctx, x - 14, y + 17, 3, '#eee1f0');
    }
    textAt(ctx, 'Metal ions and mobile electrons', 449, 346, '#f0dde9', 14);
  } else {
    for (let row = 0; row < 3; row++) {
      const points = Array.from({length: 10}, (_, i) => [453 + i * 22, 136 + row * 56 + (i % 2 ? -13 : 13)]);
      wirePath(ctx, points, row % 2 ? '#9ab5c9' : '#c2a7d9', 3, false);
      for (const point of points) circle(ctx, ...point, 6, '#dac6e8');
    }
    textAt(ctx, 'Neutral polymer chains', 449, 346, '#f0dde9', 15);
  }
}

function setupMaterials() {
  const ctx = sceneContext();
  simulationControls(`
    <div class="control"><label for="material-sample">Sample</label>
      <select id="material-sample"><option value="copper">Copper</option><option value="plastic">Polyethylene plastic</option><option value="salt">Table salt</option></select></div>
    <div class="control"><label for="material-test">Test</label>
      <select id="material-test">${materialTests.map(test => `<option value="${test.id}">${test.label}</option>`).join('')}</select></div>
    <p class="feedback" id="material-result" role="status"></p>
    <p class="hint">Each test starts with a fresh sample.</p>`);
  const specimen = $('#material-sample');
  const experiment = $('#material-test');

  function render() {
    const sample = materials[specimen.value];
    const result = sample.test[materialTests.findIndex(test => test.id === experiment.value)];
    writeMeasures([['Sample', sample.name], ['Result', result], ['Starting structure', sample.structure]]);
    $('#material-result').textContent = materialExplanation(specimen.value, experiment.value);
    drawMaterials(ctx, specimen.value, experiment.value);
    galleryView?.paint(ctx, {material: specimen.value, test: experiment.value, result});
  }
  specimen.addEventListener('change', render);
  experiment.addEventListener('change', render);
  mountGalleryView('materials-test-bench', render);
  const removeArt = watchExpansionArt(['bench'], render);
  render();
  return removeArt;
}
