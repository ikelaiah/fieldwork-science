// Keep student work in memory only. Never put observations in URLs or browser storage.
const labCaptures = new Map();

function setupStepGuide() {
  const guide = $('#step-guide');
  const actions = $('.compare-actions');
  const steps = Array.from(document.querySelectorAll('#lab-steps li'), item => item.textContent);
  const mobile = matchMedia('(max-width: 800px)');
  let current = 0;
  function showStep(index) {
    current = index;
    $('#step-text').textContent = `Step ${index + 1} of ${steps.length} · ${steps[index]}`;
    $('#previous-step').disabled = index === 0;
    $('#next-step').disabled = index === steps.length - 1;
  }
  function layout() {
    guide.hidden = !mobile.matches || !steps.length;
    (guide.hidden ? $('.comparison .compare-head') : guide).append(actions);
    $('#go-steps').setAttribute('aria-controls', guide.hidden ? 'lab-steps' : 'step-guide');
  }
  $('#previous-step').onclick = () => showStep(current - 1);
  $('#next-step').onclick = () => showStep(current + 1);
  $('#view-pair').onclick = () => {
    $('#comparison-result').focus({preventScroll:true});
    $('#comparison-result').scrollIntoView({block:'start'});
  };
  $('#view-model').onclick = () => {
    $('#scene').scrollIntoView({block:'center'});
    $('#readouts').focus({preventScroll:true});
  };
  if (steps.length) showStep(0);
  layout();
  mobile.addEventListener('change', layout);
  return () => mobile.removeEventListener('change', layout);
}

function setupComparison(id) {
  const result = $('#comparison-result');
  const capture = $('#capture');
  const clear = $('#clear-captures');
  const status = $('#capture-status');
  const undo = $('#undo-captures');
  const state = labCaptures.get(id) || {pair: [], previous: null};
  labCaptures.set(id, state);
  const observations = state.pair;

  function takeObservation() {
    const picture = document.createElement('canvas');
    picture.width = 720;
    picture.height = 420;
    picture.getContext('2d').drawImage($('#scene'), 0, 0, 720, 420);
    picture.setAttribute('aria-hidden', 'true');
    const readings = new Map(Array.from($('#readouts').children, item =>
      [item.firstElementChild.textContent, item.lastElementChild.textContent]));
    const settings = [];
    for (const control of $('#controls').querySelectorAll('input, select')) {
      if (!control.labels?.length || control.closest('[hidden]') || control.type === 'hidden') continue;
      const label = control.labels[0].cloneNode(true);
      label.querySelectorAll('output,input,select').forEach(child=>child.remove());
      const output = control.labels[0].querySelector('output');
      let value = control.getAttribute('aria-valuetext') || output?.textContent.trim() || control.value;
      if (control.tagName === 'SELECT') value = control.selectedOptions[0]?.textContent || '—';
      if (control.type === 'checkbox') value = control.checked ? 'On' : 'Off';
      settings.push(label.textContent.trim() + ' · ' + value);
    }
    for (const button of $('#controls').querySelectorAll('button[aria-pressed=true]')) settings.push(button.textContent.trim());
    return {picture, readings, settings, description: $('#scene-text').textContent};
  }

  function display() {
    for (const canvas of result.querySelectorAll('canvas')) canvas.remove();
    result.replaceChildren();
    capture.textContent = ['Capture A', 'Capture B', 'Replace B'][observations.length];
    clear.hidden = !observations.length;
    undo.hidden = !state.previous;
    $('#view-pair').hidden = !observations.length;
    if (!observations.length) return;
    const gallery = document.createElement('div');
    gallery.className = 'capture-gallery';
    const table = document.createElement('table');
    table.className = 'capture-table';
    table.setAttribute('aria-label', 'Captured readings');
    const header = table.createTHead().insertRow();
    for (const title of ['Reading', ...observations.map((_, i) => i ? 'B' : 'A')]) {
      const th = document.createElement('th');
      th.scope = 'col';
      th.textContent = title;
      header.append(th);
    }
    observations.forEach((observation, i) => {
      const figure = document.createElement('figure');
      const caption = document.createElement('figcaption');
      caption.textContent = i ? 'Observation B' : 'Observation A';
      const zoom = document.createElement('button');
      zoom.type = 'button';
      zoom.className = 'zoom-capture';
      zoom.setAttribute('aria-haspopup', 'dialog');
      zoom.setAttribute('aria-label', 'Enlarge ' + caption.textContent);
      zoom.append(observation.picture, 'Enlarge');
      zoom.onclick = () => {
        const dialog = $('#enlarged');
        $('#enlarged-title').textContent = caption.textContent;
        const canvas = $('canvas', dialog);
        canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
        canvas.getContext('2d').drawImage(observation.picture, 0, 0);
        canvas.setAttribute('aria-label', observation.description || caption.textContent);
        dialog.showModal();
      };
      figure.append(zoom, caption);
      if (observation.description) {
        const details = document.createElement('details');
        const summary = document.createElement('summary');
        summary.textContent = i ? 'Scene B in words' : 'Scene A in words';
        details.append(summary, observation.description);
        figure.append(details);
      }
      if (observation.settings.length) {
        const details = document.createElement('details');
        const summary = document.createElement('summary');
        summary.textContent = i ? 'Settings B' : 'Settings A';
        const list = document.createElement('ul');
        for (const setting of observation.settings) {
          const item = document.createElement('li');
          item.textContent = setting;
          list.append(item);
        }
        details.append(summary, list);
        figure.append(details);
      }
      gallery.append(figure);
    });
    const body = table.createTBody();
    const labels = new Set(observations.flatMap(o => [...o.readings.keys()]));
    for (const label of labels) {
      const row = body.insertRow();
      const th = document.createElement('th');
      th.scope = 'row';
      th.textContent = label;
      row.append(th);
      for (const observation of observations) row.insertCell().textContent = observation.readings.get(label) ?? '—';
      if (observations.length === 2 && observations[0].readings.get(label) !== observations[1].readings.get(label)) row.className = 'changed';
    }
    result.append(gallery, table);
  }

  capture.addEventListener('click', () => {
    const index = observations.length ? 1 : 0;
    state.previous = observations.length === 2 ? observations.slice() : null;
    observations[index] = takeObservation();
    display();
    status.textContent = index ? 'Observation B captured. Compare the readings below.' : 'Observation A captured. Change the experiment, then capture B.';
  });
  clear.addEventListener('click', () => {
    state.previous = observations.splice(0);
    display();
    undo.focus();
    status.textContent = 'Observations cleared. Undo available.';
  });
  undo.addEventListener('click', () => {
    observations.splice(0, observations.length, ...state.previous);
    state.previous = null;
    display();
    capture.focus();
    status.textContent = 'Previous observations restored.';
  });
  display();
}
