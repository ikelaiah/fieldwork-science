const lampResistance = 12;

const circuitContacts = ['Supply +','Supply −','A +','A −','B +','B −'];
const probePairs = {battery:[0,1], a:[2,3], b:[4,5]};

function circuitReadings({mode, voltage, closed, probe, terminals=probePairs[probe]}) {
  const series = mode === 'series';
  const equivalent = series ? 2 * lampResistance : lampResistance / 2;
  const totalCurrent = closed ? voltage / equivalent : 0;
  const lampVoltage = closed ? voltage / (series ? 2 : 1) : 0;
  const high = closed ? voltage : 0;
  const potentials = [voltage, 0, high, high-lampVoltage, lampVoltage, 0];
  const [red,black]=terminals;
  return {
    totalCurrent, lampVoltage, potentials,
    lampPower: lampVoltage ** 2 / lampResistance,
    measuredVoltage: potentials[red] - potentials[black]
  };
}

function wirePath(ctx, points, color = '#efb68a', width = 4.5, shaded = true) {
  function stroke(strokeColor, strokeWidth) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = strokeColor;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  }
  ctx.save();
  if (shaded) stroke('#241f2c', width + 3);
  stroke(color, width);
  ctx.restore();
}

function drawLamp(ctx, x, y, vertical, power, letter) {
  ctx.save();
  ctx.translate(x, y);
  if (vertical) ctx.rotate(Math.PI / 2);
  const intensity = power / (81 / lampResistance);
  if (intensity > 0) {
    const glow = ctx.createRadialGradient(0, 0, 8, 0, 0, 59);
    glow.addColorStop(0, `rgba(255,210,109,${Math.min(.78, .22 + Math.sqrt(intensity) * .6)})`);
    glow.addColorStop(1, 'rgba(255,223,137,0)');
    circle(ctx, 0, 0, 59, glow);
  }
  roundBox(ctx, -48, -18, 96, 36, 7, '#4b3b3c', '#2f2531');
  roundBox(ctx, -45, -15, 90, 28, 5, '#8c776f', '#cfb5a1');
  circle(ctx, -47, 0, 5, '#c6ac90', '#3a2a35', 1.4);
  circle(ctx, 47, 0, 5, '#c6ac90', '#3a2a35', 1.4);
  const glass = ctx.createRadialGradient(-5, -7, 2, 0, 0, 19);
  glass.addColorStop(0, power > 0 ? '#fff2b6' : '#dcdfe7');
  glass.addColorStop(.5, power > 0 ? '#ffd27b' : '#aeb5c1');
  glass.addColorStop(1, '#584b65');
  circle(ctx, 0, 0, 20, glass, '#2d2635', 1.7);
  oval(ctx, -6, -8, 5.5, 2.2, -.4, '#fffffa8e');
  wirePath(ctx, [[-12, 2], [-7, 2], [-4, -3], [0, 3], [4, -3], [7, 2], [12, 2]], '#493543', 1.65, false);
  ctx.restore();
  const labelY = vertical ? y + 65 : y + 34;
  roundBox(ctx, x - 28, labelY - 11, 56, 23, 5, '#292735d9');
  textAt(ctx, `Lamp ${letter}`, x, labelY, '#fff5ed', 13, 'center');
}

function drawCircuitBattery(ctx, voltage) {
  const x = 118;
  const battery = ctx.createLinearGradient(x - 25, 0, x + 25, 0);
  battery.addColorStop(0, '#413144');
  battery.addColorStop(.38, '#66516d');
  battery.addColorStop(1, '#302835');
  roundBox(ctx, 92, 186, 53, 111, 7, '#231f2e');
  roundBox(ctx, 94, 188, 48, 104, 6, battery, '#c1a9c1');
  roundBox(ctx, 101, 180, 34, 14, 3, '#bba791', '#3d3340');
  roundBox(ctx, 101, 289, 34, 14, 3, '#8a8e9b', '#3d3340');
  textAt(ctx, '+', x, 206, '#ffe0c8', 21, 'center');
  textAt(ctx, `${voltage} V`, x, 241, '#fff9f2', 16, 'center');
  textAt(ctx, '−', x, 275, '#e4d5e7', 20, 'center');
}

function drawCircuitSwitch(ctx, closed) {
  const y = 113;
  roundBox(ctx, 208, y - 23, 87, 46, 7, '#483a43', '#bba5a1');
  circle(ctx, 218, y, 5, '#d6b48f');
  circle(ctx, 284, y, 5, '#d6b48f');
  line(ctx, 218, y, 284, closed ? y : y - 27, '#c6b8b1', 5);
  line(ctx, 218, y - 1, 284, closed ? y - 1 : y - 28, '#f9e8cc', 1.2);
}

function drawCircuits(ctx, settings) {
  const {mode, voltage, closed, probe} = settings;
  const {totalCurrent, lampPower, measuredVoltage} = circuitReadings(settings);
  const series = mode === 'series';
  scenePanel(ctx, '#70808c', '#e3d3d42b');
  fitImage(ctx, expansionAssets.bench, 0, 0, 720, 420);
  roundBox(ctx, 20, 17, 214, 37, 8, '#262334e4');
  textAt(ctx, series ? 'Series circuit' : 'Parallel circuit', 34, 35, '#fff2e6', 19);
  const high = '#e6ac81';
  const low = '#9b90c2';
  wirePath(ctx, [[118, 185], [118, 113], [218, 113]], high);
  wirePath(ctx, [[118, 297], [118, 348], [625, 348]], low);
  if (series) {
    wirePath(ctx, [[284, 113], [351, 113]], high);
    wirePath(ctx, [[445, 113], [515, 113]], high);
    wirePath(ctx, [[609, 113], [625, 113], [625, 348]], low);
  } else {
    wirePath(ctx, [[284, 113], [625, 113], [625, 211]], high);
    wirePath(ctx, [[429, 113], [429, 211]], high);
    wirePath(ctx, [[429, 305], [429, 348]], low);
    wirePath(ctx, [[625, 305], [625, 348]], low);
    circle(ctx, 429, 113, 5, high, '#362e40', 1.4);
    circle(ctx, 429, 348, 5, low, '#362e40', 1.4);
  }
  drawCircuitBattery(ctx, voltage);
  drawCircuitSwitch(ctx, closed);
  drawLamp(ctx, series ? 398 : 429, series ? 113 : 258, !series, lampPower, 'A');
  drawLamp(ctx, series ? 562 : 625, series ? 113 : 258, !series, lampPower, 'B');

  const nodes = [[118,181],[118,301],...(series
    ? [[351,113],[445,113],[515,113],[609,113]]
    : [[429,211],[429,305],[625,211],[625,305]])];
  const probePoints = (settings.terminals || probePairs[probe]).map(i=>nodes[i]);
  const meterX = 272;
  const meterY = 244;
  ctx.setLineDash([4, 4]);
  wirePath(ctx, [[meterX - 25, meterY + 40], [meterX - 56, meterY + 40], [meterX - 56, probePoints[0][1]], probePoints[0]], '#ffe9bd', 2.3, false);
  wirePath(ctx, [[meterX + 25, meterY + 40], [meterX + 70, meterY + 40], [meterX + 70, probePoints[1][1]], probePoints[1]], '#ebdfff', 2.3, false);
  ctx.setLineDash([]);
  for (const [index, point] of probePoints.entries()) {
    circle(ctx, point[0], point[1], 5, index ? '#e8dbff' : '#ffe8bb', '#352b42', 1.6);
  }

  roundBox(ctx, meterX - 56, meterY - 48, 112, 96, 9, '#c78e5f', '#312735', 2.3);
  roundBox(ctx, meterX - 43, meterY - 30, 86, 29, 4, '#dbe6cb', '#65546a', 1.3);
  textAt(ctx, `${measuredVoltage.toFixed(1)} V`, meterX, meterY - 16, '#303c35', 18, 'center', 790);
  circle(ctx, meterX, meterY + 21, 14, '#302636', '#e1bca2');
  line(ctx, meterX, meterY + 21, meterX + 6, meterY + 12, '#e1bca2', 2);
  textAt(ctx, 'Voltmeter', meterX, meterY + 66, '#fff7ec', 15, 'center');
  roundBox(ctx, 452, 368, 226, 34, 7, '#292532e8');
  textAt(ctx, `Supply current    ${totalCurrent.toFixed(2)} A`, 565, 385, '#fff7ee', 15, 'center', 660);
}

function setupCircuits() {
  const ctx = sceneContext();
  simulationControls(`
    <div class="control"><label for="wiring-mode">Wiring</label><select id="wiring-mode">
      <option value="series">Series</option><option value="parallel">Parallel</option></select></div>
    <div class="control"><label for="battery-voltage">Battery voltage <output for="battery-voltage" id="battery-value">6 V</output></label>
      <input type="range" id="battery-voltage" min="1" max="9" value="6"></div>
    <div class="control"><label for="probe-location">Voltmeter probes</label><select id="probe-location">
      <option value="a">Across lamp A</option><option value="b">Across lamp B</option><option value="battery">Across the battery</option><option value="custom" disabled>Custom contacts</option></select></div>
    <div class="control-pairs">${['Red','Black'].map((colour,i)=>`<div class="control"><label for="gallery-${colour.toLowerCase()}">${colour} probe</label>
      <select id="gallery-${colour.toLowerCase()}">${circuitContacts.map((name,n)=>`<option ${n===i+2?'selected':''}>${name}</option>`).join('')}</select></div>`).join('')}</div>
    <div class="control"><label class="check-label" for="circuit-switch"><input type="checkbox" id="circuit-switch" checked> Close the switch</label></div>
    <p class="hint">Both bulbs have a model resistance of 12 Ω.</p><p><a href="#circuit-builder">Build your own circuit →</a></p>`);
  const wiring = $('#wiring-mode');
  const battery = $('#battery-voltage');
  const switchInput = $('#circuit-switch');
  const probe = $('#probe-location');

  const controls=[$('#gallery-red'),$('#gallery-black')];
  function selectPair() {
    const pair=probePairs[probe.value];
    if(pair)controls.forEach((el,i)=>{el.selectedIndex=pair[i];});
    render();
  }
  probe.addEventListener('change',selectPair);
  for(const control of controls)control.addEventListener('change',()=>{
    probe.value=Object.keys(probePairs).find(k=>probePairs[k].every((n,i)=>n===controls[i].selectedIndex)) || 'custom';
    render();
  });

  function render() {
    const requested = {mode: wiring.value, voltage: +battery.value, closed: switchInput.checked, probe: probe.value,
      terminals:controls.map(el=>el.selectedIndex)};
    const settings=galleryView?.prepare?.(requested) ?? requested;
    const {totalCurrent, lampPower, measuredVoltage} = circuitReadings(settings);
    $('#battery-value').textContent = `${settings.voltage} V`;
    battery.setAttribute('aria-valuetext', `${settings.voltage} volts`);
    writeMeasures([
      ['Supply current', settings.rewiring?'—':`${totalCurrent.toFixed(2)} A`],
      ['Voltmeter', settings.moving || settings.rewiring ? '—' : `${measuredVoltage.toFixed(1)} V`],
      ['Power in each lamp', settings.rewiring?'—':`${lampPower.toFixed(2)} W`], ['Switch', settings.rewiring ? 'Rewiring' : settings.closed ? 'Closed' : 'Open']
    ], settings);
    drawCircuits(ctx, settings);
    galleryView?.paint(ctx,{...settings,lampPower});
  }
  for (const control of [wiring, switchInput]) control.addEventListener('change', render);
  sceneGesture([66, 70, 616, 254], 'Tap the switch to open or close it. Tap a lamp or the battery to connect the voltmeter.', (x, y, start) => {
    if (!start) return false;
    const series = wiring.value === 'series';
    if (Math.abs(x - 251) < 49 && Math.abs(y - 113) < 39) switchInput.checked = !switchInput.checked;
    else if (Math.abs(x - 118) < 48 && Math.abs(y - 242) < 75) probe.value = 'battery';
    else if (Math.abs(x - (series ? 398 : 429)) < 55 && Math.abs(y - (series ? 113 : 258)) < 48) probe.value = 'a';
    else if (Math.abs(x - (series ? 562 : 625)) < 55 && Math.abs(y - (series ? 113 : 258)) < 48) probe.value = 'b';
    else return false;
    selectPair();
  });
  mountGalleryView('circuits-lab',render);
  battery.addEventListener('input', render);
  const removeArt = watchExpansionArt(['bench'], render);
  render();
  return removeArt;
}
