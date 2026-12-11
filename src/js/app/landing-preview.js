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
    intro: 'Lengthen the string, then press play. Watch how long the bob takes to come back.',
    label: 'String length', min: .25, max: 1.25, step: .05, value: .65,
    reading: value => value.toFixed(2) + ' m', caption: value => 'Swing period · ' + swingPeriod(value).toFixed(2) + ' s',
    thumbnail: instrumentCards.pendulum, play: 'pendulum'
  }
};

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
    ctx.beginPath();
    ctx.arc(cx, 32, reach, Math.PI / 2 - .1745, Math.PI / 2 + .1745);
    ctx.strokeStyle = '#e4cfa085';
    ctx.stroke();
    line(ctx, cx - 62, 27, cx + 62, 27, '#a2abae', 3);
    line(ctx, cx, 32, x, y, '#eff0dd', 2);
    circle(ctx, cx, 32, 5, '#ecd49c');
    const brass = ctx.createRadialGradient(x - 6, y - 7, 1, x, y, 16);
    brass.addColorStop(0, '#ffefcc');
    brass.addColorStop(.45, '#e1b879');
    brass.addColorStop(1, '#8c623d');
    circle(ctx, x, y, 16, brass);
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
  const buttons = document.querySelectorAll('[data-preview]');
  let mode = 'moon', elapsed = 0, frame = 0;
  let preview = landingPreviews[mode];
  const values = {};

  function draw() {
    const value = Number(range.value);
    const reading = preview.reading(value), caption = preview.caption(value);
    $('#hero-reading').textContent = reading;
    $('#hero-caption').textContent = caption;
    range.setAttribute('aria-valuetext', reading + ', ' + caption);
    drawLandingInstrument(ctx, mode, value, elapsed);
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    play.dataset.playing = 'false';
    if (preview.play) play.setAttribute('aria-label', 'Play ' + preview.play);
  }

  function select(next) {
    values[mode] = Number(range.value);
    stop();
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
    $('.preview-thumb', button).style.backgroundImage = 'url("' + landingPreviews[button.dataset.preview].thumbnail.src + '")';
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
        drawLandingInstrument(ctx, mode, Number(range.value), elapsed);
      }
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
  });
  range.addEventListener('input', () => { stop(); elapsed = 0; draw(); });
  open.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    stop();
    pendingPreview = {id: preview.id, value: Number(range.value)};
  });
  new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) stop(); }).observe($('.observatory'));
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  watchImages([photo, cellImages.plant], draw);
  select('moon');
}
