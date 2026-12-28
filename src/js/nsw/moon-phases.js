function moonDisc(ctx, x, y, radius, angle, base = '#29273c', monochrome = false) {
  circle(ctx, x, y, radius, base);
  const phaseCosine = Math.cos(angle);
  const side = angle <= Math.PI ? -1 : 1;
  if (phaseCosine < .99999) {
    ctx.save();
    ctx.beginPath();
    for (let index = 0; index <= 64; index++) {
      const t = Math.PI * index / 64;
      ctx.lineTo(x + side * radius * Math.sin(t), y - radius * Math.cos(t));
    }
    for (let index = 64; index >= 0; index--) {
      const t = Math.PI * index / 64;
      ctx.lineTo(x + side * phaseCosine * radius * Math.sin(t), y - radius * Math.cos(t));
    }
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = monochrome ? '#fff' : '#e4ddea';
    ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
    if (!monochrome && hasImage(photo)) {
      ctx.drawImage(photo, x - radius, y - radius, 2 * radius, 2 * radius);
    }
    ctx.restore();
  }
  circle(ctx, x, y, radius, null, monochrome ? '#111' : '#ded3ed40', monochrome ? 3 : .8);
}

// Build one fixed backdrop so the stars stay still while students move the Moon.
const nightSky = document.createElement('canvas');
nightSky.width = 1440;
nightSky.height = 840;

function paintNightSky() {
  const ctx = nightSky.getContext('2d');
  ctx.scale(2, 2);
  const dusk = ctx.createRadialGradient(285, 125, 10, 285, 125, 570);
  dusk.addColorStop(0, '#152239');
  dusk.addColorStop(.57, '#0e182b');
  dusk.addColorStop(1, '#080f1e');
  ctx.fillStyle = dusk;
  ctx.fillRect(0, 0, 720, 420);

  let seed = 82675;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const tones = ['211,226,248', '241,239,229', '178,206,244', '243,214,186'];
  for (let i = 0; i < 295; i++) {
    const x = random() * 720;
    const y = random() * 420;
    const light = random() ** 4;
    const rgb = tones[Math.floor(random() * tones.length)];
    const radius = .32 + .85 * light;
    if (light > .88) {
      const halo = ctx.createRadialGradient(x, y, 0, x, y, 4.6);
      halo.addColorStop(0, 'rgba(' + rgb + ',.30)');
      halo.addColorStop(1, 'rgba(' + rgb + ',0)');
      circle(ctx, x, y, 4.6, halo);
    }
    circle(ctx, x, y, radius, 'rgba(' + rgb + ',' + (.30 + .59 * light) + ')');
  }
}
paintNightSky();

function skyBackground(ctx, width, height) {
  ctx.drawImage(nightSky, 0, 0, width, height);
}

function earthDisc(ctx, x, y, radius) {
  const air = ctx.createRadialGradient(x, y, radius - 1, x, y, radius + 5);
  air.addColorStop(0, '#81c7ffb3');
  air.addColorStop(1, '#4778b200');
  circle(ctx, x, y, radius + 5, air);
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#315b77';
  ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
  const earth = expansionAssets.earth;
  if (hasImage(earth)) ctx.drawImage(earth, x - radius, y - radius, 2 * radius, 2 * radius);
  // Sunlight arrives from the left of this overhead diagram.
  const night = ctx.createLinearGradient(x - radius, y, x + radius, y);
  night.addColorStop(0, '#01061200');
  night.addColorStop(.37, '#01061210');
  night.addColorStop(.51, '#0106128f');
  night.addColorStop(.59, '#010612e0');
  night.addColorStop(1, '#010612f4');
  circle(ctx, x, y, radius, night);
  ctx.restore();
}

function sunDisc(ctx, x, y, radius) {
  const halo = ctx.createRadialGradient(x, y, radius * .91, x, y, radius * 2.45);
  halo.addColorStop(0, '#ffb548a6');
  halo.addColorStop(.16, '#ff981f43');
  halo.addColorStop(.52, '#ff8b1517');
  halo.addColorStop(1, '#ff721000');
  circle(ctx, x, y, radius * 2.45, halo);
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, 2 * Math.PI);
  ctx.clip();
  ctx.fillStyle = '#ffac32';
  ctx.fillRect(x-radius, y-radius, radius*2, radius*2);
  if (hasImage(solarPhoto)) ctx.drawImage(solarPhoto, x-radius, y-radius, radius*2, radius*2);
  ctx.restore();
}

function drawMoonScene(ctx, day) {
  const angle = moonAngle(day);
  skyBackground(ctx, 720, 420);
  line(ctx, 421, 0, 421, 420, '#a99bbb54');
  textAt(ctx, 'Orbit view', 23, 30, '#fcf5ff', 19);
  textAt(ctx, 'View from Earth', 444, 30, '#fcf5ff', 19);

  const orbit = { x: 239, y: 213, radius: 118 };
  ctx.save();
  ctx.setLineDash([4, 5]);
  circle(ctx, orbit.x, orbit.y, orbit.radius, null, '#ad9ac5a8', 1.4);
  ctx.restore();
  for (let index = 0; index < 8; index++) {
    const a = index * Math.PI / 4;
    circle(ctx, orbit.x - orbit.radius * Math.cos(a), orbit.y + orbit.radius * Math.sin(a), 3, '#ab99bd');
  }
  sunDisc(ctx, 33, 213, 39);
  textAt(ctx, 'Sun', 33, 274, '#ffe3aa', 16, 'center');
  for (const y of [76, 131, 294, 350]) arrow(ctx, 38, y, 100, y, '#e6b88d', 1.7, 7);
  textAt(ctx, 'Sunlight', 38, 381, '#eac9a8', 15);
  earthDisc(ctx, orbit.x, orbit.y, 42);
  textAt(ctx, 'Earth', orbit.x, orbit.y + 60, '#d2e6f6', 16, 'center');
  const moonX = orbit.x - orbit.radius * Math.cos(angle);
  const moonY = orbit.y + orbit.radius * Math.sin(angle);
  moonDisc(ctx, moonX, moonY, 17, Math.PI / 2);
  circle(ctx, moonX, moonY, 21, null, '#f2cbad', 1);
  textAt(ctx, 'Moon', moonX, moonY + (moonY > 300 ? -34 : 34), '#fbdec8', 15, 'center');

  const phase = phaseNames[moonPhaseIndex(day)];
  moonDisc(ctx, 570, 206, 94, angle, '#0a1018');
  textAt(ctx, phase, 570, 339, '#fff1e9', 22, 'center');
  textAt(ctx, 'Southern Hemisphere view', 570, 370, '#d6cbe0', 14, 'center', 500);
}

// Crop the disc from the Earth panel of a full-resolution 720 × 420 scene.
function drawEarthView(source, target) {
  const scale = source.width / 720;
  target.getContext('2d').drawImage(source, 460 * scale, 96 * scale, 220 * scale, 220 * scale,
    0, 0, target.width, target.height);
}

// Restore the unrounded model value on in-tab navigation only.
let lastMoonDay = 0;
function setupMoon(previewDay = lastMoonDay) {
  const ctx = sceneContext();
  const controls = $('#controls');
  controls.innerHTML = `
    <h2 id="controls-title">Controls</h2>
    <div class="moon-live" aria-hidden="true">
      <canvas width="160" height="160"></canvas>
      <div><strong></strong><p></p></div>
    </div>
    <div class="control">
      <label for="moon-day">Days since new Moon</label>
      <input type="range" min="0" max="29.5" step="0.1" value="0" id="moon-day" aria-describedby="moon-view">
    </div>
    <div class="control">
      <label for="choose-phase">Jump to a phase</label>
      <select id="choose-phase" aria-describedby="moon-view">
        <option value="">Choose a phase</option>
        ${phaseNames.map((name, index) => `<option value="${index}">${name}</option>`).join('')}
      </select>
    </div>
    <div class="control-rows">
      <button class="button" type="button" id="moon-play">Play orbit</button>
      <button class="button" type="button" id="moon-reset">Reset</button>
    </div>
    <p class="hint">Move the slider and compare the Moon’s position with its appearance from Earth.</p>
    <span hidden id="moon-view"></span>
    <p class="sr-only" id="moon-status" role="status"></p>`;
  const slider = $('#moon-day');
  const select = $('#choose-phase');
  const play = $('#moon-play');
  const status = $('#moon-status');
  const view = $('#moon-view');
  const live = $('.moon-live');
  const marker = $('#step-moon');
  const orbit = $('#step-orbit');
  const disc = $('canvas', live);
  const phaseLabel = $('strong', live);
  const reading = $('p', live);
  const earth = live.cloneNode(true);
  earth.className = 'moon-earth';
  const earthDiscView = $('canvas', earth);
  earthDiscView.width = earthDiscView.height = 440;
  const earthLabel = $('p', earth);
  $('strong', earth).textContent = 'View from Earth';
  $('.stage').after(earth);
  let previousPhase;
  let day = previewDay;
  let frame = 0;
  let startedAt = null;
  let initialDay = 0;

  function render() {
    const angle = moonAngle(day);
    const index = moonPhaseIndex(day);
    const phase = phaseNames[index];
    const illuminated = moonIllumination(day);
    const x = -42 * Math.cos(angle);
    marker.setAttribute('transform', `translate(${158 + x} ${55 + 42 * Math.sin(angle)})`);
    marker.lastElementChild.setAttribute('x', x < -1 ? -28 : 28);
    orbit.setAttribute('aria-label', phase + '. ' + moonGeometry(day));
    slider.value = day.toFixed(1);
    const side = moonBrightSide(index);
    const description = `${phase}. ${illuminated} illuminated. Bright area in the Southern Hemisphere view: ${side}. ${moonGeometry(day)}`;
    slider.setAttribute('aria-valuetext', `Day ${day.toFixed(1)} of ${lunarMonth}`);
    if (view.textContent !== description) view.textContent = description;
    select.value = String(index);
    if (previousPhase !== index) {
      previousPhase = index;
      controls.dispatchEvent(new Event('phasechange'));
    }
    writeMeasures([['Moon phase', phase], ['Lit portion seen from Earth', illuminated], ['Bright area in this view', side], ['Cycle day', day.toFixed(1)]], {day}, description);
    ctx.canvas.moonDay = day;
    updateMoonTrial(day, labCaptures.get('moon-phases')?.pair || []);
    drawMoonScene(ctx, day);
    drawEarthView(ctx.canvas, disc);
    drawEarthView(ctx.canvas, earthDiscView);
    phaseLabel.textContent = phase;
    reading.textContent = `${illuminated} lit · ${side} · Day ${day.toFixed(1)}`;
    earthLabel.textContent = phase + ' · Southern Hemisphere view';
    return description;
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    startedAt = null;
    play.textContent = reducedMotion.matches ? 'Next phase' : 'Play orbit';
  }

  function animate(now) {
    if (startedAt === null) startedAt = now;
    day = (initialDay + (now - startedAt) * lunarMonth / 14000) % lunarMonth;
    render();
    frame = requestAnimationFrame(animate);
  }

  sceneGesture([104, 77, 270, 270], 'Drag the Moon around Earth, or use the day slider.', (x, y, start) => {
    if (start && Math.abs(Math.hypot(x - 239, y - 213) - 118) > 36) return false;
    stop();
    if (start) status.textContent = '';
    const angle = Math.atan2(y - 213, 239 - x);
    day = Math.round(((angle / (2 * Math.PI) + 1) % 1) * lunarMonth * 10) / 10;
    render();
  });
  slider.addEventListener('input', () => {
    stop();
    day = Number(slider.value);
    status.textContent = render();
  });
  select.addEventListener('change', () => {
    if (select.value === '') return;
    stop();
    day = Number(select.value) * lunarMonth / 8;
    status.textContent = render();
  });
  play.addEventListener('click', () => {
    if (reducedMotion.matches) {
      const nextPhase = (moonPhaseIndex(day) + 1) % 8;
      day = nextPhase * lunarMonth / 8;
      status.textContent = render();
    } else if (frame) {
      stop();
      status.textContent = render();
    } else {
      initialDay = day;
      status.textContent = '';
      play.textContent = 'Pause orbit';
      frame = requestAnimationFrame(animate);
    }
  });
  $('#moon-reset').addEventListener('click', () => {
    stop();
    day = 0;
    status.textContent = render();
  });
  const orbitImages = [photo, solarPhoto, expansionAssets.earth];
  for (const image of orbitImages) image.addEventListener('load', render);
  reducedMotion.addEventListener('change', stop);
  stop();
  render();
  return () => {
    stop();
    lastMoonDay = day;
    for (const image of orbitImages) image.removeEventListener('load', render);
    reducedMotion.removeEventListener('change', stop);
  };
}

// Use the same model orientation as drawMoonScene. Keep the saved days at full precision.
function moonPairOrbit(pair) {
  const points = pair.map(({day}) => ({
    x: 175 - 58 * Math.cos(moonAngle(day)),
    y: 83 + 58 * Math.sin(moonAngle(day))
  }));
  const close = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y) < 28;
  const markers = points.map(({x, y}, i) => {
    // Offset the labels for near-coincident trials while retaining both exact positions.
    const direction = points[0].x <= points[1].x ? 1 : -1;
    const labelX = close ? x + direction * (i ? 20 : -20) : x;
    return `<line x1="${x}" y1="${y}" x2="${labelX}" y2="${y}" stroke="currentColor"/>
      <circle cx="${x}" cy="${y}" r="3" fill="currentColor"/>
      <circle cx="${labelX}" cy="${y}" r="13" fill="white" stroke="currentColor"/>
      <text x="${labelX}" y="${y+5}" font-weight="bold">${i ? 'B' : 'A'}</text>`;
  }).join('');
  const figure = document.createElement('figure');
  figure.className = 'pair-orbit';
  figure.innerHTML = `<svg viewBox="0 0 270 166" role="img" text-anchor="middle" font-size="15" fill="currentColor">
    <circle cx="28" cy="83" r="20" fill="#f5d28e" stroke="currentColor"/>
    <text x="28" y="88">Sun</text>
    <path d="M52 83h24m-6-5 6 5-6 5" stroke="currentColor" stroke-width="2" fill="none"/>
    <circle cx="175" cy="83" r="58" stroke="currentColor" stroke-dasharray="4 4" fill="none"/>
    <circle cx="175" cy="83" r="25" stroke="currentColor" fill="#d8e9df"/>
    <text x="175" y="88">Earth</text>${markers}</svg>`;
  figure.firstElementChild.setAttribute('aria-label', pair.map(({day}, i) =>
    (i ? 'B. ' : 'A. ') + moonGeometry(day)).join(' '));
  return figure;
}
