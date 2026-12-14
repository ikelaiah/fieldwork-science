const absorbedSolar = 1361 / 4 * .70;
const stefanBoltzmann = 5.670374419e-8;

function energyBalance(absorption) {
  const surfaceRadiation = absorbedSolar / (1 - absorption / 2);
  const surfaceTemperature = (surfaceRadiation / stefanBoltzmann) ** .25 - 273.15;
  const direct = (1 - absorption) * surfaceRadiation;
  const atmospheric = absorption * surfaceRadiation / 2;
  return {surfaceTemperature, surfaceRadiation, direct, atmospheric};
}

function drawClimate(ctx, absorption) {
  const {surfaceTemperature, surfaceRadiation, direct, atmospheric} = energyBalance(absorption);
  scenePanel(ctx, '#25233b');
  stars(ctx, 720, 420, 107);
  const cx = 188, cy = 213, radius = 114;
  const atmosphere = ctx.createRadialGradient(cx, cy, radius, cx, cy, radius + 34);
  atmosphere.addColorStop(0, `rgba(153,208,237,${.25 + absorption * .60})`);
  atmosphere.addColorStop(1, 'rgba(153,208,237,0)');
  circle(ctx, cx, cy, radius + 34, atmosphere);
  circle(ctx, cx, cy, radius, '#375879');
  const earth = expansionAssets.earth;
  if (hasImage(earth)) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(earth, cx - radius, cy - radius, radius * 2, radius * 2);
    ctx.restore();
  }
  circle(ctx, cx, cy, radius, null, '#c1d8f781', 1.1);
  textAt(ctx, 'Earth’s energy balance', 27, 30, '#f3eaf3', 19);
  textAt(ctx, `Model surface   ${surfaceTemperature.toFixed(1)} °C`, cx, 375, '#f5e6e6', 17, 'center');
  roundBox(ctx, 341, 22, 358, 375, 12, '#f8f4ed', '#a798b0');
  textAt(ctx, 'Energy flows at equilibrium', 360, 51, '#423148', 18);
  const flows = [
    ['Absorbed sunlight', absorbedSolar, '#b17834', '↓'],
    ['Infrared emitted by surface', surfaceRadiation, '#a35444', '↑'],
    ['Direct infrared to space', direct, '#665291', '↑'],
    ['Atmosphere to space', atmospheric, '#45677b', '↑'],
    ['Atmosphere back to surface', atmospheric, '#45677b', '↓']
  ];
  for (const [index, [label, value, color, direction]] of flows.entries()) {
    const y = 88 + index * 55;
    textAt(ctx, direction, 360, y, color, 17);
    textAt(ctx, label, 378, y, '#493b4d', 14);
    textAt(ctx, String(Math.round(value)), 674, y, '#493b4d', 15, 'right');
    roundBox(ctx, 360, y + 13, 315, 6, 3, '#ddd5dc');
    if (value > .1) roundBox(ctx, 360, y + 13, value / (absorbedSolar * 2) * 315, 6, 3, color);
  }
  textAt(ctx, 'Units: watts per square metre (W/m²)', 360, 376, '#51465a', 13);
}

function setupClimate() {
  const ctx = sceneContext();
  simulationControls(`
    <div class="control"><label for="infrared-absorption">Infrared absorbed by atmosphere <output for="infrared-absorption" id="ir-value">77%</output></label>
      <input type="range" id="infrared-absorption" min="0" max="100" value="77"></div>
    <div class="control-rows"><button type="button" class="button" id="ir-clear">Set to 0%</button>
      <button type="button" class="button" id="ir-reset">Reset model</button></div>
    <p class="feedback">Compare the temperature and the paths infrared takes to space. Total energy leaving still balances the absorbed sunlight after the model reaches equilibrium.</p>`);
  const slider = $('#infrared-absorption');

  function render() {
    const value = +slider.value;
    const absorption = value / 100;
    const {surfaceTemperature, direct, atmospheric} = energyBalance(absorption);
    $('#ir-value').textContent = `${value}%`;
    slider.setAttribute('aria-valuetext', `${value} percent of surface infrared`);
    writeMeasures([
      ['Model surface', `${surfaceTemperature.toFixed(1)} °C`],
      ['Sunlight absorbed', `${Math.round(absorbedSolar)} W/m²`],
      ['Total infrared to space', `${Math.round(direct + atmospheric)} W/m²`]
    ], {absorption});
    drawClimate(ctx, absorption);
  }
  slider.addEventListener('input', render);
  $('#ir-clear').addEventListener('click', () => { slider.value = 0; render(); });
  $('#ir-reset').addEventListener('click', () => { slider.value = 77; render(); });
  const removeArt = watchExpansionArt(['earth'], render);
  render();
  return removeArt;
}
