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

function catalogueQuery(query) {
  const stages = [];
  const words = query.toLowerCase().replace(/\bstage\s*(\d+)\b/g, (_, number) => {
    stages.push(Number(number));
    return ' ';
  }).trim().split(/\s+/);
  return experiment => {
    if (stages.some(stage => stage !== nswStage(experiment))) return false;
    const details = [
      'Year', experiment.year, experiment.name, experiment.topic, experiment.summary,
      experiment.code, experiment.course, syllabusEdition(experiment), experiment.alternate?.edition,
      experiment.alternate?.code, experiment.keywords, worksheetSearch(experiment.id)
    ].join(' ').toLowerCase();
    return words.every(word => details.includes(word));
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
  const years = [['all', 'All years'], ...[4, 5, 6, 7, 8, 9, 10, 11, 12].map(year => [String(year), `Year ${year}`])];
  filterBox.innerHTML = years.map(([year, label]) =>
    `<button class="filter" type="button" data-year="${year}" aria-pressed="false">${label}</button>`
  ).join('');
  cardBox.innerHTML = experiments.map(experiment => {
    const {id, theme, name, topic, summary, year, course, edition, alternate, code} = experiment;
    const subject = course ? `${course} (${edition}${alternate ? ' / ' + alternate.edition : ''})` : topic;
    return `
    <a class="card" href="#${id}" data-id="${id}" data-theme="${theme}">
      <div class="card-art"><canvas width="520" height="288" aria-hidden="true"></canvas><span class="year-chip" aria-hidden="true">${catalogueYearLabel(year)}</span></div>
      <div class="card-body">
        <span class="topic" id="topic-${id}"><span class="sr-only">${catalogueYearLabel(year)} · </span>Stage ${nswStage(experiment)} · ${subject}</span>
        <h3 id="title-${id}">${name}</h3><p id="summary-${id}">${summary}${worksheetLabel(id)}</p>
        <span class="outcome-code" id="outcome-${id}">${alternate ? `HSC 2027 · ${code}<br>HSC 2028 · ${alternate.code}` : code}</span>
        <div class="card-link" aria-hidden="true">Open simulation <span>→</span></div>
      </div>
    </a>`;
  }).join('');
  filterBox.addEventListener('click', event => {
    const option = event.target.closest('button[data-year]');
    if (!option) return;
    if (selectedYear !== option.dataset.year) selectedCourse = '';
    selectedYear = option.dataset.year;
    updateCourseOptions();
    updateFocusOptions();
    updateCatalogue();
  });
  courseSelect.addEventListener('change', () => {
    selectedCourse = courseSelect.value;
    updateFocusOptions();
    updateCatalogue();
  });
  topicSelect.addEventListener('change', () => {
    selectedTopic = topicSelect.value;
    updateCatalogue();
  });
  search.addEventListener('input', updateCatalogue);
  $('#clear-filters').addEventListener('click', () => {
    selectedYear = 'all';
    selectedTopic = '';
    selectedCourse = '';
    updateCourseOptions();
    search.value = '';
    updateFocusOptions();
    updateCatalogue();
    search.focus();
  });
  cardBox.addEventListener('click', event => {
    const card = event.target.closest('.card');
    if (card && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) lastCard = card;
  });
  updateFocusOptions();
  updateCatalogue();
}

function updateCatalogue() {
  const matches = catalogueQuery(search.value);
  for (const button of filterBox.children) {
    button.setAttribute('aria-pressed', String(button.dataset.year === selectedYear));
  }
  let matching = 0;
  experiments.forEach((experiment, index) => {
    const visible = (selectedYear === 'all' || String(experiment.year) === selectedYear)
      && (!selectedTopic || experiment.topic === selectedTopic)
      && (!selectedCourse || experiment.course === selectedCourse)
      && matches(experiment);
    cardBox.children[index].hidden = !visible;
    if (visible) matching++;
  });
  $('#no-results').hidden = matching !== 0;
  const countText = `${matching} simulation${matching === 1 ? '' : 's'}`;
  if ($('#result-count').textContent !== countText) $('#result-count').textContent = countText;
}
