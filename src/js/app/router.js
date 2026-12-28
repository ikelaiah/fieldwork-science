const catalogue = $('#catalogue');
const simulation = $('#simulation');
const simContent = $('#sim-content');
let activeExperiment = null;
let cleanupSimulation = null;
let detachComparison;
let lastCard = null;
let focusLibraryAfterClose = false;

function stopTrial() {
  cleanupSimulation?.();
  galleryView?.dispose();
  galleryView = null;
  cleanupSimulation = null;
}

function startTrial(experiment, previewValue) {
  const grid = $('.sim-grid');
  const initialMarkup = grid.innerHTML;
  function setup(value) {
    cleanupSimulation = experiment.setup(value);
    // Sliders expose their own values. Avoid announcing every animation frame.
    for (const output of grid.querySelectorAll('#controls label output')) {
      output.setAttribute('aria-hidden','true');
    }
    $('#review-readings').onclick = () => {
      const details = $('.scene-description');
      if (!details.hidden) details.open = true;
      $('#readouts').focus();
      $('#readouts').scrollIntoView({block:'center'});
    };
    // Some labs only offer a narrower action, such as emptying the flask.
    if (grid.querySelector('#controls button[id$="-reset"]:not([data-partial])')) return;
    const reset = document.createElement('button');
    reset.type = 'button';
    reset.id = 'trial-reset';
    reset.className = 'button';
    reset.textContent = 'Reset trial';
    reset.onclick = () => {
      stopTrial();
      // Rebuild just the experiment. The comparison and its canvases stay intact.
      const guide = $('#step-guide');
      grid.innerHTML = initialMarkup;
      $('#step-guide').replaceWith(guide);
      setup();
      $('#trial-reset').focus();
      $('#capture-status').textContent = 'Trial reset. Captured observations unchanged.';
    };
    $('#controls').append(reset);
  }
  setup(previewValue);
}

function route() {
  if ($('#lesson-guide').open) $('#lesson-guide').close();
  const id = location.hash.slice(1);
  const next = experiments.find(experiment => experiment.id === id) || stemLabs.find(lab => lab.id === id);
  const stem = Boolean(next?.stem || id === 'stem-library');
  const libraryHash = stem ? '#stem-library' : '#nsw-labs';
  const library = $(libraryHash);
  $('#nsw-labs').hidden = stem;
  $('.skip').href = libraryHash;
  $('#stem-library').hidden = !stem;
  $('#nsw-nav').setAttribute('aria-current', stem ? 'false' : 'page');
  $('#stem-nav').setAttribute('aria-current', stem ? 'page' : 'false');
  if (!next) updateCatalogue();
  // Keep only the collection on this history entry. Trial data stays in memory.
  let origin = history.state?.collection;
  if (next && lastCard?.hash === location.hash && !origin) {
    origin = '#' + lastCard.closest('.library').id;
    history.replaceState({...history.state, collection: origin}, '');
  }
  $('.back').href = origin === '#stem-library' || origin === '#nsw-labs' ? origin : libraryHash;
  $('#back-label').textContent = $('.back').hash === '#stem-library' ? 'STEM labs' : 'NSW labs';
  if (next && activeExperiment === next) return;
  stopTrial();
  // A cached picture must not retain its old controls or the rest of the simulation DOM.
  for (const canvas of simContent.querySelectorAll('.capture-gallery canvas')) canvas.remove();
  detachComparison?.();
  detachComparison = null;

  if (next) {
    suspendLandingPreview();
    activeExperiment = next;
    catalogue.hidden = true;
    simulation.hidden = false;
    simulation.dataset.theme = next.theme;
    document.title = `${next.name} — Fieldwork Science`;
    simContent.innerHTML = renderSimulation(next);
    $('#share-lab').addEventListener('click', () => shareLab(next));
    const creditButton = $('[data-image-credits]', simContent);
    if (creditButton) creditButton.addEventListener('click', showImageCredits);
    const previewValue = pendingPreview?.id === id ? pendingPreview.value : undefined;
    pendingPreview = null;
    startTrial(next, previewValue);
    detachComparison = setupComparison(next.id);
    $('#return-controls').onclick = () => {
      const target = $('#choose-phase') || $('#controls-title') || $('#controls');
      if (target.tagName !== 'SELECT') target.tabIndex = -1;
      target.focus({preventScroll:true});
      target.scrollIntoView({block:'center'});
    };
    $('#go-steps').onclick = () => {
      $('#step-text').focus({preventScroll:true});
      $('#step-guide').scrollIntoView({block:'start'});
    };
    $('#print-working')?.addEventListener('click', () => window.print());
    const maths = $('#moon-maths');
    if (maths) maths.onclick = () => {
      const open = maths.getAttribute('aria-expanded') !== 'true';
      maths.setAttribute('aria-expanded', String(open));
      maths.textContent = open ? 'Hide calculation and terms' : 'Show calculation and terms';
    };
    window.scrollTo({top: 0, behavior: 'instant'});
    $('#sim-title').focus({preventScroll: true});
    return;
  }

  const returned = Boolean(activeExperiment);
  activeExperiment = null;
  if (document.fullscreenElement === simulation) document.exitFullscreen().catch(() => {});
  simulation.hidden = true;
  // Release the live trial. Captures belong to the lab for this page session.
  if (returned) simContent.replaceChildren();
  catalogue.hidden = false;
  if (!stem && cardArtPending) drawCardArt();
  document.title = 'Fieldwork Science — NSW Years 4–12 simulations';
  if (returned && (id === 'library' || id === 'featured-lab' || !id) && !focusLibraryAfterClose && !lastCard) {
    $('#hero-open').focus({preventScroll: true});
    $('#featured-lab').scrollIntoView({behavior: 'instant'});
  } else if (returned || focusLibraryAfterClose) {
    const destination = lastCard && !lastCard.closest('[hidden].card') && library.contains(lastCard) ? lastCard : library;
    destination.focus({preventScroll: true});
    // Always show the collection switch for a single match, even if its footer falls below the fold.
    const showSwitch = destination === library || library.querySelectorAll('.card:not([hidden])').length === 1 ||
      destination.getBoundingClientRect().bottom - $('.collection-switch').getBoundingClientRect().top <= innerHeight;
    if (showSwitch) library.scrollIntoView({behavior:'instant', block:'start'});
    else destination.scrollIntoView({behavior:'instant', block:'center'});
    lastCard = null;
    focusLibraryAfterClose = false;
  } else if (id === 'nsw-labs' || id === 'stem-library') {
    library.scrollIntoView();
  }
}

async function shareLab(experiment) {
  const url = new URL(/^https?:$/.test(location.protocol) ? location.href : 'https://ikelaiah.github.io/fieldwork-science/');
  url.search = '';
  url.hash = experiment.id;
  const title = document.title;
  const status = $('#share-status');
  const manual = $('#manual-share');
  status.textContent = 'Shared links open with default settings and no observations.';
  manual.hidden = true;
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({title, url: url.href});
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  if (activeExperiment !== experiment || !status.isConnected) return;
  try {
    await navigator.clipboard.writeText(url.href);
    status.textContent = 'Link copied. Opens with default settings and no observations.';
  } catch {
    if (activeExperiment !== experiment || !manual.isConnected) return;
    manual.hidden = false;
    const input = $('input', manual);
    input.value = url.href;
    input.focus();
    input.select();
  }
}

function showSiteDialog(dialog) {
  const priorParent = dialog.parentElement;
  if (document.fullscreenElement === simulation && priorParent !== simulation) {
    simulation.append(dialog);
    dialog.addEventListener('close', () => priorParent.append(dialog), {once: true});
  }
  dialog.showModal();
  dialog.scrollTop = 0;
}

function showImageCredits() {
  $('#image-credits').open = true;
  showSiteDialog($('#credits'));
  $('#image-credits summary').focus();
}

function setupSiteControls() {
  const fullScreenControl = $('#fullscreen');
  $('#download').href = location.href.split('#')[0];
  for (const button of document.querySelectorAll('[data-about]')) {
    button.addEventListener('click', () => showSiteDialog($('#about')));
  }
  for (const button of [$('#open-credits'), $('#about-credits')]) {
    button.addEventListener('click', () => showSiteDialog($('#credits')));
  }
  for (const dialog of [$('#credits'), $('#about')]) {
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    });
  }
  if (document.fullscreenEnabled && typeof simulation.requestFullscreen === 'function') {
    fullScreenControl.hidden = false;
    fullScreenControl.addEventListener('click', async () => {
      try {
        if (document.fullscreenElement === simulation) await document.exitFullscreen();
        else await simulation.requestFullscreen();
      } catch {
        $('#fullscreen-label').textContent = 'Full screen unavailable';
      }
    });
    document.addEventListener('fullscreenchange', () => {
      $('#fullscreen-label').textContent = document.fullscreenElement === simulation ? 'Exit full screen' : 'Full screen';
    });
  }
  $('.back').addEventListener('click', event => {
    if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) focusLibraryAfterClose = true;
  });
  window.addEventListener('hashchange', route);
}
