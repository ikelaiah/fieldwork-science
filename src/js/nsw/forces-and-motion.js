function drawLabBackground(ctx, width, height) {
  if (hasImage(labImage)) {
    ctx.drawImage(labImage, 0, 0, width, height);
  } else {
    ctx.fillStyle = '#e1d4c6';
    ctx.fillRect(0, 0, width, height);
    roundBox(ctx, 6, height * .645, width - 12, height * .11, 2, '#c4c4c4', '#4a4848', 2);
  }
}

function drawTrolley(ctx, x, railY, width) {
  const shadow = ctx.createRadialGradient(x, railY, 1, x, railY, width / 2);
  shadow.addColorStop(0, '#2115106e');
  shadow.addColorStop(1, '#21151000');
  oval(ctx, x, railY, width * .52, width * .041, 0, shadow);
  if (hasImage(trolleyImage)) {
    const height = width * trolleyImage.naturalHeight / trolleyImage.naturalWidth;
    ctx.drawImage(trolleyImage, x - width / 2, railY - height + 1, width, height);
  }
}

function forceOverlay(ctx, x, force, side, color, label) {
  const tip = x + side * 80;
  const tail = tip + side * (force ? 14 + force * 5 : 30);
  const y = 214;
  if (force) {
    arrow(ctx, tail, y, tip, y, '#fff8ed', 7, 14);
    arrow(ctx, tail, y, tip, y, color, 3.8, 10);
  }
  const centre = (tip + tail) / 2;
  roundBox(ctx, centre - 42, y - 36, 84, 26, 7, '#fffaf2ec');
  textAt(ctx, `${force} N ${label}`, centre, y - 23, color, 15, 'center');
}

function drawForceScene(ctx, settings, time) {
  const { right, left, mass, speed } = settings;
  const acceleration = (right - left) / mass;
  const displacement = speed * time + .5 * acceleration * time * time;
  const x = 360 + displacement * 5.4;
  const railY = 272;
  drawLabBackground(ctx, 720, 420);
  drawTrolley(ctx, x, railY, 160);

  roundBox(ctx, 20, 19, 143, 47, 9, '#2b2526df');
  textAt(ctx, 'TRIAL TIME', 32, 34, '#f3d9c4', 10, 'left', 780);
  textAt(ctx, `${time.toFixed(2)} s`, 32, 52, '#fff9f0', 17);
  forceOverlay(ctx, x, right, -1, '#8a4426', 'right');
  forceOverlay(ctx, x, left, 1, '#523779', 'left');

  if ($('#force-trace').checked) {
    for (let t = 0; t <= time; t += .5) {
      const position = 360 + (speed * t + .5 * acceleration * t * t) * 5.4;
      line(ctx, position, railY + 7, position, railY + 20, '#332632', 4);
      circle(ctx, position, railY + 20, 3.6, '#ffe8a6', '#463744');
    }
  }
  // Signed velocity is plotted on a fixed time axis, including a zero crossing.
  roundBox(ctx, 483, 15, 219, 121, 8, '#242733ed');
  textAt(ctx, 'Velocity (m/s)', 495, 32, '#fff8ea', 14);
  const range = Math.max(5, Math.ceil(Math.max(Math.abs(speed), Math.abs(speed + 2 * acceleration)) / 5) * 5);
  const gx = t => 527 + 157 * t / 2;
  const gy = v => 77 - 30 * v / range;
  for (const v of [-range, 0, range]) {
    line(ctx, gx(0), gy(v), gx(2), gy(v), v ? '#77808670' : '#b7b2bd', 1);
    textAt(ctx, String(v), 519, gy(v), '#e5e6e4', 11, 'right');
  }
  textAt(ctx, '0 s', gx(0), 123, '#e5e6e4', 11, 'center');
  textAt(ctx, '2 s', gx(2), 123, '#e5e6e4', 11, 'center');
  line(ctx, gx(0), gy(speed), gx(time), gy(speed + acceleration*time), '#a7edda', 2.6);
  circle(ctx, gx(time), gy(speed + acceleration*time), 3.7, '#ffe4a0');
  const net = right - left;
  roundBox(ctx, 235, 341, 250, 52, 9, '#2b2526df');
  const netLabel = net ? `${Math.abs(net)} N ${net > 0 ? 'right' : 'left'}` : '0 N · balanced';
  textAt(ctx, `Net force: ${netLabel}`, 360, 367, '#fff9f0', 18, 'center');
}

function setupForces() {
  const ctx = sceneContext();
  $('#controls').innerHTML = `
    <h2 id="controls-title">Controls</h2>
    <div class="control"><label for="push-right">Push to the right <output id="right-value" for="push-right">6 N</output></label><input type="range" id="push-right" min="0" max="12" value="6"></div>
    <div class="control"><label for="push-left">Push to the left <output id="left-value" for="push-left">2 N</output></label><input type="range" id="push-left" min="0" max="12" value="2"></div>
    <div class="control"><label for="cart-mass">Trolley mass <output id="mass-value" for="cart-mass">2 kg</output></label><input type="range" id="cart-mass" min="1" max="5" value="2"></div>
    <div class="control"><label for="start-speed">Starting motion</label><select id="start-speed"><option value="0">At rest</option><option value="3">Moving right at 3 m/s</option><option value="-3">Moving left at 3 m/s</option></select></div>
    <div class="control-rows"><button class="button primary" type="button" id="force-run">Run 2-second trial</button><button class="button" type="button" id="force-reset">Reset</button></div>
    <div class="control"><label for="force-time">Inspect trial time <output id="force-time-value"></output></label>
      <input type="range" id="force-time" min="0" max="2" step=".05" value="0"></div>
    <label class="check-label"><input type="checkbox" id="force-trace"> Mark position every 0.5 s</label>
    <p class="feedback" id="force-result" role="status">Set the pushes, then run the trolley to see what happens.</p>`;
  const rightInput = $('#push-right');
  const leftInput = $('#push-left');
  const massInput = $('#cart-mass');
  const speedInput = $('#start-speed');
  const run = $('#force-run');
  const feedback = $('#force-result');
  let frame = 0;
  let startedAt = null;
  let time = 0;

  function settings() {
    return {
      right: Number(rightInput.value), left: Number(leftInput.value),
      mass: Number(massInput.value), speed: Number(speedInput.value)
    };
  }

  function directional(value, unit) {
    const magnitude = workNumber(Math.abs(value));
    return magnitude === '0' ? `0 ${unit}` :
      `${magnitude} ${unit} ${value > 0 ? 'right' : 'left'}`;
  }

  function render() {
    const current = settings();
    const net = current.right - current.left;
    const acceleration = net / current.mass;
    const velocity = current.speed + acceleration * time;
    const displacement = current.speed * time + .5 * acceleration * time * time;
    $('#right-value').textContent = `${current.right} N`;
    $('#left-value').textContent = `${current.left} N`;
    $('#mass-value').textContent = `${current.mass} kg`;
    writeMeasures([
      ['Time', `${time.toFixed(2)} s`], ['Net force', directional(net, 'N')],
      ['Acceleration', directional(acceleration, 'm/s²')], ['Velocity', directional(velocity, 'm/s')],
      ['Displacement', directional(displacement, 'm')]
    ], {...current, time}, `Two opposing arrows. Left push ${current.left} N, right push ${current.right} N. Trolley mass ${current.mass} kg.`);
    $('#force-time').value = time;
    $('#force-time-value').textContent = time.toFixed(2) + ' s';
    $('#force-time').setAttribute('aria-valuetext', time.toFixed(2) + ' seconds');
    $('#push-right').setAttribute('aria-valuetext', current.right + ' newtons');
    $('#push-left').setAttribute('aria-valuetext', current.left + ' newtons');
    $('#cart-mass').setAttribute('aria-valuetext', current.mass + ' kilograms');
    drawForceScene(ctx, current, time);
    return directional(velocity, 'm/s');
  }

  function complete() {
    const velocity = render();
    run.disabled = false;
    run.textContent = 'Run again';
    const current = settings();
    const balanced = current.right === current.left;
    feedback.textContent = balanced
      ? `The pushes were balanced. The velocity stayed at ${velocity}.`
      : `After 2 seconds, the trolley’s velocity is ${velocity}.`;
  }

  function animate(now) {
    if (startedAt === null) startedAt = now;
    time = Math.min(2, (now - startedAt) / 1000);
    if (time === 2) {
      frame = 0;
      complete();
    } else {
      render();
      frame = requestAnimationFrame(animate);
    }
  }

  function returnToStart() {
    cancelAnimationFrame(frame);
    frame = 0;
    time = 0;
    run.disabled = false;
    run.textContent = 'Run 2-second trial';
    feedback.textContent = 'Set the pushes, then run the trolley to see what happens.';
    render();
  }

  for (const input of [rightInput, leftInput, massInput]) input.addEventListener('input', returnToStart);
  $('#force-time').addEventListener('input', event => {
    cancelAnimationFrame(frame);
    frame = 0;
    time = +event.target.value;
    run.disabled = false;
    run.textContent = 'Run 2-second trial';
    feedback.textContent = 'Inspecting the trolley at ' + time.toFixed(2) + ' seconds.';
    render();
  });
  $('#force-trace').addEventListener('change', render);
  speedInput.addEventListener('change', returnToStart);
  $('#force-reset').addEventListener('click', () => {
    rightInput.value = '6';
    leftInput.value = '2';
    massInput.value = '2';
    speedInput.value = '0';
    $('#force-trace').checked = false;
    returnToStart();
  });
  run.addEventListener('click', () => {
    if (reducedMotion.matches) {
      time = 2;
      complete();
    } else {
      run.disabled = true;
      feedback.textContent = 'Trial running…';
      startedAt = null;
      frame = requestAnimationFrame(animate);
    }
  });
  const redraw = () => render();
  labImage.addEventListener('load', redraw);
  trolleyImage.addEventListener('load', redraw);
  render();
  return () => {
    cancelAnimationFrame(frame);
    labImage.removeEventListener('load', redraw);
    trolleyImage.removeEventListener('load', redraw);
  };
}
