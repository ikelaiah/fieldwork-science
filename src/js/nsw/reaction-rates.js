const reactionGlass = {left: 63, right: 262, surface: 174, bottom: 337};


const reactionLimit = 65;
const reactionDuration = 60;

function rateConstant(temperature, crushed) {
  return .044 * 1.55 ** ((temperature - 20) / 10) * (crushed ? 2.15 : 1);
}

function gasVolume(rate, seconds) {
  return reactionLimit * (1 - Math.exp(-rate * seconds));
}

function drawRates(ctx, settings, elapsed, previous, active) {
  const {temperature, crushed} = settings;
  const rate = rateConstant(temperature, crushed);
  scenePanel(ctx, '#eee5dd', '#a87a6930');
  fitImage(ctx, seniorAssets.reaction, 0, 0, 325, 420);
  if (!hasImage(seniorAssets.reaction)) beaker(ctx, 162.5, 337, 211, 238, {waterLevel: .685});
  const {left, right, surface, bottom} = reactionGlass;
  const remaining=Math.exp(-rate*elapsed),scale=Math.cbrt(remaining);
  ctx.save();
  ctx.translate((left+right)/2,bottom-3);
  ctx.scale(scale,scale);
  if (crushed) {
    for(let i=0;i<20;i++){
      const x=(i%10-4.5)*7+(i%3),y=-3-Math.floor(i/10)*5;
      oval(ctx,x,y,3.2,2.6,i*.76,'#fcf7ef','#9f8c80',.7);
    }
  } else {
    roundBox(ctx,-19,-9,38,9,4,'#fcf7ef','#9f8c80');
  }
  ctx.restore();
  if (elapsed>0) {
    const bubbles = Math.min(48,Math.round(220*rate*remaining));
    for (let index = 0; index < bubbles; index++) {
      const drift = ((elapsed * (1.3 + index * .03) + index * .37) % 1 + 1) % 1;
      const y = bottom - 10 - drift * (bottom - surface - 15);
      const x = left + 7 + (index * 29 % 83) / 83 * (right - left - 16);
      circle(ctx, x, y, 2 + index % 4 * .55, '#fffdf48d', '#637987', .75);
    }
  }
  galleryView?.paint(ctx, {crushed, rate, elapsed});
  roundBox(ctx, 18, 19, 141, 38, 7, '#372d37dc');
  textAt(ctx, `${temperature} °C · ${crushed ? 'Crushed' : 'Whole'}`, 31, 38, '#fff6ed', 15);
  roundBox(ctx, 340, 15, 365, 389, 12, '#fffcf6', '#b6a5a7');
  const {toX, toY} = seniorPlot(ctx, {x: 389, y: 88, width: 290, height: 222}, 0, 60, 0, 80,
    'Time (s)', 'Gas produced (mL)');
  ctx.setLineDash([5, 5]);
  line(ctx, toX(0), toY(reactionLimit), toX(reactionDuration), toY(reactionLimit), '#ad9183');
  ctx.setLineDash([]);
  if (previous) {
    const points = Array.from({length: 61}, (_, i) => [i, gasVolume(previous, i)]);
    tracePoints(ctx, points, toX, toY, '#a07c91', 2.1);
  }
  const shownTime = elapsed || reactionDuration;
  const points = Array.from({length: 61}, (_, i) => {
    const time = i / 60 * shownTime;
    return [time, gasVolume(rate, time)];
  });
  if (!active && !elapsed) ctx.setLineDash([4, 4]);
  tracePoints(ctx, points, toX, toY, '#975d43', 3);
  ctx.setLineDash([]);
  if (elapsed) circle(ctx, toX(elapsed), toY(gasVolume(rate, elapsed)), 5, '#9f6247', '#fff5ea', 1.5);
  textAt(ctx, previous ? 'Current (brown) · previous (purple)' : elapsed ? 'Current trial' : 'Dashed curve: model prediction', 385, 378, '#6a544e', 13);
}

function setupRates() {
  const ctx = sceneContext();
  simulationControls(`
    <div class="control"><label for="reaction-temp">Water temperature <output id="reaction-temp-value">20 °C</output></label>
      <input id="reaction-temp" type="range" min="10" max="40" value="20"></div>
    <div class="control"><label for="tablet-form">Tablet form</label>
      <select id="tablet-form"><option value="whole">Whole</option><option value="crushed">Crushed</option></select></div>
    <div class="control-rows"><button class="button primary" type="button" id="reaction-run">Run trial</button>
      <button class="button" type="button" id="reaction-reset">Reset</button></div>
    <p class="feedback" id="reaction-result" role="status">Change one setting at a time to compare the curves.</p>`);
  const temperature = $('#reaction-temp');
  const form = $('#tablet-form');
  const run = $('#reaction-run');
  const feedback = $('#reaction-result');
  let elapsed = 0;
  let frame = 0;
  let start;
  let previous = null;
  let recorded = null;
  const getSettings = () => ({temperature: +temperature.value, crushed: form.value === 'crushed'});

  function render() {
    const settings = getSettings();
    const rate = rateConstant(settings.temperature, settings.crushed);
    $('#reaction-temp-value').textContent = `${settings.temperature} °C`;
    temperature.setAttribute('aria-valuetext', `${settings.temperature} degrees Celsius`);
    writeMeasures([
      ['Time', `${elapsed.toFixed(0)} s`], ['Gas produced', `${gasVolume(rate, elapsed).toFixed(1)} mL`],
      ['Initial rate', `${(rate * reactionLimit).toFixed(1)} mL/s`], ['Eventual gas volume', `${reactionLimit} mL`]
    ], {...settings, elapsed});
    drawRates(ctx, settings, elapsed, previous, Boolean(frame));
  }
  function enable(enabled) {
    temperature.disabled = !enabled;
    form.disabled = !enabled;
    run.disabled = !enabled;
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    enable(true);
  }
  function complete() {
    stop();
    elapsed = reactionDuration;
    const {temperature, crushed} = getSettings();
    recorded = rateConstant(temperature, crushed);
    feedback.textContent = `Trial complete. ${gasVolume(recorded, elapsed).toFixed(1)} mL produced at 60 seconds. The expected final volume is 65 mL.`;
    render();
  }
  function animate(timestamp) {
    if (start === undefined) start = timestamp;
    elapsed = Math.min(reactionDuration, (timestamp - start) / 1000 * 13);
    if (elapsed === reactionDuration) complete();
    else {
      render();
      frame = requestAnimationFrame(animate);
    }
  }
  function changed() {
    if (recorded !== null) previous = recorded;
    elapsed = 0;
    feedback.textContent = 'Run this trial to compare the gas produced over time.';
    render();
  }
  temperature.addEventListener('input', changed);
  form.addEventListener('change', changed);
  run.addEventListener('click', () => {
    if (recorded !== null) previous = recorded;
    elapsed = 0;
    start = undefined;
    feedback.textContent = 'The tablet is reacting…';
    if (reducedMotion.matches) complete();
    else {
      enable(false);
      frame = requestAnimationFrame(animate);
    }
  });
  $('#reaction-reset').addEventListener('click', () => {
    stop();
    elapsed = 0;
    previous = recorded = null;
    temperature.value = 20;
    form.value = 'whole';
    feedback.textContent = 'Change one setting at a time to compare the curves.';
    render();
  });
  mountGalleryView('reaction-rates', render);
  const removeArt = watchImages([seniorAssets.reaction], render);
  render();
  return () => { stop(); removeArt(); };
}
