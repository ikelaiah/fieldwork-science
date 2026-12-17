function swingPeriod(length) {
  return 2 * Math.PI * Math.sqrt(length / 9.81);
}

const pendulumAmplitude = .1745;

function pendulumAngle(length, elapsed) {
  return pendulumAmplitude * Math.cos(elapsed / swingPeriod(length) * Math.PI * 2);
}

// Draw in screen space so the path remains legible against the bench at every camera angle.
function drawPendulumPath(ctx, pointAtAngle) {
  const steps = 20;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.beginPath();
  const start = pointAtAngle(-pendulumAmplitude);
  ctx.moveTo(...start);
  for (let i = 1; i <= steps; i++) {
    ctx.lineTo(...pointAtAngle(pendulumAmplitude * (2 * i / steps - 1)));
  }
  ctx.strokeStyle = '#143640';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = '#73edff';
  ctx.lineWidth = 2;
  ctx.stroke();
  for (const [x,y] of [start,pointAtAngle(pendulumAmplitude)]) {
    circle(ctx,x,y,2.7,'#73edff','#143640',1.3);
  }
  ctx.restore();
}

function drawSideOnPendulumPath(ctx, x, y, reach) {
  drawPendulumPath(ctx, angle => [x + reach*Math.sin(angle), y + reach*Math.cos(angle)]);
}

function drawPendulum(ctx, length, elapsed, trials) {
  scenePanel(ctx, '#eee8e0', '#af867e34');
  ctx.save();
  ctx.beginPath(); ctx.rect(0,0,315,420); ctx.clip();
  if (hasImage(labPhotos.rig)) ctx.drawImage(labPhotos.rig,-59,43,360,355);
  ctx.restore();
  roundBox(ctx, 327, 13, 380, 384, 13, '#fffcf6', '#b2a3aa');
  roundBox(ctx, 9, 11, 294, 39, 7, '#293b42');
  textAt(ctx, 'Pendulum rig', 22, 31, '#f6fbf7', 17);
  textAt(ctx, elapsed.toFixed(2)+' s', 287, 31, '#fddeaa', 17, 'right');
  const pivotX = 163;
  const pivotY = 91;
  const reach = length * 198;
  const angle = pendulumAngle(length, elapsed);
  const bobX = pivotX + Math.sin(angle) * reach;
  const bobY = pivotY + Math.cos(angle) * reach;
  line(ctx, pivotX, pivotY, bobX, bobY, '#302936', 2);
  if (hasImage(labPhotos.bob)) ctx.drawImage(labPhotos.bob,bobX-14,bobY-16,28,32);
  else circle(ctx,bobX,bobY,13,'#827c72');
  drawSideOnPendulumPath(ctx,pivotX,pivotY,reach);
  roundBox(ctx, 10, 370, 130, 29, 5, '#263945e6');
  textAt(ctx,'Length  '+length.toFixed(2)+' m',21,385,'#f1f4ed',14);

  const {toX, toY} = ruledPlot(ctx, {x: 374, y: 87, width: 303, height: 231}, 1.25, 2.5, .25, .5, 'Length (m)', 'Period (s)');
  ctx.setLineDash([5, 4]);
  plotCurve(ctx, swingPeriod, 1.25, toX, toY, '#927a9d', 2);
  ctx.setLineDash([]);
  circle(ctx, toX(length), toY(swingPeriod(length)), 6, '#fffaf5', '#624a74', 2);
  for (const trial of trials) circle(ctx, toX(trial.length), toY(trial.period), 4.2, '#c66c4e', '#8e4a37');
  line(ctx, 372, 377, 393, 377, '#927a9d', 3);
  textAt(ctx, 'Model', 400, 377, '#4a4054', 13);
  circle(ctx, 470, 377, 4, '#c66c4e');
  textAt(ctx, 'Recorded trial', 480, 377, '#4a4054', 13);
}

function setupPendulum(initialLength = .65) {
  const ctx = sceneContext();
  simulationControls(`
    <div class="control"><label for="pendulum-length">Pendulum length <output id="length-value" for="pendulum-length">0.65 m</output></label>
      <input id="pendulum-length" type="range" min=".25" max="1.25" step=".05" value=".65"></div>
    <div class="control-rows"><button id="pendulum-run" class="button primary" type="button">Time 5 swings</button>
      <button id="pendulum-reset" class="button" type="button">Reset</button></div>
    <p id="pendulum-result" class="feedback" role="status">Repeat a trial at the same length to compare timings.</p>
    <div id="trial-list" class="trial-list" hidden></div>`);
  const lengthInput = $('#pendulum-length');
  lengthInput.value = initialLength;
  const run = $('#pendulum-run');
  const feedback = $('#pendulum-result');
  const trialList = $('#trial-list');
  let trials = [];
  let frame = 0;
  let elapsed = 0;
  let started;
  let finishAt;
  const maxTrials = 20;

  function redraw() {
    const length = Number(lengthInput.value);
    drawPendulum(ctx, length, elapsed, trials);
    galleryView?.paint(ctx, {length, elapsed});
  }

  function render() {
    const length = +lengthInput.value;
    const matching = trials.filter(t => t.length === length).map(t => t.period);
    const mean = matching.length ? matching.reduce((sum, p) => sum + p, 0) / matching.length : null;
    const spread = matching.length > 1 ? Math.max(...matching) - Math.min(...matching) : null;
    $('#length-value').textContent = `${length.toFixed(2)} m`;
    lengthInput.setAttribute('aria-valuetext', `${length.toFixed(2)} metres`);
    writeMeasures([
      ['Model period', `${swingPeriod(length).toFixed(2)} s`], ['Trials at this length', String(matching.length)],
      ['Mean period', mean === null ? '—' : `${mean.toFixed(2)} s`],
      ['Range', spread === null ? '—' : `${spread.toFixed(2)} s`]
    ], {length, matching}, 'Model curve, length in metres and period in seconds. ' +
      [.25,.50,.75,1,1.25].map(x => x + ' m, ' + swingPeriod(x).toFixed(2) + ' s').join('. '));
    trialList.hidden = !matching.length;
    trialList.textContent = matching.length ? `Periods (s): ${matching.map(p => p.toFixed(2)).join(', ')}` : '';
    redraw();
  }

  function complete() {
    const length = +lengthInput.value;
    elapsed = finishAt;
    const period = Number((finishAt / 5).toFixed(2));
    trials.push({length, period});
    if (trials.length > maxTrials) trials.shift();
    lengthInput.disabled = false;
    run.disabled = false;
    feedback.textContent = `Five swings: ${finishAt.toFixed(2)} s. Estimated period: ${period.toFixed(2)} s.`;
    render();
  }

  function animate(now) {
    if (started === undefined) started = now;
    elapsed = Math.min(finishAt, (now - started) / 1000 * 2.4);
    if (elapsed === finishAt) {
      frame = 0;
      complete();
    } else {
      redraw();
      frame = requestAnimationFrame(animate);
    }
  }

  run.addEventListener('click', () => {
    const expected = swingPeriod(+lengthInput.value) * 5;
    finishAt = Number((expected + (Math.random() - .5) * .8).toFixed(2));
    if (reducedMotion.matches) { complete(); return; }
    started = undefined;
    elapsed = 0;
    run.disabled = true;
    lengthInput.disabled = true;
    feedback.textContent = 'Timing five swings…';
    frame = requestAnimationFrame(animate);
  });
  lengthInput.addEventListener('input', () => {
    elapsed = 0;
    feedback.textContent = 'Run a trial at this length, then compare the data points.';
    render();
  });
  $('#pendulum-reset').addEventListener('click', () => {
    cancelAnimationFrame(frame);
    trials = [];
    elapsed = 0;
    lengthInput.value = '.65';
    lengthInput.disabled = false;
    run.disabled = false;
    feedback.textContent = 'Repeat a trial at the same length to compare timings.';
    render();
  });
  sceneGesture([112, 108, 125, 237], 'Drag the bob up or down to set the string length, then time five swings.', (x, y) => {
    if (lengthInput.disabled) return false;
    lengthInput.value = Math.round((y - 91) / (198 * Math.cos(pendulumAmplitude)) * 20) / 20;
    lengthInput.dispatchEvent(new Event('input'));
  });
  mountGalleryView('pendulum-data-lab', redraw);
  const releaseImages=watchImages([labPhotos.rig,labPhotos.bob],redraw);
  render();
  return () => {
    cancelAnimationFrame(frame);
    releaseImages();
  };
}
