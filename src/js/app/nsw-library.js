// Keep the guide and simulation as separate links in the same filterable grid item.
function addGuideLink(grid, id) {
  const link = grid.querySelector(`[data-id="${id}"]`);
  if (!link) return;
  const card = document.createElement('article');
  card.className = link.className;
  Object.assign(card.dataset, link.dataset);
  link.className = 'simulation-link';
  link.removeAttribute('data-id');
  const guide = document.createElement('a');
  guide.href = `labs/${id}/`;
  guide.className = 'guide-link';
  guide.textContent = 'Prediction guide';
  guide.setAttribute('aria-label', 'Prediction guide · ' + link.querySelector('h3').textContent);
  link.replaceWith(card);
  card.append(link, guide);
}

const search = $('#search');
const filterBox = $('#filters');
const cardBox = $('#cards');

function secondaryStage(year) {
  if (year >= 7 && year <= 8) return 4;
  if (year >= 9 && year <= 10) return 5;
}

function catalogueYearLabel(year) {
  return year <= 10 ? `Suggested Year ${year}` : `Year ${year}`;
}

function nswStage(experiment) {
  return experiment.stage || secondaryStage(experiment.year) || 6;
}

function syllabusEdition(experiment) {
  if (experiment.year <= 6) return 2024;
  if (experiment.year <= 10) return 2023;
  return experiment.edition;
}

const guideTitles = new Map();
function searchText(text) {
  return text.toLowerCase().replace(/[-‐‑–—]+/g, ' ');
}

function catalogueQuery(query) {
  const stages = [];
  const words = searchText(query).replace(/\bstage\s*(\d+)\b/g, (_, number) => {
    stages.push(Number(number));
    return ' ';
  }).trim().split(/\s+/);
  return experiment => {
    if (stages.some(stage => experiment.stem || stage !== nswStage(experiment))) return false;
    const details = [
      experiment.id, guideTitles.get(experiment.id), experiment.name, experiment.topic,
      experiment.summary, experiment.sourceTopic, experiment.subject,
      experiment.stem ? 'STEM' : 'NSW Year ' + experiment.year,
      experiment.code, experiment.course, experiment.stem ? null : syllabusEdition(experiment), experiment.alternate?.edition,
      experiment.alternate?.code, experiment.keywords, worksheetSearch(experiment.id)
    ].join(' ');
    const text = searchText(details);
    return words.every(word => text.includes(word));
  };
}

let selectedYear = 'all';
let selectedTopic = '';
let selectedCourse = '';
const topicSelect = $('#focus-filter');
const courseSelect = $('#course-filter');

function updateFocusOptions() {
  const previous = selectedTopic;
  const scoped = experiments.filter(e => (selectedYear === 'all' || String(e.year) === selectedYear)
    && (!selectedCourse || e.course === selectedCourse));
  const topics = [...new Set(scoped.map(e => e.topic))].sort((a, b) => a.localeCompare(b, 'en-AU'));
  topicSelect.replaceChildren(new Option('All topics', ''), ...topics.map(topic => new Option(topic, topic)));
  selectedTopic = topics.includes(previous) ? previous : '';
  topicSelect.value = selectedTopic;
}

function updateCourseOptions() {
  const year = Number(selectedYear);
  const wrapper = $('#course-filter-wrap');
  wrapper.hidden = year !== 11 && year !== 12;
  if (wrapper.hidden) {
    courseSelect.value = '';
    return;
  }
  const courses = [...new Set(experiments.filter(e => e.year === year && e.course).map(e => e.course))]
    .sort((a, b) => a.localeCompare(b, 'en-AU'));
  $('#course-filter-label').textContent = `Year ${year} course`;
  courseSelect.replaceChildren(new Option(`All Year ${year} courses`, ''), ...courses.map(course => new Option(course, course)));
  courseSelect.value = selectedCourse;
}

function setUpCatalogue() {
  // Native fragment navigation can refocus the whole section after routing.
  for (const library of document.querySelectorAll('.library')) {
    library.addEventListener('focus', () => $('h2', library).focus({preventScroll: true}));
  }
  const years = [['all', 'All years'], ...[4, 5, 6, 7, 8, 9, 10, 11, 12].map(year => [String(year), `Year ${year}`])];
  for (const guide of document.querySelectorAll('[data-guide]')) {
    guideTitles.set(guide.dataset.guide, guide.querySelector('h3').textContent.trim());
  }
  const yearSelect = $('#year-select');
  for (const [year, label] of years) yearSelect.add(new Option(label, year));
  filterBox.innerHTML = years.map(([year, label]) =>
    `<button class="filter" type="button" data-year="${year}" aria-pressed="false">${label}</button>`
  ).join('');
  cardBox.innerHTML = experiments.map(experiment => {
    const {id, theme, name, topic, summary, year, course, edition, alternate, code} = experiment;
    const subject = course ? `${course} (${edition}${alternate ? ' / ' + alternate.edition : ''})` : topic;
    return `
    <a class="card" href="#${id}" data-id="${id}" data-theme="${theme}">
      <div class="card-art"><canvas width="520" height="288" aria-hidden="true"></canvas></div>
      <span class="year-chip" aria-hidden="true">${catalogueYearLabel(year)}</span>
      <div class="card-body">
        <span class="topic" id="topic-${id}"><span class="sr-only">${catalogueYearLabel(year)} · </span>Stage ${nswStage(experiment)} · ${subject}</span>
        <h3 id="title-${id}">${name}</h3><p id="summary-${id}">${summary}${worksheetLabel(id)}</p>
        <span class="outcome-code" id="outcome-${id}">${alternate ? `HSC 2027 · ${code}<br>HSC 2028 · ${alternate.code}` : code}</span>
        <div class="card-link" aria-hidden="true">Open simulation <span>→</span></div>
      </div>
    </a>`;
  }).join('');
  for (const id of guideTitles.keys()) addGuideLink(cardBox, id);
  filterBox.addEventListener('click', event => {
    const option = event.target.closest('button[data-year]');
    if (!option) return;
    yearSelect.value = option.dataset.year;
    changeYear();
  });
  yearSelect.addEventListener('change', changeYear);
  function changeYear() {
    if (selectedYear !== yearSelect.value) selectedCourse = '';
    selectedYear = yearSelect.value;
    updateCourseOptions();
    updateFocusOptions();
    updateCatalogue();
  }
  courseSelect.addEventListener('change', () => {
    selectedCourse = courseSelect.value;
    updateFocusOptions();
    updateCatalogue();
  });
  topicSelect.addEventListener('change', () => {
    selectedTopic = topicSelect.value;
    updateCatalogue();
  });
  for (const input of [search, $('#stem-search')]) {
    input.addEventListener('input', () => {
      search.value = $('#stem-search').value = input.value;
      updateCatalogue();
    });
  }
  $('#stem-subject').addEventListener('change', updateCatalogue);
  $('#stem-clear').addEventListener('click', () => {
    if (!$('#stem-subject').value) $('#stem-search').value = '';
    $('#stem-subject').value = '';
    resetSearch($('#stem-search'));
  });
  function resetSearch(input) {
    // When a scoped search fails, remove the filters first and keep the question.
    if (!input.value.trim()) search.value = $('#stem-search').value = '';
    updateCatalogue();
    input.focus();
  }
  $('#clear-filters').addEventListener('click', () => {
    if (selectedYear === 'all' && !selectedTopic && !selectedCourse) search.value = '';
    selectedYear = 'all';
    selectedTopic = '';
    selectedCourse = '';
    updateCourseOptions();
    yearSelect.value = 'all';
    updateFocusOptions();
    resetSearch(search);
  });
  cardBox.addEventListener('click', event => {
    const card = event.target.closest('a[href^="#"]');
    if (card && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) lastCard = card;
  });
  updateFocusOptions();
  updateCatalogue();

  // Browsers can restore form values after pageshow without firing input/change.
  // Wait for history traversal to finish before synchronising the two catalogues.
  window.addEventListener('pageshow', () => setTimeout(() => {
    if (catalogue.hidden) return;
    const activeSearch = $('#stem-library').hidden ? search : $('#stem-search');
    search.value = $('#stem-search').value = activeSearch.value;
    selectedYear = yearSelect.value || 'all';
    selectedCourse = courseSelect.value;
    selectedTopic = topicSelect.value;
    updateCourseOptions();
    updateFocusOptions();
    updateCatalogue();
  }, 0));
}

function updateCatalogue() {
  const matches = catalogueQuery(search.value);
  for (const button of filterBox.children) {
    button.setAttribute('aria-pressed', String(button.dataset.year === selectedYear));
  }
  const nsw = $('#nsw-labs');
  const stem = $('#stem-library');
  const inStem = !stem.hidden;
  const active = inStem ? stem : nsw;
  const subject = $('#stem-subject').value;
  const scoped = inStem ? !!subject : selectedYear !== 'all' || !!selectedTopic || !!selectedCourse;
  const globalSearch = !!search.value.trim() && !scoped;
  const input = inStem ? $('#stem-search') : search;
  input.placeholder = scoped ? 'Search filtered labs' : 'Search all 100 labs';
  input.closest('label').querySelector('.sr-only').textContent = input.placeholder;
  if (inStem || globalSearch) prepareStemLibrary();

  // Move the actual grids so thumbnails, keyboard focus and card handlers stay intact.
  const stemBox = $('#stem-cards');
  const other = inStem ? cardBox : stemBox;
  const heading = $('.other-collection', active);
  const primary = inStem ? stemBox : cardBox;
  if (primary.parentNode !== active) heading.before(primary);
  if (globalSearch) {
    if (other.parentNode !== active) heading.after(other);
  } else {
    if (other.parentNode === active) $('.other-collection', inStem ? nsw : stem).before(other);
  }
  function filterCards(labs, grid, passesFilter) {
    let count = 0;
    labs.forEach((lab, index) => {
      const visible = matches(lab) && (!scoped || passesFilter(lab));
      const card = grid.children[index];
      card.hidden = !visible;
      if (!visible) return;
      count++;
      const saved = labCaptures.get(lab.id)?.pair.length || 0;
      if (saved || card.hasAttribute('data-saved')) {
        const action = card.querySelector('.card-link');
        card.toggleAttribute('data-saved', !!saved);
        action.firstChild.textContent = saved ? 'Resume simulation ' : 'Open simulation ';
        action.querySelector('small')?.remove();
        if (saved) {
          const count = document.createElement('small');
          count.textContent = `${saved} observation${saved === 1 ? '' : 's'} saved`;
          action.append(count);
        }
        if (saved) action.removeAttribute('aria-hidden');
        else if (grid === cardBox) action.setAttribute('aria-hidden', 'true');
      }
    });
    return count;
  }
  const nswCount = inStem && !globalSearch ? 0 : filterCards(experiments, cardBox, lab =>
    (selectedYear === 'all' || String(lab.year) === selectedYear)
    && (!selectedTopic || lab.topic === selectedTopic)
    && (!selectedCourse || lab.course === selectedCourse));
  const stemCount = !inStem && !globalSearch ? 0 : filterCards(stemLabs, stemBox, lab => lab.subject === subject);
  const extra = inStem ? nswCount : stemCount;
  heading.hidden = !extra;
  heading.textContent = inStem ? 'NSW labs' : 'STEM labs';
  const count = nswCount + stemCount;
  const empty = $('.no-results', active);
  empty.hidden = count !== 0;
  if (!count) {
    const broaden = scoped && !!search.value.trim();
    $('p', empty).textContent = broaden ? 'No matches with these filters.' : 'No matches. Try a shorter topic or a different spelling.';
    $('button', empty).textContent = broaden ? 'Search all 100 labs' : 'Clear search and filters';
  }
  const label = count + (count === 1 ? ' simulation' : ' simulations') + (globalSearch ? ' across both collections' : '');
  const status = $('.result-count', active);
  if (status.textContent !== label) status.textContent = label;
}

function showLessonGuide(id, library) {
  const dialog = $('#lesson-guide');
  const host = $('#guide-content');
  // Scope the guide's existing typography and diagram styles to its own subtree.
  const root = host.shadowRoot || host.attachShadow({mode: 'open'});
  root.replaceChildren($('#guide-styles').content.cloneNode(true),
    $('#guide-' + id).content.cloneNode(true));
  const launch = root.querySelector('.launch');
  launch.href = '#' + id;
  if (labCaptures.get(id)?.pair.length) launch.textContent = 'Resume simulation';
  launch.onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    dialog.close();
    lastCard = $(`.card[data-id="${id}"] .simulation-link`, library);
    location.hash = id;
  };
  for (const link of root.querySelectorAll('.notes a')) {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }
  dialog.showModal();
  dialog.scrollTop = 0;
}

// Static guides open a new document. Pass only catalogue navigation in this tab,
// never observations or trial settings. A blocked storage API must not block a lab.
function setupGuideReturn() {
  const key = 'fieldwork:guide-return';
  catalogue.addEventListener('click', event => {
    const guide = event.target.closest('.guide-link, [data-guide] h3 a');
    if (!guide || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const featured = guide.closest('[data-guide]');
    const library = $('.library:not([hidden])');
    const id = featured ? featured.dataset.guide : guide.closest('.card').dataset.id;
    if (offlineBuild || [...labCaptures.values()].some(state => state.pair.length || state.previous)) {
      event.preventDefault();
      showLessonGuide(id, library);
      return;
    }
    // A featured guide without a search or filters keeps its own default collection.
    const filtered = library.id === 'stem-library' ? $('#stem-subject').value
      : selectedYear !== 'all' || selectedTopic || selectedCourse;
    if (featured && !search.value.trim() && !filtered) return;
    const origin = {
      id,
      collection: '#' + library.id,
      query: search.value, year: selectedYear, topic: selectedTopic,
      course: selectedCourse, subject: $('#stem-subject').value
    };
    try { sessionStorage.setItem(key, JSON.stringify(origin)); } catch {}
  });
  let origin;
  try {
    const saved = sessionStorage.getItem(key);
    sessionStorage.removeItem(key);
    origin = JSON.parse(saved);
  } catch { return; }
  const id = location.hash.slice(1);
  if (!origin || origin.id !== id || !guideTitles.has(id) ||
      document.referrer !== new URL(`labs/${id}/`, location.href).href) return;
  search.value = $('#stem-search').value = origin.query;
  selectedYear = $('#year-select').value = origin.year;
  selectedCourse = origin.course;
  selectedTopic = origin.topic;
  $('#stem-subject').value = origin.subject;
  updateCourseOptions();
  updateFocusOptions();
  prepareStemLibrary();
  lastCard = $(`.card[data-id="${id}"] .simulation-link`);
  const collection = origin.collection === '#stem-library' ? '#stem-library' : '#nsw-labs';
  history.replaceState({...history.state, collection}, '');
}
