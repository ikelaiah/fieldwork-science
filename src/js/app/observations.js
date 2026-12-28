// Keep student work in memory only. Never put observations in URLs or browser storage.
const labCaptures = new Map();

// Some investigations put both captures in one step or have no named captures.
function nextGuideStep(steps, current, count) {
  const target = count === 1 ? /\b[Cc]apture A\b/ : /\b[Cc]apture B\b/;
  const index = steps.findIndex(step => target.test(step));
  if (index < 0 || index < current) return current;
  if (count === 1 && /\b[Cc]apture B\b/.test(steps[index])) return index;
  return Math.min(index + 1, steps.length - 1);
}

function setupStepGuide(state) {
  const guide = $('#step-guide');
  const actions = $('.capture-tools');
  const items = Array.from(document.querySelectorAll('#lab-steps li'));
  const steps = items.map(item => item.textContent);
  const mobile = matchMedia('(max-width: 800px)');
  function showStep(index) {
    state.step = index;
    items.forEach((item, i) => {
      item.textContent = steps[i].replace(/\b[Cc]apture ([AB])\b/g, (instruction, slot) => {
        return state.pair[slot === 'A' ? 0 : 1] ? `[${slot} saved]` : instruction;
      });
      if (i === index) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });
    $('#step-text').textContent = `Step ${index + 1} of ${steps.length} · ${items[index].textContent}`;
    $('#previous-step').disabled = index === 0;
    $('#next-step').disabled = index === steps.length - 1;
  }
  function layout() {
    guide.hidden = !mobile.matches || !steps.length;
    (guide.hidden ? $('.comparison .compare-head') : guide).append(actions);
    $('#go-steps').setAttribute('aria-controls', guide.hidden ? 'lab-steps' : 'step-guide');
  }
  $('#previous-step').onclick = () => showStep(state.step - 1);
  $('#next-step').onclick = () => showStep(state.step + 1);
  $('#view-pair').onclick = () => {
    $('#comparison-result').focus({preventScroll:true});
    $('#comparison-result').scrollIntoView({block:'start'});
  };
  $('#view-model').onclick = () => {
    $('#scene').scrollIntoView({block:'center'});
    $('#readouts').focus({preventScroll:true});
  };
  layout();
  mobile.addEventListener('change', layout);
  return {
    refresh(advance) {
      if (steps.length) showStep(advance ? nextGuideStep(steps, state.step, state.pair.length) : state.step);
    },
    detach() { mobile.removeEventListener('change', layout); }
  };
}

function inspectDiagram(picture, title, description) {
  const dialog = $('#enlarged');
  const canvas = $('canvas', dialog);
  const panel = $('#moon-panel');
  const zoom = $('#magnify');
  const area = $('.zoom-window', dialog);
  $('#enlarged-title').textContent = title;
  $('#zoom-description').textContent = description;
  function setZoom(on) {
    zoom.setAttribute('aria-pressed', String(on));
    area.classList.toggle('magnified', on);
    area.scrollLeft = (area.scrollWidth - area.clientWidth) / 2;
    area.scrollTop = (area.scrollHeight - area.clientHeight) / 2;
  }
  function draw() {
    // Match the divider drawn at x=421 on the 720-unit Moon scene.
    const split = Math.round(picture.width * 421 / 720);
    const left = panel?.value === 'earth' ? split : 0;
    canvas.width = panel?.value === 'orbit' ? split : picture.width - left;
    canvas.height = picture.height;
    area.style.setProperty("--diagram-ratio", canvas.width / canvas.height);
    canvas.getContext('2d').drawImage(picture, -left, 0);
    canvas.setAttribute('aria-label', panel ? panel.selectedOptions[0].textContent : title);
    setZoom(false);
  }
  if (panel) {
    panel.value = 'both';
    panel.onchange = draw;
  }
  zoom.onclick = () => setZoom(!area.classList.contains('magnified'));
  dialog.onclose = () => {
    if (panel) panel.onchange = null;
    zoom.onclick = null;
  };
  draw();
  dialog.showModal();
}

function setupComparison(id) {
  const result = $('#comparison-result');
  const capture = $('#capture');
  const clear = $('#clear-captures');
  const status = $('#capture-status');
  const undo = $('#undo-captures');
  const replaceA = $('#replace-a');
  const state = labCaptures.get(id) || {pair: [], previous: null, step: 0};
  const guide = setupStepGuide(state);
  const syncCapture = () => { replaceA.disabled = capture.disabled; };
  const observer = new MutationObserver(syncCapture);
  observer.observe(capture, {attributes:true, attributeFilter:['disabled']});
  syncCapture();
  labCaptures.set(id, state);
  const observations = state.pair;

  function takeObservation() {
    const picture = document.createElement('canvas');
    const scene = $('#scene');
    // Retain the Moon diagram at its native resolution for the individual views.
    picture.width = id === 'moon-phases' ? scene.width : 720;
    picture.height = id === 'moon-phases' ? scene.height : 420;
    picture.getContext('2d').drawImage(scene, 0, 0, picture.width, picture.height);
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

  if ($('#inspect-moon')) {
    $('#inspect-moon').onclick = () => {
      const snapshot = takeObservation();
      inspectDiagram(snapshot.picture, 'Moon snapshot', snapshot.description);
    };
  }

  function display(advance = false) {
    guide.refresh(advance);
    replaceA.hidden = !observations.length;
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
      zoom.onclick = () => inspectDiagram(observation.picture, caption.textContent, observation.description);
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

  function backup() {
    state.previous = {pair: observations.slice(), step: state.step};
  }
  function summary() {
    return observations.map((item, i) => {
      const phase = item.readings.get('Moon phase');
      const details = phase ? ` · ${phase} · ${item.readings.get('Lit portion seen from Earth')}` : '';
      return (i ? 'B' : 'A') + ' saved' + details;
    }).join(' / ');
  }
  function save(index) {
    if (capture.disabled) return;
    const replacing = !!observations[index];
    if (replacing) backup();
    else state.previous = null;
    observations[index] = takeObservation();
    display(!replacing);
    status.textContent = (replacing ? `${index ? 'B' : 'A'} replaced. ` : '') + summary();
  }
  capture.onclick = () => save(observations.length ? 1 : 0);
  replaceA.onclick = () => save(0);
  clear.addEventListener('click', () => {
    backup();
    observations.length = 0;
    state.step = 0;
    display();
    undo.focus();
    status.textContent = 'Observations cleared. Undo available.';
  });
  undo.addEventListener('click', () => {
    observations.splice(0, observations.length, ...state.previous.pair);
    state.step = state.previous.step;
    state.previous = null;
    display();
    capture.focus();
    status.textContent = 'Restored. ' + summary();
  });
  display();
  status.textContent = summary();
  return () => {
    observer.disconnect();
    guide.detach();
  };
}
