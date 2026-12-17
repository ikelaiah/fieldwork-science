// Moving the camera left around its target makes the near face follow a rightward drag.
function draggedCameraYaw(startYaw, deltaX, degreesPerUnit) {
  return startYaw - deltaX * degreesPerUnit;
}

function horizontalOrbitDrag(control, degreesPerUnit, redraw) {
  let startX, startYaw;
  return (x, y, start) => {
    if (control.disabled) return false;
    if (start) {
      startX = x;
      startYaw = Number(control.value);
      return;
    }
    control.value = draggedCameraYaw(startYaw, x - startX, degreesPerUnit);
    redraw();
  };
}

// The overlay occupies only the instrument's working area. The rest of the scene
// stays available for page scrolling on touch screens. Coordinates use the canvas model.
function sceneGesture(bounds, hint, update) {
  const stage = $('.stage');
  const area = document.createElement('div');
  area.className = 'gesture-area';
  area.setAttribute('aria-hidden', 'true');
  area.title = hint;
  const [x, y, width, height] = bounds;
  Object.assign(area.style, {
    left: x / 720 * 100 + '%', top: y / 420 * 100 + '%',
    width: width / 720 * 100 + '%', height: height / 420 * 100 + '%'
  });
  stage.append(area);
  const move = (event, start) => {
    const rect = stage.getBoundingClientRect();
    return update((event.clientX - rect.left) * 720 / rect.width,
      (event.clientY - rect.top) * 420 / rect.height, start);
  };
  area.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    if (move(event, true) !== false) area.setPointerCapture(event.pointerId);
  });
  area.addEventListener('pointermove', event => {
    if (area.hasPointerCapture(event.pointerId)) move(event, false);
  });
  const guidance = document.createElement('p');
  guidance.className = 'scene-hint';
  guidance.textContent = hint;
  stage.after(guidance);
  return {setVisible(visible) { area.hidden = guidance.hidden = !visible; }};
}

function sceneContext() {
  const canvas = $('#scene');
  const context = canvas.getContext('2d');
  context.setTransform(2, 0, 0, 2, 0, 0);
  return context;
}

function writeMeasures(entries, inputs, sceneText = '') {
  const readouts = $('#readouts');
  const description = $('#scene-text');
  if (description.textContent !== sceneText) {
    description.textContent = sceneText;
    description.parentElement.hidden = !sceneText;
  }
  const oldCount = readouts.childElementCount;
  while (readouts.childElementCount > entries.length) readouts.lastElementChild.remove();
  entries.forEach(([label, value], index) => {
    if (!readouts.children[index]) {
      readouts.insertAdjacentHTML('beforeend', `<div class="measure" id="measure-${index}"><span></span> <strong></strong></div>`);
    }
    const [name, result] = readouts.children[index].children;
    if (name.textContent !== label) name.textContent = label;
    if (result.textContent !== value) result.textContent = value;
  });
  if (oldCount !== entries.length) {
    readouts.setAttribute('aria-describedby', [...entries.map((_,i)=>'measure-'+i), 'scene-text'].join(' '));
  }
  if (inputs) updateWorksheet(activeExperiment, inputs);
}

function unitInterval(value) { return Math.max(0,Math.min(1,value)); }
function smoothInterval(value) { const t=unitInterval(value); return t*t*(3-2*t); }

function simulationControls(body) {
  $('#controls').innerHTML = '<h2 id="controls-title">Controls</h2>' + body;
}
