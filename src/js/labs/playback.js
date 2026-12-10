function addLabPlayback({key, label, duration, restart = false}) {
  const input = $(`#stem-${key}`);
  const controls = $('#controls');
  const reset = $('#stem-reset');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'button primary';
  reset.parentElement.prepend(button);
  let frame = 0;
  let updatingSlider = false;

  function pause() {
    cancelAnimationFrame(frame);
    frame = 0;
    button.textContent = label;
  }

  function syncMotionPreference() {
    pause();
    button.hidden = reducedMotion.matches;
  }

  function setSlider(value) {
    const previous = input.value;
    input.value = value;
    if (input.value === previous) return;
    updatingSlider = true;
    input.dispatchEvent(new Event('input', {bubbles: true}));
    updatingSlider = false;
  }

  button.addEventListener('click', () => {
    if (frame) {
      pause();
      return;
    }

    const min = Number(input.min);
    const max = Number(input.max);
    if (restart || Number(input.value) >= max) setSlider(min);
    const from = Number(input.value);
    const start = performance.now();
    button.textContent = 'Pause';
    function tick(now) {
      const value = Math.min(max, from + (now - start) / duration * (max - min));
      setSlider(value);
      if (value < max) frame = requestAnimationFrame(tick);
      else pause();
    }
    frame = requestAnimationFrame(tick);
  });

  controls.addEventListener('input', () => {
    if (!updatingSlider) pause();
  });
  controls.addEventListener('change', pause);
  for (const action of reset.parentElement.querySelectorAll('[data-action]')) action.addEventListener('click', pause);
  reset.addEventListener('click', pause);
  reducedMotion.addEventListener('change', syncMotionPreference);
  syncMotionPreference();

  return () => {
    pause();
    reducedMotion.removeEventListener('change', syncMotionPreference);
  };
}
