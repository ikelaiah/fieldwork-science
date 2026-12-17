const cellStructures = {
  plant: [
    {name: 'Cell wall', point: [.371, .385], offset: [-38, -26]},
    {name: 'Chloroplasts', point: [.513, .477], offset: [43, 32]}
  ],
  animal: [
    {name: 'Cell boundary', point: [.597, .528], offset: [41, 28]},
    {name: 'Cytoplasm', point: [.546, .428], offset: [45, -20]},
    {name: 'Nucleus', point: [.477, .381], offset: [-47, -18]}
  ]
};



function cellMarker(ctx, index, x, y, endX, endY) {
  line(ctx, x, y, endX, endY, '#fffaf0', 3.6);
  line(ctx, x, y, endX, endY, '#372748', 1.4);
  circle(ctx, endX, endY, 3.3, '#372748', '#fffaf0', 1.4);
  circle(ctx, x, y, 12, '#fffaf0', '#462e55', 1.3);
  textAt(ctx, String(index), x, y, '#342341', 15, 'center', 800);
}

function drawMicrograph(ctx, specimen, cx, cy, radius, zoom, labels, panX = 0, panY = 0, focus = 0) {
  const image = cellImages[specimen];
  const span = radius * 2 * zoom;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = specimen === 'plant' ? '#b0bf7c' : '#e5d2a7';
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
  const offsetX = panX * radius * (zoom - 1);
  const offsetY = panY * radius * (zoom - 1);
  if (hasImage(image)) {
    ctx.save();if(focus)ctx.filter='blur('+Math.abs(focus)*1.6+'px)';
    ctx.drawImage(image,cx+offsetX-span/2,cy+offsetY-span/2,span,span);ctx.restore();
  }

  const vignette = ctx.createRadialGradient(cx, cy, radius * .60, cx, cy, radius);
  vignette.addColorStop(0, '#11152000');
  vignette.addColorStop(1, '#11152062');
  circle(ctx, cx, cy, radius, vignette);
  if (labels && hasImage(image)) {
    cellStructures[specimen].forEach(({point, offset}, index) => {
      const targetX = cx + offsetX + (point[0] - .5) * span;
      const targetY = cy + offsetY + (point[1] - .5) * span;
      if (Math.hypot(targetX - cx, targetY - cy) >= radius - 5) return;
      const markerX = targetX + offset[0] - cx;
      const markerY = targetY + offset[1] - cy;
      const fit = Math.min(1, (radius - 15) / Math.hypot(markerX, markerY));
      cellMarker(ctx, index + 1, cx + markerX * fit, cy + markerY * fit, targetX, targetY);
    });
  }
  ctx.restore();
}

function drawCellsScene(ctx, specimen, magnification, labels, panX, panY,focus=0) {
  const field = ctx.createRadialGradient(360, 211, 95, 360, 211, 365);
  field.addColorStop(0, '#333747');
  field.addColorStop(1, '#1e202c');
  ctx.fillStyle = field;
  ctx.fillRect(0, 0, 720, 420);
  dotGrid(ctx, 720, 420, 23, '#bdcbbb25');
  const cx = 360;
  const cy = 211;
  const radius = 170;
  const rim = ctx.createLinearGradient(cx - 185, cy - 185, cx + 185, cy + 185);
  rim.addColorStop(0, '#8a8e98');
  rim.addColorStop(.22, '#535968');
  rim.addColorStop(.57, '#222936');
  rim.addColorStop(1, '#747d89');
  circle(ctx, cx, cy, radius + 15, rim, '#111420', 2);
  circle(ctx, cx, cy, radius + 8, '#111620');
  circle(ctx, cx, cy, radius + 3, '#535963');
  drawMicrograph(ctx, specimen, cx, cy, radius, magnification, labels, panX, panY,focus);
  textAt(ctx, 'Light micrograph', 23, 30, '#f7f2e9', 19);
  textAt(ctx, specimen === 'plant' ? 'Elodea leaf' : 'Human cheek', 24, 383, '#e3e9df', 18);
  textAt(ctx, `${magnification.toFixed(1)}× zoom`, 695, 383, '#e3e9df', 18, 'right');
}

function setupCells(initialZoom = 1) {
  const ctx = sceneContext();
  $('#controls').innerHTML = `
    <h2 id="controls-title">Controls</h2>
    <fieldset class="control">
      <legend>Specimen</legend><div class="control-rows">
      <button class="button" type="button" id="plant-cell" aria-pressed="true">Plant cells</button>
      <button class="button" type="button" id="animal-cell" aria-pressed="false">Animal cells</button></div>
    </fieldset>
    <div class="control"><label for="cell-zoom">Digital zoom <output id="zoom-value" for="cell-zoom">1.0×</output></label><input type="range" min="1" max="2.5" step="0.1" value="1" id="cell-zoom"></div>
    <p class="hint">Zoom enlarges a photograph. The two specimens have different scales. The dark pointer belongs to the microscope.</p>
    <div class="control"><label for="cell-focus">Fine focus <output id="focus-out"></output></label><input type="range" id="cell-focus" min="-4" max="4" step=".25" value="0"></div>
    <div class="control"><label class="check-label" for="cell-labels"><input type="checkbox" id="cell-labels" checked> Show structure labels</label></div>
    <div class="control-pairs" id="slide-position" hidden>
      <div class="control"><label for="slide-x">Slide left / right</label><input id="slide-x" type="range" min="-100" max="100" value="0"></div>
      <div class="control"><label for="slide-y">Slide up / down</label><input id="slide-y" type="range" min="-100" max="100" value="0"></div>
    </div>
    <div id="cell-key"><p class="sr-only">Structure key</p><ol class="structure-key" id="structures"></ol></div>
    <div class="control-rows"><button class="button" type="button" id="cell-reset">Reset view</button></div>`;
  const plantButton = $('#plant-cell');
  const animalButton = $('#animal-cell');
  const zoom = $('#cell-zoom');
  zoom.value = initialZoom;
  const labels = $('#cell-labels');
  let specimen = 'plant';
  const slideX = $('#slide-x');
  const slideY = $('#slide-y');
  let origin;
  sceneGesture([188, 39, 344, 344], 'Zoom in, then drag the slide inside the eyepiece to inspect another part of the specimen.', (x, y, start) => {
    if (+zoom.value === 1 || (start && Math.hypot(x - 360, y - 211) > 170)) return false;
    if (start) origin = {x, y, horizontal: +slideX.value, vertical: +slideY.value};
    const travel = 170 * (+zoom.value - 1);
    slideX.value = origin.horizontal + 100 * (x - origin.x) / travel;
    slideY.value = origin.vertical + 100 * (y - origin.y) / travel;
    render();
  });
  for (const control of [slideX, slideY,$('#cell-focus')]) control.addEventListener('input', render);

  function render() {
    const plant = specimen === 'plant';
    const magnification = Number(zoom.value);
    const displayZoom = `${magnification.toFixed(1)}×`;
    plantButton.setAttribute('aria-pressed', String(plant));
    animalButton.setAttribute('aria-pressed', String(!plant));
    $('#zoom-value').textContent = displayZoom;
    zoom.setAttribute('aria-valuetext', `${magnification.toFixed(1)} times zoom`);
    $('#cell-key').hidden = !labels.checked;
    const structures = cellStructures[specimen];
    $('#structures').replaceChildren(...structures.map(({name}) => {
      const item = document.createElement('li');
      item.textContent = name;
      return item;
    }));
    const focus = +$('#cell-focus').value;
    const clarity = Math.abs(focus) < .5 ? 'Sharp' : 'Defocused';
    const features = plant
      ? 'The leaf photograph shows rows of box-shaped cells with distinct walls and small green bodies inside.'
      : 'The cheek photograph shows irregular, flattened cells with thin edges and a darker spot inside the cells.';
    writeMeasures([['Specimen', plant ? 'Elodea leaf' : 'Cheek cells'], ['Digital zoom', displayZoom]], undefined,
      clarity + '. ' + features + (labels.checked ? ' Labelled structures include ' + structures.map(s=>s.name).join(', ') + '.' : ''));
    $('#slide-position').hidden = magnification === 1;
    $('#focus-out').textContent = clarity;
    $('#cell-focus').setAttribute('aria-valuetext', focus + ', ' + clarity);
    drawCellsScene(ctx,specimen,magnification,labels.checked,+slideX.value/100,+slideY.value/100,focus);
  }

  plantButton.addEventListener('click', () => { specimen = 'plant'; render(); });
  animalButton.addEventListener('click', () => { specimen = 'animal'; render(); });
  zoom.addEventListener('input', render);
  labels.addEventListener('change', render);
  $('#cell-reset').addEventListener('click', () => {
    specimen = 'plant';
    zoom.value = '1';$('#cell-focus').value=0;
    slideX.value = slideY.value = '0';
    labels.checked = true;
    render();
  });
  const redraw = () => render();
  for (const image of Object.values(cellImages)) image.addEventListener('load', redraw);
  render();
  return () => {
    for (const image of Object.values(cellImages)) image.removeEventListener('load', redraw);
  };
}
