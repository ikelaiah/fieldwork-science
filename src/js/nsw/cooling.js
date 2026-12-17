const coolingRoom = 22;
const coolingReadings = [[0, 80.0], [5, 63.6], [10, 52.7], [15, 44.3], [20, 37.4], [25, 33.8],
  [30, 30.4], [35, 28.3], [40, 26.8], [45, 25.1]];

function coolingModels() {
  const training = coolingReadings.slice(0, 5);
  const linear = linearFit(training).predict;
  const log = linearFit(training.map(([time, temp]) => [time, Math.log(temp - coolingRoom)]));
  const curve = time => coolingRoom + Math.exp(log.predict(time));
  return {linear, curve};
}

function drawCooling(ctx, at, revealed, plotMode) {
  const {linear, curve} = coolingModels();
  scenePanel(ctx, '#e7e5e9', '#957f9b38');
  fitImage(ctx, seniorAssets.cooling, 0, 0, 257, 420);
  roundBox(ctx, 17, 18, 175, 41, 8, '#35313ee8');
  textAt(ctx, 'Cooling experiment', 30, 39, '#fff3e9', 17);
  roundBox(ctx, 19, 344, 157, 39, 8, '#35313ee8');
  textAt(ctx, 'Room: 22 °C', 32, 365, '#fff3e9', 16);
  roundBox(ctx, 271, 16, 434, 389, 14, '#fffcf6', '#b5a4b2');
  const {toX, toY} = seniorPlot(ctx, {x: 331, y: 90, width: 346, height: 214}, 0, 45, -20, 80,
    'Time (min)', 'Temperature (°C)');
  ctx.setLineDash([4, 4]);
  line(ctx, toX(0), toY(coolingRoom), toX(45), toY(coolingRoom), '#a78c70');
  ctx.setLineDash([]);
  ctx.save();
  ctx.beginPath();
  ctx.rect(toX(0) - 4, toY(80) - 4, toX(45) - toX(0) + 8, toY(-20) - toY(80) + 8);
  ctx.clip();
  for (const [key, color, model] of [['linear', '#a66448', linear], ['curve', '#645287', curve]]) {
    if (plotMode !== 'both' && plotMode !== key) continue;
    const fitted = Array.from({length: 21}, (_, time) => [time, model(time)]);
    const forecast = Array.from({length: 26}, (_, i) => [i + 20, model(i + 20)]);
    tracePoints(ctx, fitted, toX, toY, color, 2.6);
    ctx.setLineDash([5, 4]);
    tracePoints(ctx, forecast, toX, toY, color, 2.3);
    ctx.setLineDash([]);
  }
  line(ctx, toX(at), toY(80), toX(at), toY(-20), '#b2a4b7', 1.2);
  for (const [time, temp] of coolingReadings) {
    if (time > 20 && !revealed) continue;
    circle(ctx, toX(time), toY(temp), 4.2, time > 20 ? '#3e7d77' : '#4c465b', '#fffdf4', 1.1);
  }
  ctx.restore();
  line(ctx, 329, 378, 350, 378, '#a66448', 3);
  textAt(ctx, 'Linear', 360, 378, '#503b4d', 13);
  line(ctx, 425, 378, 447, 378, '#645287', 3);
  textAt(ctx, 'Exponential', 455, 378, '#503b4d', 13);
  circle(ctx, 563, 378, 3.5, '#3e7d77');
  textAt(ctx, 'Later readings', 573, 378, '#503b4d', 13);
}

function setupCooling() {
  const ctx = sceneContext();
  simulationControls(`
    <div class="control"><label for="cool-models">Models to plot</label><select id="cool-models">
      <option value="both">Both models</option><option value="linear">Linear only</option>
      <option value="curve">Exponential only</option></select></div>
    <div class="control"><label for="cool-time">Check a forecast at <output id="cool-time-value">35 min</output></label>
      <input id="cool-time" type="range" min="25" max="45" step="5" value="35"></div>
    <div class="control-rows"><button class="button primary" type="button" id="cool-reveal" aria-pressed="false">Reveal later readings</button></div>
    <p class="feedback" id="cool-note" role="status">Compare the forecasts, then reveal the later readings to test them.</p>`);
  const plot = $('#cool-models');
  const time = $('#cool-time');
  const reveal = $('#cool-reveal');
  let revealed = false;

  function render() {
    const at = +time.value;
    const {linear, curve} = coolingModels();
    const observed = coolingReadings.find(([t]) => t === at)[1];
    $('#cool-time-value').textContent = `${at} min`;
    time.setAttribute('aria-valuetext', `${at} minutes`);
    reveal.textContent = revealed ? 'Hide later readings' : 'Reveal later readings';
    reveal.setAttribute('aria-pressed', String(revealed));
    const after = coolingReadings.slice(5);
    const error = model => after.reduce((sum, [t, value]) => sum + Math.abs(value - model(t)), 0) / after.length;
    $('#cool-note').textContent = revealed ? `Average error on the five later readings: linear ${error(linear).toFixed(1)} °C, exponential ${error(curve).toFixed(1)} °C.`
      : 'Compare the forecasts, then reveal the later readings to test them.';
    writeMeasures([
      ['Forecast time', `${at} min`], ['Linear prediction', `${formatSigned(linear(at), 1)} °C`],
      ['Exponential prediction', `${curve(at).toFixed(1)} °C`], ['Later reading', revealed ? `${observed.toFixed(1)} °C` : 'Hidden']
    ], {at, observed, revealed}, 'Measured temperatures. ' +
      (revealed ? coolingReadings : coolingReadings.slice(0, 5))
        .map(([t, temp]) => t + ' min, ' + temp.toFixed(1) + ' °C').join('. ') + '.');
    drawCooling(ctx, at, revealed, plot.value);
  }
  plot.addEventListener('change', render);
  time.addEventListener('input', render);
  reveal.addEventListener('click', () => { revealed = !revealed; render(); });
  const removeArt = watchImages([seniorAssets.cooling], render);
  render();
  return removeArt;
}
