const catalogue = $('#catalogue');
const simulation = $('#simulation');
const simContent = $('#sim-content');
let activeExperiment = null;
let cleanupSimulation = null;
let lastCard = null;
let focusLibraryAfterClose = false;

function route() {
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
  if (stem && !next) prepareStemLibrary();
  $('.back').href = libraryHash;
  if (next && activeExperiment === next) return;
  cleanupSimulation?.();
  galleryView?.dispose();
  galleryView = null;
  cleanupSimulation = null;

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
    cleanupSimulation = next.setup(previewValue);
    $('#print-working')?.addEventListener('click', () => window.print());
    setupComparison();
    window.scrollTo({top: 0, behavior: 'instant'});
    $('#sim-title').focus({preventScroll: true});
    return;
  }

  const returned = Boolean(activeExperiment);
  activeExperiment = null;
  if (document.fullscreenElement === simulation) document.exitFullscreen().catch(() => {});
  simulation.hidden = true;
  catalogue.hidden = false;
  document.title = 'Fieldwork Science — NSW Years 4–12 simulations';
  if (returned && (id === 'library' || id === 'featured-lab' || !id) && !focusLibraryAfterClose && !lastCard) {
    $('#hero-open').focus({preventScroll: true});
    $('#featured-lab').scrollIntoView({behavior: 'instant'});
  } else if (returned || focusLibraryAfterClose) {
    const destination = lastCard && !lastCard.hidden && library.contains(lastCard) ? lastCard : library;
    destination.focus({preventScroll: true});
    library.scrollIntoView({behavior: 'instant'});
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
  status.textContent = '';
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
    status.textContent = 'Link copied';
  } catch {
    if (activeExperiment !== experiment || !manual.isConnected) return;
    manual.hidden = false;
    const input = $('input', manual);
    input.value = url.href;
    input.focus();
    input.select();
  }
}

function showImageCredits() {
  const dialog = $('#credits');
  const priorParent = dialog.parentElement;
  if (document.fullscreenElement === simulation) {
    simulation.append(dialog);
    dialog.addEventListener('close', () => priorParent.append(dialog), {once: true});
  }
  const details = $('#image-credits');
  details.open = true;
  $('#credits').showModal();
  $('summary', details).focus();
}

function setupSiteControls() {
  const fullScreenControl = $('#fullscreen');
  $('#download').href = location.href.split('#')[0];
  $('#open-credits').addEventListener('click', () => $('#credits').showModal());
  $('#credits').addEventListener('click', event => {
    if (event.target !== event.currentTarget) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) event.currentTarget.close();
  });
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
