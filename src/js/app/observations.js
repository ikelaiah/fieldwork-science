function setupComparison() {
  const result = $('#comparison-result');
  const capture = $('#capture');
  const clear = $('#clear-captures');
  const status = $('#capture-status');
  const observations = [];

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
    result.replaceChildren();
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
      figure.append(observation.picture, caption);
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
    observations[index] = takeObservation();
    display();
    clear.hidden = false;
    capture.textContent = index ? 'Replace B' : 'Capture B';
    status.textContent = index ? 'Observation B captured. Compare the readings below.' : 'Observation A captured. Change the experiment, then capture B.';
  });
  clear.addEventListener('click', () => {
    observations.length = 0;
    result.replaceChildren();
    capture.textContent = 'Capture A';
    clear.hidden = true;
    capture.focus();
    status.textContent = 'Observations cleared.';
  });
}
