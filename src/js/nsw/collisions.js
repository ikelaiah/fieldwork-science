function collisionResult({massA, massB, velocityA, velocityB, mode}) {
  const totalMass = massA + massB;
  const momentum = massA * velocityA + massB * velocityB;
  const restitution = mode === 'elastic' ? 1 : 0;
  const approach = velocityA - velocityB;
  const afterA = (momentum - restitution * massB * approach) / totalMass;
  const afterB = (momentum + restitution * massA * approach) / totalMass;
  return {
    beforeP: momentum,
    afterP: massA * afterA + massB * afterB,
    beforeK: (massA * velocityA ** 2 + massB * velocityB ** 2) / 2,
    afterK: (massA * afterA ** 2 + massB * afterB ** 2) / 2,
    afterA, afterB
  };
}

function collisionTiming(settings) {
  const scale=140; // pixels per model metre
  const gap=settings.gap ?? 290;
  const startA=360-(120+gap)/2,startB=360+(120+gap)/2;
  const impact = gap / (scale * (settings.velocityA - settings.velocityB));
  const contactA = startA + scale * settings.velocityA * impact;
  const contactB = contactA + 120;
  const {afterA, afterB} = collisionResult(settings);
  function timeToEdge(x, velocity) {
    if (velocity > 0) return (651 - x) / (scale * velocity);
    if (velocity < 0) return (69 - x) / (scale * velocity);
    return Infinity;
  }
  const end = impact + Math.min(1.25, timeToEdge(contactA, afterA), timeToEdge(contactB, afterB));
  return {impact, end, scale, startA, startB, contactA, contactB, afterA, afterB};
}

function collisionPositions(settings, progress) {
  const t = collisionTiming(settings);
  const time = progress * t.end;
  if (time < t.impact) return [t.startA + t.scale * settings.velocityA * time, t.startB + t.scale * settings.velocityB * time];
  const elapsed = (time - t.impact) * t.scale;
  return [t.contactA + t.afterA * elapsed, t.contactB + t.afterB * elapsed];
}

function drawCollision(ctx, settings, progress) {
  const [xA, xB] = collisionPositions(settings, progress);
  const timing = collisionTiming(settings);
  const pastCollision = progress * timing.end >= timing.impact;
  const {afterA, afterB} = collisionResult(settings);
  drawLabBackground(ctx, 720, 420);
  drawTrolley(ctx, xA, 272, 120);
  ctx.save();
  ctx.filter = 'hue-rotate(152deg)';
  drawTrolley(ctx, xB, 272, 120);
  ctx.restore();
  roundBox(ctx, 21, 22, 229, 40, 8, '#2b252be7');
  textAt(ctx, pastCollision ? 'After the collision' : 'Before the collision', 35, 43, '#fff5ec', 18);
  for (const [x, label, velocity, colour, y] of [
    [xA, 'A', pastCollision ? afterA : settings.velocityA, '#884e34', 185],
    [xB, 'B', pastCollision ? afterB : settings.velocityB, '#315667', 208]
  ]) {
    roundBox(ctx, x - 51, y - 14, 102, 27, 6, '#fff8efee');
    textAt(ctx, `${label}  ${formatSigned(velocity)} m/s`, x, y, colour, 14, 'center');
    if (Math.abs(velocity) > .005) {
      arrow(ctx, x - Math.sign(velocity) * 17, y - 25, x + Math.sign(velocity) * 26, y - 25, colour, 3.1, 9);
    }
  }
  roundBox(ctx, 242, 346, 236, 38, 8, '#2b252be7');
  textAt(ctx, settings.mode === 'elastic' ? 'Elastic collision' : 'Trolleys stick together', 360, 367, '#fff2ec', 17, 'center');
}

function setupCollisions() {
  const ctx = sceneContext();
  simulationControls(`
    <div class="control"><label for="collision-mode">Collision type</label>
      <select id="collision-mode"><option value="elastic">Elastic</option><option value="stick">Stick together</option></select></div>
    <div class="control-pairs">
      <div class="control"><label for="cart-a-mass">Mass A <output id="cart-a-mass-value"></output></label>
        <input id="cart-a-mass" type="range" min=".5" max="3" step=".5" value="1.5"></div>
      <div class="control"><label for="cart-b-mass">Mass B <output id="cart-b-mass-value"></output></label>
        <input id="cart-b-mass" type="range" min=".5" max="3" step=".5" value="1"></div>
      <div class="control"><label for="cart-a-velocity">Velocity A <output id="cart-a-velocity-value"></output></label>
        <input id="cart-a-velocity" type="range" min=".5" max="2.5" step=".5" value="2"></div>
      <div class="control"><label for="cart-b-velocity">Velocity B <output id="cart-b-velocity-value"></output></label>
        <input id="cart-b-velocity" type="range" min="-2.5" max="0" step=".5" value="0"></div>
    </div>
    <div class="control"><label for="collision-gap">Starting gap <output id="gap-out"></output></label><input id="collision-gap" type="range" min="10" max="290" step="1" value="290"></div><div class="control"><label for="collision-scrub">Replay position</label><input id="collision-scrub" type="range" min="0" max="1000" value="0"></div>
    <div class="control-rows"><button class="button primary" type="button" id="collision-run">Run collision</button>
      <button class="button" type="button" id="collision-reset">Reset</button></div>
    <details class="hint"><summary>Check the calculation</summary><p id="collision-maths"></p></details>
    <p class="feedback" id="collision-result" role="status">Predict the final velocities, then run the collision. Right is positive.</p>`);
  const mode = $('#collision-mode');
  const massA = $('#cart-a-mass');
  const massB = $('#cart-b-mass');
  const velocityA = $('#cart-a-velocity');
  const velocityB = $('#cart-b-velocity');
  const run = $('#collision-run');
  const feedback = $('#collision-result');
  let frame = 0;
  let progress = 0;
  let started;
  const settings = () => ({mode: mode.value, massA: +massA.value, massB: +massB.value, velocityA: +velocityA.value, velocityB: +velocityB.value,gap:+$('#collision-gap').value});

  function render() {
    const current = settings();
    const {beforeP, afterP, beforeK, afterK} = collisionResult(current);
    const timing = collisionTiming(current);
    const after = progress * timing.end >= timing.impact;
    for (const [input, unit] of [[massA, 'kg'], [massB, 'kg'], [velocityA, 'm/s'], [velocityB, 'm/s']]) {
      const value = `${formatSigned(+input.value, 1)} ${unit}`;
      document.getElementById(input.id + '-value').textContent = value;
      input.setAttribute('aria-valuetext', value);
    }
    writeMeasures([
      ['Momentum before', `${formatSigned(beforeP)} kg·m/s`],
      ['Momentum after', after ? `${formatSigned(afterP)} kg·m/s` : '—'],
      ['Kinetic energy before', `${beforeK.toFixed(2)} J`],
      ['Kinetic energy after', after ? `${afterK.toFixed(2)} J` : '—']
    ], {...current, after});
    const afterValues = collisionResult(current);
    $('#collision-maths').textContent = 'Before impact: (' + current.massA + ' × ' + current.velocityA + ') + (' + current.massB + ' × ' + current.velocityB + ') = '
      + formatSigned(beforeP) + ' kg·m/s. ' + (after ? 'After impact: A ' + formatSigned(afterValues.afterA) + ' m/s, B ' + formatSigned(afterValues.afterB)
        + ' m/s. Kinetic energy transferred to other forms: ' + Math.max(0,beforeK-afterK).toFixed(2) + ' J.' : 'Run the collision to compare the final velocities and energy.');
    $('#gap-out').textContent=(current.gap/140).toFixed(2)+' m';
    $('#collision-scrub').value=Math.round(progress*1000);
    $('#collision-gap').setAttribute('aria-valuetext', $('#gap-out').textContent);
    $('#collision-scrub').setAttribute('aria-valuetext', (progress*100).toFixed(1) + '%');
    drawCollision(ctx, current, progress);
    galleryView?.paint(ctx,{...current,progress});
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    run.disabled = false;
  }
  function complete() {
    stop();
    progress = 1;
    const {afterA, afterB} = collisionResult(settings());
    feedback.textContent = `Final velocities: A ${formatSigned(afterA)} m/s, B ${formatSigned(afterB)} m/s.`;
    render();
  }
  function animate(time) {
    if (started === undefined) started = time;
    progress = Math.min(1, (time - started) / (collisionTiming(settings()).end * 1000));
    if (progress === 1) complete();
    else {
      render();
      frame = requestAnimationFrame(animate);
    }
  }
  function prepare() {
    stop();
    progress = 0;
    feedback.textContent = 'Predict the final velocities, then run the collision. Right is positive.';
    render();
  }
  for (const slider of [massA, massB, velocityA, velocityB]) slider.addEventListener('input', prepare);
  mode.addEventListener('change', prepare);
  run.addEventListener('click', () => {
    if (reducedMotion.matches) { complete(); return; }
    started = undefined;
    progress = 0;
    run.disabled = true;
    feedback.textContent = 'Collision replay running…';
    frame = requestAnimationFrame(animate);
  });
  $('#collision-gap').oninput=prepare;
  $('#collision-scrub').oninput=e=>{stop();progress=+e.target.value/1000;render();};
  $('#collision-reset').addEventListener('click', () => {
    mode.value = 'elastic';
    massA.value = '1.5';
    massB.value = '1';
    velocityA.value = '2';
    velocityB.value = '0';
    $('#collision-gap').value=290;
    prepare();
  });
  mountGalleryView('trolley-collisions',render);
  const removeArt = watchImages([trolleyImage, labImage], render);
  render();
  return () => { stop(); removeArt(); };
}
