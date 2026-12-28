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

// Saved trials always remain available, even outside the suggested investigation.
function comparisonHint(id, pair) {
  const [a, b] = pair;
  if (!a) return null;
  if (id === 'moon-phases') {
    const phases = ['First quarter', 'Last quarter'];
    const slot = pair.findIndex((item, i) => item.readings.get('Moon phase') !== phases[i]);
    if (slot !== -1) {
      const letter = slot ? 'B' : 'A';
      const same = b && a.readings.get('Moon phase') === b.readings.get('Moon phase');
      return {slot, phase: phases[slot], message:
        (same ? 'Both captures show the same phase. ' : '') +
        `For this investigation, use ${phases[slot]} for ${letter}, then select Replace ${letter}.`};
    }
  }
  if (b && a.readings.size && a.readings.size === b.readings.size &&
      [...a.readings].every(([key, value]) => b.readings.get(key) === value) &&
      a.settings.length === b.settings.length && a.settings.every((value, i) => value === b.settings[i])) {
    return {message: 'Both trials have the same settings and readings. To change B, adjust a variable and choose Edit captures, then Replace B. Keep the pair if you meant to repeat the trial.'};
  }
  return null;
}

function stepWithStatus(step, state, currentPhase) {
  const notes = [];
  for (const [index, letter] of ['A', 'B'].entries()) {
    if (!state.pair[index] || !new RegExp('\\b[Cc]apture ' + letter + '\\b').test(step)) continue;
    if (state.hint?.slot === index) {
      const phase = state.hint.phase;
      const action = currentPhase === phase ? 'Choose Replace ' + letter
        : 'Select ' + phase + ', then Replace ' + letter;
      return step.replace('Select ' + phase + ', then Capture ' + letter, action);
    }
    notes.push(letter + ' saved');
  }
  return [step, ...notes].join(' · ');
}

// Suggestions guide the next save without preventing exploratory observations.
function moonCaptureTarget(state) {
  const slot = state.hint?.slot ?? state.pair.length;
  if (slot > 1) return null;
  return {slot, phase: slot === 0 ? 'First quarter' : 'Last quarter'};
}

// The highlighted button and keyboard destination follow the same guided sequence.
function moonCaptureAction(state, currentPhase) {
  const target = moonCaptureTarget(state);
  if (!target) return 'view-pair';
  if (target.phase !== currentPhase) return 'suggest-phase';
  return target.slot === 0 && state.pair.length ? 'replace-a' : 'capture';
}

function moonGuideStep(state) {
  return moonCaptureTarget(state)?.slot ?? 2;
}

function setupStepGuide(state) {
  const items = Array.from(document.querySelectorAll('#lab-steps li'));
  const steps = items.map(item => item.textContent);
  const preview = $('#step-preview');
  let browsing = null;
  function showStep(index) {
    // A preview never advances the saved investigation or its capture target.
    state.step = preview ? moonGuideStep(state) : index;
    browsing = index === state.step ? null : index;
    if (preview) {
      preview.hidden = browsing === null;
      $('p', preview).textContent = preview.hidden ? '' : `Preview step ${index + 1} · ${steps[index]}`;
    }
    const phase = preview && phaseNames[$('#choose-phase').value];
    items.forEach((item, i) => {
      item.textContent = stepWithStatus(steps[i], state, phase);
      if (i === state.step) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });
    const prefix = browsing === null ? 'Step' : 'Current step';
    let instruction = items[state.step].textContent;
    const target = preview && moonCaptureTarget(state);
    if (target && phase === target.phase) {
      const letter = target.slot ? 'B' : 'A';
      const action = state.pair[target.slot] ? 'Replace' : 'Capture';
      instruction = `${phase} selected. ${action} ${letter}. ` +
        (target.slot ? 'Sketch one similarity and one difference.' : 'Record the lit percentage and the bright side.');
    }
    $('#step-text').textContent = `${prefix} ${state.step + 1} of ${steps.length} · ${instruction}`;
    $('#previous-step').disabled = index === 0;
    $('#next-step').disabled = index === steps.length - 1;
  }
  function returnToStep() {
    const action = $('#choose-phase') && $('.compare-actions .primary');
    // Return from manual browsing to the guided action named in the shortcut.
    if (action) showStep(moonGuideStep(state));
    (action || $('#step-text')).focus({preventScroll:true});
    $('#step-guide').scrollIntoView({block:'start'});
  }
  $('#go-steps').onclick = () => {
    if (preview && !moonCaptureTarget(state)) {
      showStep(moonGuideStep(state));
      viewCaptures();
    } else returnToStep();
  };
  if (preview) $('#return-step').onclick = returnToStep;
  function browse(offset) {
    showStep((browsing ?? state.step) + offset);
    if (preview) $('#step-guide').scrollIntoView({block: 'nearest'});
  }
  $('#previous-step').onclick = () => browse(-1);
  $('#next-step').onclick = () => browse(1);
  function viewCaptures() {
    $('#compare-title').focus({preventScroll:true});
    $('.comparison').scrollIntoView({block:'start'});
  }
  $('#view-pair').onclick = viewCaptures;
  $('#view-model').onclick = () => {
    $('#scene').scrollIntoView({block:'center'});
    $('#readouts').focus({preventScroll:true});
  };
  return function refresh(advance, keepPreview = false) {
    if (preview) {
      showStep(keepPreview && browsing !== null ? browsing : moonGuideStep(state));
      return;
    }
    if (advance && state.hint?.slot !== undefined) {
      showStep(state.hint.slot);
    } else {
      showStep(advance && !state.hint ? nextGuideStep(steps, state.step, state.pair.length) : state.step);
    }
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
    $('#pan-hint').hidden = !on;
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
    panel.value = 'earth';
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

function repeatsMoonPhase(pair, phase) {
  return pair.length === 1 && pair[0].readings.get('Moon phase') === phase;
}

function setupComparison(id) {
  const result = $('#comparison-result');
  const capture = $('#capture');
  const clear = $('#clear-captures');
  const status = $('#capture-status');
  const undo = $('#undo-captures');
  const replaceA = $('#replace-a');
  const edit = $('#edit-a');
  const repeat = $('#repeat-b');
  const ownPair = $('#own-pair');
  const question = $('#lab-question');
  const originalQuestion = question.textContent;
  function updateRepeatChoice() {
    if (!repeat || state.pair.length === 2) return;
    const same = repeatsMoonPhase(state.pair, phaseNames[$('#choose-phase').value]);
    capture.hidden = same || (state.hint?.slot === 0 && edit.getAttribute('aria-expanded') !== 'true');
    repeat.hidden = !same || edit.getAttribute('aria-expanded') !== 'true';
  }
  function showEdits(visible) {
    edit.setAttribute('aria-expanded', String(!edit.hidden && visible));
    const complete = state.pair.length === 2;
    const repairA = state.hint?.slot === 0 && primary === replaceA;
    const repairB = state.hint?.slot === 1 && primary === capture;
    replaceA.hidden = !visible && !repairA;
    capture.hidden = complete && !visible && !repairB;
    const controls = [clear.id];
    if (repeat && !complete) controls.push(repeat.id);
    if (!repairA) controls.push(replaceA.id);
    if ((complete && !repairB) || state.hint?.slot === 0 && !complete) controls.push(capture.id);
    edit.setAttribute('aria-controls', controls.join(' '));
    clear.hidden = !visible;
    // Repairs take the first position. Keep optional edits in A, B order.
    if (repairA) {
      viewPair.before(replaceA);
      edit.after(capture);
    } else if (repairB) {
      viewPair.before(capture);
      edit.after(replaceA);
    } else if (complete || state.hint?.slot === 0) {
      edit.after(replaceA, capture);
    }
    if (ownPair) ownPair.hidden = visible || complete || state.hint?.slot !== 0;
    if (repeat) repeat.hidden = true;
    updateRepeatChoice();
  }
  edit.onclick = () => showEdits(edit.getAttribute('aria-expanded') !== 'true');
  const worksheetLink = $('#go-worksheet');
  if (worksheetLink) worksheetLink.onclick = () => {
    $('#worksheet-title').focus({preventScroll:true});
    $('.worksheet').scrollIntoView({block:'start'});
  };
  const state = labCaptures.get(id) || {pair: [], previous: null, step: 0};
  const refreshGuide = setupStepGuide(state);
  $('#suggest-phase').onclick = () => {
    const select = $('#choose-phase');
    const {phase} = moonCaptureTarget(state);
    select.value = String(phaseNames.indexOf(phase));
    select.dispatchEvent(new Event('change', {bubbles:true}));
    const target = primary;
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'center'});
  };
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
    return {picture, readings, settings, day: scene.moonDay, description: $('#scene-text').textContent};
  }

  if ($('#inspect-moon')) {
    $('#inspect-moon').onclick = () => {
      const snapshot = takeObservation();
      inspectDiagram(snapshot.picture, 'Moon snapshot', snapshot.description);
    };
  }

  const suggest = $('#suggest-phase');
  const viewPair = $('#view-pair');
  let primary;
  function highlightAction() {
    let warning = state.hint?.message || '';
    if (id === 'moon-phases') {
      const phase = phaseNames[$('#choose-phase').value];
      if (state.hint?.phase === phase && phase) {
        warning = phase + ' selected. Choose Replace ' + (state.hint.slot ? 'B' : 'A') + '.';
      }
      const target = moonCaptureTarget(state);
      if (!observations.length) {
        capture.textContent = phase === target.phase ? 'Capture A' : `Save ${phase} as A instead`;
      }
      // An independent pair should not require opening Edit A to save B.
      if (state.hint?.slot === 0) ownPair.textContent = `Save ${phase} as B for my own pair`;
      primary = $('#' + moonCaptureAction(state, phase));
      suggest.hidden = primary !== suggest;
      if (!suggest.hidden) suggest.textContent = 'Select ' + target.phase;
      const shortcut = $('#go-steps');
      shortcut.textContent = target ? `Go to step ${target.slot + 1} · ${primary.textContent}` : 'View saved captures';
      shortcut.setAttribute('aria-controls', target ? 'step-guide' : 'comparison-result');
    } else {
      primary = observations.length === 2 ? viewPair : capture;
    }
    $('#comparison-warning').textContent = warning;
    for (const button of [capture, replaceA, suggest, viewPair]) {
      button.classList.toggle('primary', button === primary);
    }
  }
  $('#controls').addEventListener('phasechange', () => {
    highlightAction();
    showEdits(edit.getAttribute('aria-expanded') === 'true');
    refreshGuide(false, true);
  });

  function updateMoonWorksheet() {
    const prompts = moonWorksheetPrompts(observations.length, $('#print-pair').checked, !state.hint);
    for (const question of document.querySelectorAll('.worksheet-notes > p:is(.paper-only, .print-scope)')) {
      question.textContent = prompts.question;
    }
    $('.worksheet-task').textContent = prompts.task;
    $('#collect-b').hidden = observations.length !== 1;
  }
  if (id === 'moon-phases') {
    $('#print-pair').onchange = updateMoonWorksheet;
    $('#collect-b').onclick = () => {
      if (state.hint?.slot === 0) {
        showEdits(false);
        $('#own-pair').focus();
      }
      else $('#go-steps').click();
    };
  }

  function display(advance = false) {
    state.hint = comparisonHint(id, observations);
    refreshGuide(advance);
    const complete = observations.length === 2;
    capture.textContent = ['Capture A', 'Capture B', 'Replace B'][observations.length];
    highlightAction();
    const option = $('#print-pair-option');
    if (option) option.hidden = !complete;
    if (id === 'moon-phases') updateMoonWorksheet();
    if (worksheetLink) {
      worksheetLink.hidden = !observations.length;
      worksheetLink.textContent = complete ? 'Worksheet · Print options for A and B' : 'Worksheet and print options';
    }
    // Keep optional changes in Edit until the requested phase is selected.
    edit.hidden = !observations.length;
    edit.textContent = complete ? 'Edit captures' : 'Edit A';
    if (repeat) updateMoonTrial($('#scene').moonDay, observations);
    if (repeat) {
      question.textContent = complete && !state.hint
        ? 'Why is half the Moon’s disc lit in both positions?' : originalQuestion;
      if (complete || state.hint?.slot === 0) viewPair.after(edit);
      else capture.after(viewPair, edit, replaceA);
    } else if (complete) capture.before(edit);
    else capture.after(edit);
    if (repeat) capture.parentElement.classList.toggle('one-moon-capture', observations.length === 1);
    showEdits(false);
    for (const canvas of result.querySelectorAll('canvas')) canvas.remove();
    result.replaceChildren();
    clear.textContent = complete ? 'Clear pair' : 'Clear A';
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
      if (repeat && complete && title !== 'Reading') {
        const disc = document.createElement('canvas');
        disc.width = disc.height = 120;
        disc.className = 'print-disc';
        disc.setAttribute('aria-hidden', 'true');
        const {day} = observations[title === 'A' ? 0 : 1];
        moonDisc(disc.getContext('2d'), 60, 60, 57, moonAngle(day), '#111', true);
        th.append(disc);
      }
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
      let preview = observation.picture;
      if (id === 'moon-phases') {
        preview = document.createElement('canvas');
        preview.width = preview.height = 440;
        drawEarthView(observation.picture, preview);
        caption.textContent += ' · ' + observation.readings.get('Moon phase');
      }
      zoom.append(preview, 'Enlarge');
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
    if (id === 'moon-phases' && complete) result.append(moonPairOrbit(observations));
    result.append(gallery, table);
    if (repeat && complete && !state.hint) {
      const reflection = document.createElement('p');
      reflection.className = 'pair-reflection';
      reflection.textContent = 'Which side was bright in B? How did it compare with your prediction?';
      result.append(reflection);
    }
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
    display(!replacing || !!state.hint || id === 'moon-phases');
    // After saving, Enter should follow the new action, not repeat or overwrite a trial.
    if (id === 'moon-phases') primary.focus({preventScroll:true});
    else if (replacing) edit.focus();
    else if (capture.hidden) viewPair.focus();
    status.textContent = (replacing ? `${index ? 'B' : 'A'} replaced. ` : '') + summary();
  }
  capture.onclick = () => save(observations.length ? 1 : 0);
  if (ownPair) ownPair.onclick = () => {
    save(1);
    viewPair.focus();
  };
  if (repeat) repeat.onclick = () => save(1);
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
    primary.focus();
    status.textContent = 'Restored. ' + summary();
  });
  display();
  status.textContent = summary();
  return () => observer.disconnect();
}
