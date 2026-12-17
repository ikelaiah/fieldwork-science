const cellInitialConcentration = 300;

function osmosisDirection(outside) {
  if (outside < cellInitialConcentration) return 'Into the cell';
  if (outside > cellInitialConcentration) return 'Out of the cell';
  return 'No net flow';
}

function cellVolumeRatio(outside, progress) {
  const equilibrium = cellInitialConcentration / outside;
  const approach = (1 - Math.exp(-5 * progress)) / (1 - Math.exp(-5));
  return 1 + (equilibrium - 1) * approach;
}

// A thin section through a spherical cell. Dot density represents
// concentration, so the section samples fewer solutes as the cell expands.
function osmosisSection(outside, progress) {
  const ratio = cellVolumeRatio(outside, progress);
  const radius = 91 * Math.cbrt(ratio), edge = 150;
  const density = 24 / (91 ** 2 * cellInitialConcentration);
  return {radius, edge,
    insideCount: Math.round(density * radius ** 2 * cellInitialConcentration / ratio),
    outsideCount: Math.round(density * (edge ** 2 - radius ** 2) * outside)};
}

function drawOsmosis(ctx, outside, progress) {
  const {radius, edge, insideCount, outsideCount} = osmosisSection(outside, progress);
  scenePanel(ctx, '#e7e5ef', '#887fa942');
  roundBox(ctx, 17, 17, 431, 386, 14, '#332a43', '#897b9a');
  roundBox(ctx, 464, 17, 239, 386, 14, '#f7f0ea', '#ad9c9d');
  textAt(ctx, 'Membrane model', 39, 43, '#fff3ef', 22);
  textAt(ctx, 'Reference micrograph', 484, 43, '#443447', 18);
  drawMicrograph(ctx, 'animal', 583, 204, 97, 1, false);
  textAt(ctx, 'Human cheek cell', 583, 341, '#4b3a4c', 16, 'center');
  const cx = 234;
  const cy = 211;
  circle(ctx, cx, cy, edge, '#29233b');
  circle(ctx, cx, cy, radius, '#547686', '#b3e3da', 4);
  circle(ctx, cx, cy, radius - 6, null, '#96bfb8', 1.4);
  for (const [count, low, high] of [[insideCount, 0, radius-8], [outsideCount, radius+7, edge-4]]) {
    for (let i = 0; i < count; i++) {
      const angle = i * 2.399963;
      const distance = Math.sqrt(low ** 2 + (high ** 2 - low ** 2) * (i + .5) / count);
      circle(ctx, cx + Math.cos(angle) * distance, cy + Math.sin(angle) * distance, 3.6, '#f2c5a4');
    }
  }
  textAt(ctx, 'Solute dots in section', 422, 43, '#f2c5a4', 14, 'right');
  const sign = Math.sign(cellInitialConcentration - outside);
  const arrows = sign === 0 || progress === 1 ? [1, -1] : [sign, sign];
  [25, 148].forEach((angle, index) => {
    const rad = angle * Math.PI / 180;
    const ux = Math.cos(rad);
    const uy = Math.sin(rad);
    const distance = radius + arrows[index] * 37;
    const target = radius - arrows[index] * 22;
    arrow(ctx, cx + ux * distance, cy + uy * distance, cx + ux * target, cy + uy * target, '#bdece4', 3.1);
  });
  const label = progress === 1 ? 'At model equilibrium' : `Initial net flow: ${osmosisDirection(outside).toLowerCase()}`;
  textAt(ctx, label, cx, 381, '#f4eae9', 15, 'center');
}

function setupOsmosis() {
  const ctx = sceneContext();
  simulationControls(`
    <div class="control"><label for="osmosis-outside">Outside solute concentration <output id="osmosis-value">300 mOsm/L</output></label>
      <input id="osmosis-outside" type="range" min="200" max="500" step="10" value="300"></div>
    <div class="control-rows"><button class="button primary" type="button" id="osmosis-run">Apply solution</button>
      <button class="button" type="button" id="osmosis-reset">Reset</button></div>
    <p class="feedback" id="osmosis-note" role="status">The cell starts at 300 mOsm/L. Predict the net flow before applying the solution.</p>`);
  const concentration = $('#osmosis-outside');
  const run = $('#osmosis-run');
  const note = $('#osmosis-note');
  let progress = 0;
  let started;
  let frame = 0;

  function render() {
    const outside = +concentration.value;
    $('#osmosis-value').textContent = `${outside} mOsm/L`;
    concentration.setAttribute('aria-valuetext', `${outside} milliosmoles per litre`);
    writeMeasures([
      ['Outside solution', `${outside} mOsm/L`], ['Initial net flow', osmosisDirection(outside)],
      ['Model cell volume', `${(cellVolumeRatio(outside, progress) * 100).toFixed(0)}% of start`]
    ], {outside, progress});
    drawOsmosis(ctx, outside, progress);
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    run.disabled = false;
  }
  function complete() {
    stop();
    progress = 1;
    note.textContent = 'The model reached equilibrium. Water still moves in both directions, with no net flow.';
    render();
  }
  function animate(timestamp) {
    if (started === undefined) started = timestamp;
    progress = Math.min(1, (timestamp - started) / 1800);
    if (progress === 1) complete();
    else {
      render();
      frame = requestAnimationFrame(animate);
    }
  }
  function restore() {
    stop();
    progress = 0;
    note.textContent = 'The cell starts at 300 mOsm/L. Predict the net flow before applying the solution.';
    render();
  }
  concentration.addEventListener('input', restore);
  run.addEventListener('click', () => {
    if (reducedMotion.matches) { complete(); return; }
    started = undefined;
    progress = 0;
    run.disabled = true;
    note.textContent = 'The model is settling towards equilibrium.';
    frame = requestAnimationFrame(animate);
  });
  $('#osmosis-reset').addEventListener('click', () => {
    concentration.value = 300;
    restore();
  });
  const removeArt = watchImages([cellImages.animal], render);
  render();
  return () => { stop(); removeArt(); };
}
