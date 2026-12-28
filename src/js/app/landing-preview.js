let pendingPreview = null;

const landingPreviews = {
  moon: {
    id: 'moon-phases', subject: 'Astronomy / Moon phases', title: ['Where did the', 'Moon go?'],
    intro: 'Slide through a lunar month and watch sunlight trace the Moon’s surface.',
    label: 'Days since new Moon', min: 0, max: lunarMonth, step: .1, value: 11,
    reading: value => value.toFixed(1) + ' days',
    caption: value => phaseNames[moonPhaseIndex(value)] + ' · ' + Math.round(50 * (1 - Math.cos(moonAngle(value)))) + '% lit',
    thumbnail: photo, play: 'lunar cycle'
  },
  cells: {
    id: 'virtual-microscope', subject: 'Biology / Microscopy', title: ['Look inside', 'a leaf.'],
    intro: 'Zoom into a real Elodea leaf. Look for the green chloroplasts tucked inside each cell.',
    label: 'Digital zoom', min: 1, max: 2.5, step: .1, value: 1,
    reading: value => value.toFixed(1) + '×', caption: () => 'Elodea leaf · Light micrograph',
    thumbnail: cellImages.plant
  },
  pendulum: {
    id: 'pendulum-data-lab', subject: 'Physics / Periodic motion', title: ['What slows', 'a swing?'],
    intro: 'Lengthen the string, then press play. The blue arc traces the path of the bob’s centre between its two turning points.',
    label: 'String length', min: .25, max: 1.25, step: .05, value: .65,
    reading: value => value.toFixed(2) + ' m', caption: value => 'Swing period · ' + swingPeriod(value).toFixed(2) + ' s',
    thumbnail: instrumentCards.pendulum, play: 'pendulum'
  }
};

function openPendulumPreview(ctx, redraw) {
  const w = 810, h = 405;
  const model = openModel(w,h,0x303b3e,true);
  if (!model) return null;
  const ui = {model,w,h,redraw};
  const rig = rigTools(ui);
  const releaseRoom = setBenchEnvironment(ui,rig,'workshop',0x726457,16,7,
    {brightness:.72,blur:.045});
  const stand = buildPendulumStand(rig);
  const target = [-.23,1.43,0];
  const heading = Math.atan2(1.75-target[0],6.85);
  const radius = Math.hypot(1.75-target[0],6.85);
  let lastOrbit;
  return {
    paint(length,elapsed,orbit) {
      if (orbit !== lastOrbit) {
        const yaw = heading + orbit * degreesToRadians;
        rig.aim([target[0]+radius*Math.sin(yaw),2.28,radius*Math.cos(yaw)],target);
        lastOrbit = orbit;
      }
      stand.swing(length,elapsed);
      ctx.setTransform(ctx.canvas.width/w,0,0,ctx.canvas.height/h,0,0);
      model.draw(ctx);
      stand.drawPath(ctx,length);
    },
    dispose() { releaseRoom(); model.dispose(); }
  };
}

function drawLandingInstrument(ctx, mode, value, elapsed) {
  const cx = 270, cy = 135, radius = 103;
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.clearRect(0, 0, 540, 270);
  if (mode === 'moon') {
    stars(ctx, 540, 270, 105);
    oval(ctx, cx, cy, 232, 73, -.31, null, '#8fa4c55c');
    oval(ctx, cx, cy, 237, 78, -.31, null, '#8294ba24');
  }
  if (mode === 'pendulum') {
    const reach = 168 * value;
    const angle = pendulumAngle(value, elapsed);
    const x = cx + reach * Math.sin(angle), y = 32 + reach * Math.cos(angle);
    line(ctx, cx - 62, 27, cx + 62, 27, '#a2abae', 3);
    line(ctx, cx, 32, x, y, '#eff0dd', 2);
    circle(ctx, cx, 32, 5, '#ecd49c');
    const brass = ctx.createRadialGradient(x - 6, y - 7, 1, x, y, 16);
    brass.addColorStop(0, '#ffefcc');
    brass.addColorStop(.45, '#e1b879');
    brass.addColorStop(1, '#8c623d');
    circle(ctx, x, y, 16, brass);
    drawSideOnPendulumPath(ctx,cx,32,reach);
    return;
  }
  for (let i = 0; i < 120; i++) {
    const angle = i * Math.PI / 60;
    const outer = i % 10 === 0 ? 125 : 120;
    line(ctx, cx + Math.cos(angle)*117, cy + Math.sin(angle)*117,
      cx + Math.cos(angle)*outer, cy + Math.sin(angle)*outer, '#c0cbb561');
  }
  if (mode === 'cells') drawMicrograph(ctx, 'plant', cx, cy, radius, value, false);
  else moonDisc(ctx, cx, cy, radius, moonAngle(value), '#202838');
}

function setupLandingPreview() {
  const range = $('#hero-range'), play = $('#hero-play'), open = $('#hero-open');
  const ctx = $('#hero-art').getContext('2d');
  const orbit = $('#hero-orbit'), orbitControl = $('#hero-orbit-control');
  const buttons = document.querySelectorAll('[data-preview]');
  let mode = 'moon', elapsed = 0, frame = 0;
  let pendulumPreview, visible = false;
  let preview = landingPreviews[mode];
  const values = {};

  function paint() {
    const value = Number(range.value);
    if (mode === 'pendulum' && visible && !catalogue.hidden) {
      if (pendulumPreview === undefined) pendulumPreview = openPendulumPreview(ctx,paint);
      if (pendulumPreview && !labRenderer.getContext().isContextLost()) {
        if (orbitControl.hidden) {
          orbitControl.hidden = false;
          ctx.canvas.classList.add('orbitable');
          ctx.canvas.title = 'Drag horizontally to orbit the pendulum';
        }
        pendulumPreview.paint(value,elapsed,Number(orbit.value));
        return;
      }
    }
    if (!orbitControl.hidden) {
      orbitControl.hidden = true;
      ctx.canvas.classList.remove('orbitable');
      ctx.canvas.removeAttribute('title');
    }
    if (visible) drawLandingInstrument(ctx,mode,value,elapsed);
  }

  function draw() {
    const value = Number(range.value);
    const reading = preview.reading(value), caption = preview.caption(value);
    $('#hero-reading').textContent = reading;
    $('#hero-caption').textContent = caption;
    range.setAttribute('aria-valuetext', reading + ', ' + caption);
    paint();
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    play.dataset.playing = 'false';
    if (preview.play) play.setAttribute('aria-label', 'Play ' + preview.play);
  }

  function select(next) {
    values[mode] = Number(range.value);
    suspend();
    mode = next;
    preview = landingPreviews[mode];
    elapsed = 0;
    $('.observatory').dataset.mode = mode;
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.preview === mode));
    $('#hero-subject').textContent = preview.subject;
    $('#hero-title span').textContent = preview.title[0];
    $('#hero-title em').textContent = preview.title[1];
    $('#hero-intro').textContent = preview.intro;
    $('#hero-label').textContent = preview.label;
    open.hash = preview.id;
    open.setAttribute('aria-label', 'Open full lab: ' + preview.subject.split(' / ')[1]);
    Object.assign(range, {min: preview.min, max: preview.max, step: preview.step, value: values[mode] ?? preview.value});
    play.hidden = !preview.play;
    if (preview.play) play.setAttribute('aria-label', 'Play ' + preview.play);
    draw();
  }

  for (const button of buttons) {
    button.addEventListener('click', () => select(button.dataset.preview));
  }
  play.addEventListener('click', () => {
    if (frame) { stop(); return; }
    play.dataset.playing = 'true';
    play.setAttribute('aria-label', 'Pause ' + preview.play);
    const start = performance.now(), initialDay = Number(range.value), initialElapsed = elapsed;
    function animate(now) {
      const seconds = (now - start) / 1000;
      if (mode === 'moon') {
        const previous = range.value;
        range.value = (initialDay + seconds * 2) % lunarMonth;
        if (range.value !== previous) draw();
      } else {
        elapsed = initialElapsed + seconds;
        paint();
      }
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
  });
  range.addEventListener('input', () => { stop(); elapsed = 0; draw(); });
  orbit.addEventListener('input', paint);
  const dragCamera = horizontalOrbitDrag(orbit,.19,paint);
  ctx.canvas.addEventListener('pointerdown', event => {
    if (orbitControl.hidden || !event.isPrimary || event.button !== 0) return;
    ctx.canvas.setPointerCapture(event.pointerId);
    dragCamera(event.clientX,event.clientY,true);
  });
  ctx.canvas.addEventListener('pointermove', event => {
    if (!orbitControl.hidden && ctx.canvas.hasPointerCapture(event.pointerId)) {
      dragCamera(event.clientX,event.clientY,false);
    }
  });
  open.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    stop();
    pendingPreview = {id: preview.id, value: Number(range.value)};
  });
  function suspend() {
    stop();
    pendulumPreview?.dispose();
    pendulumPreview = undefined;
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) suspend();
    else paint();
  }).observe($('.instrument'));
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  const nearby = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      nearby.unobserve(entry.target);
      if (entry.target === coverImage) {
        coverImage.src = coverImage.dataset.src;
      } else {
        for (const button of buttons) {
          const image = requestImage(landingPreviews[button.dataset.preview].thumbnail);
          $('.preview-thumb', button).style.backgroundImage = `url("${image.src}")`;
        }
      }
    }
  }, {rootMargin: '300px'});
  if (!coverImage.hasAttribute('src')) nearby.observe(coverImage);
  nearby.observe($('.instrument'));
  watchImages([photo, cellImages.plant], draw);
  select('moon');
  return suspend;
}
