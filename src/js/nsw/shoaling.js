const offshoreDepth = 4000;
const offshoreHeight = .6;
const coastDepths = [4000, 2500, 1500, 750, 300, 150, 75, 35, 20];

function shoalingReadings(depth, period) {
  const speed = Math.sqrt(9.81 * depth);
  return {
    speed: speed * 3.6,
    wavelength: speed * period * 60 / 1000,
    height: offshoreHeight * (offshoreDepth / depth) ** .25
  };
}

function drawShoaling(ctx, depth, period) {
  const readings = shoalingReadings(depth, period);
  const xi = coastDepths.indexOf(depth);
  scenePanel(ctx, '#dce7e8');
  fitImage(ctx, year12Assets.tsunami, 0, 0, 720, 205);
  roundBox(ctx, 17, 16, 241, 41, 7, '#293b4be7');
  textAt(ctx, 'Offshore to near shore', 32, 37, '#fff4ed', 19);
  roundBox(ctx, 15, 171, 690, 233, 12, '#f9f5ed', '#adbaba');
  textAt(ctx, 'Idealised seafloor cross-section', 34, 195, '#3c4657', 17);
  const levels = [[30, 373], [129, 358], [230, 324], [326, 300], [419, 286], [513, 276], [609, 268], [678, 255], [699, 237]];
  ctx.beginPath();
  ctx.moveTo(30, 241);
  ctx.lineTo(679, 241);
  for (const [x, y] of levels.slice(0, -1).reverse()) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fillStyle = '#8bbdcd';
  ctx.fill();
  ctx.beginPath();
  for (const [x, y] of levels) ctx.lineTo(x, y);
  ctx.lineTo(699, 389);
  ctx.lineTo(30, 389);
  ctx.closePath();
  ctx.fillStyle = '#9a7e69';
  ctx.fill();
  const surface = 241;
  line(ctx, 30, surface, 679, surface, '#3c788d', 2);
  const mx = 54 + xi * 75;
  // Exaggerate all crests equally, retaining the height ratios from Green’s law.
  const waveScale = 12 * readings.height / offshoreHeight;
  ctx.beginPath();
  ctx.moveTo(mx - 29, surface);
  ctx.bezierCurveTo(mx - 14, surface, mx - 14, surface - waveScale, mx, surface - waveScale);
  ctx.bezierCurveTo(mx + 14, surface - waveScale, mx + 14, surface, mx + 29, surface);
  ctx.strokeStyle = '#294f73';
  ctx.lineWidth = 2.8;
  ctx.stroke();
  const right = levels.findIndex(([x]) => x >= mx);
  const [x0,y0] = levels[right-1], [x1,y1] = levels[right];
  const bottom = y0 + (y1-y0) * (mx-x0) / (x1-x0);
  line(ctx, mx, surface, mx, bottom, '#ffebca', 1.75);
  circle(ctx, mx, surface - waveScale, 4.5, '#f8eadb', '#315873', 2);
  const labelX = Math.max(50, Math.min(545, mx - 45));
  roundBox(ctx, labelX, 321, 140, 32, 7, '#37394aeb');
  textAt(ctx, `Depth ${depth.toLocaleString('en-AU')} m`, labelX + 70, 337, '#fff3e6', 15, 'center');
  roundBox(ctx, 483, 16, 219, 39, 7, '#293b4be7');
  textAt(ctx, `Wave speed: ${readings.speed.toFixed(0)} km/h`, 496, 36, '#fff4ed', 17);
}

function setupShoaling() {
  const ctx = sceneContext();
  simulationControls(`
    <div class="control"><label for="shoal-depth">Water depth at the station</label><select id="shoal-depth">
      ${coastDepths.map(depth => `<option value="${depth}">${depth.toLocaleString('en-AU')} m</option>`).join('')}</select></div>
    <div class="control"><label for="shoal-period">Wave period <output id="shoal-period-out"></output></label>
      <input id="shoal-period" type="range" min="10" max="30" value="15"></div>
    <p class="feedback">Compare the shallowest station with the offshore station. The same long wave has an offshore height of 0.60 m in this model.</p>`);
  const station = $('#shoal-depth');
  const period = $('#shoal-period');
  function render() {
    const depth = +station.value;
    const minutes = +period.value;
    const {speed, wavelength, height} = shoalingReadings(depth, minutes);
    $('#shoal-period-out').textContent = `${minutes} min`;
    period.setAttribute('aria-valuetext', `${minutes} minutes`);
    writeMeasures([
      ['Wave speed', `${speed.toFixed(0)} km/h`], ['Wavelength', `${wavelength.toFixed(1)} km`],
      ['Model wave height', `${height.toFixed(2)} m`], ['Wave period', `${minutes} min`]
    ], {depth, minutes});
    drawShoaling(ctx, depth, minutes);
    galleryView?.paint(ctx,{depth,minutes});
  }
  station.addEventListener('change', render);
  period.addEventListener('input', render);
  mountGalleryView('tsunami-shoaling',render);
  const remove = watchImages([year12Assets.tsunami], render);
  render();
  return remove;
}
