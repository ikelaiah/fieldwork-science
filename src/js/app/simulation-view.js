const syllabus = 'https://curriculum.nsw.edu.au/learning-areas/science/science-7-10-2023/content/';
const teacherResources = 'https://education.nsw.gov.au/teaching-and-learning/curriculum/science/planning-programming-and-assessing-science-7-10';
const seniorTeacherResources = 'https://education.nsw.gov.au/teaching-and-learning/curriculum/science/planning-programming-and-assessing-science-11-12';

function externalLink(label, url) {
  return `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}<span class="external-icon" aria-hidden="true"></span></a>`;
}

function simulationTopic(experiment) {
  if (experiment.stem) return `${experiment.subject} · ${experiment.topic}`;

  const parts = [catalogueYearLabel(experiment.year)];
  parts.push(`Stage ${nswStage(experiment)}`);
  if (experiment.course) parts.push(experiment.course);
  parts.push(experiment.topic);
  if (experiment.alternate) {
    parts.push(`HSC 2027 · ${experiment.code}`, `HSC 2028 · ${experiment.alternate.code}`);
  } else {
    parts.push(`${experiment.code} (${syllabusEdition(experiment)})`);
  }
  return parts.join(' · ');
}

function simulationResources(experiment) {
  const links = [externalLink(...experiment.resource)];
  for (const [label, url] of experiment.imageSources || []) {
    links.push(url === '#image-credits'
      ? `<button type="button" class="link-button resource-button" data-image-credits>${label}</button>`
      : externalLink(label, url));
  }

  if (!experiment.stem) {
    const {year, code, alternate, stage} = experiment;
    const syllabusLabel = year === 12 ? 'NESA · HSC 2027 syllabus' : 'NESA syllabus';
    const syllabusUrl = experiment.syllabusUrl || `${syllabus}stage-${year >= 9 ? 5 : 4}/${experiment.syllabus}`;
    links.push(externalLink(`${syllabusLabel} · ${code}`, syllabusUrl));

    if (alternate) {
      links.push(externalLink(`NESA · HSC 2028 syllabus · ${alternate.code}`, alternate.url));
      links.push('<p class="cohort-note">Use the 2017 syllabus for the 2027 HSC. Year 12 students starting in Term 4, 2027 follow the 2025 syllabus for the 2028 HSC.</p>');
    }

    const teachingUrl = stage ? primaryBase + 'teaching-and-learning' : year >= 11 ? seniorTeacherResources : teacherResources;
    links.push(externalLink('NSW teaching resources', teachingUrl));
  }

  return links.join('\n');
}

function renderSimulation(experiment) {
  let stageNote = '';
  if (experiment.stage) {
    stageNote = `<p>Suggested for Year ${experiment.year}. The NSW Science and Technology K–6 (2024) syllabus, taught from 2027, sets this outcome for Stage ${experiment.stage} (Years ${experiment.stage === 2 ? '3–4' : '5–6'}).</p>`;
  } else if (experiment.year === 11 && experiment.edition === 2025) {
    stageNote = '<p>The 2025 syllabus starts with Year 11 in Term 1, 2027.</p>';
  } else if (!experiment.stem && secondaryStage(experiment.year)) {
    stageNote = `<p>The NSW Science 7–10 (2023) syllabus sets this outcome for Stage ${secondaryStage(experiment.year)} (Years ${experiment.year < 9 ? '7–8' : '9–10'}). Schools choose the teaching sequence within the stage.</p>`;
  }
  if (!experiment.stem) stageNote += `<p><strong>Outcome focus</strong> · ${experiment.syllabusFocus}</p>`;
  const steps = experiment.investigation || classroomGuides[experiment.id];
  const investigation = steps
    ? `<details class="investigation-steps" id="lab-steps" open>
        <summary>Investigation steps</summary>
        <button class="link-button" type="button" id="return-controls">Go to controls ↑</button>
        <ol>${steps.map(step => `<li>${step}</li>`).join('')}</ol>
      </details>`
    : '';

  return `
    <div class="sim-heading"><div><span class="topic">${simulationTopic(experiment)}</span>
    <h1 tabindex="-1" id="sim-title">${experiment.name}</h1><p>${experiment.summary}</p></div>
    <div class="lab-share">
      <button type="button" class="button primary" id="go-steps" aria-controls="step-guide">Investigation steps</button>
      <button type="button" class="link-button" id="share-lab" aria-describedby="share-scope">Share lab</button>
      <p id="share-scope">Links open a fresh lab without your settings or observations.</p>
      <span role="status" id="share-status"></span>
      <label id="manual-share" hidden>Copy this lab link <input type="url" readonly></label>
    </div></div>
    <div class="sim-grid">
      <div class="scene">
        <div class="stage"><canvas id="scene" width="1440" height="840" aria-hidden="true"></canvas></div>
        <div class="readouts" id="readouts" role="region" tabindex="-1" aria-label="Simulation readings"></div>
        ${experiment.id === 'moon-phases' ? '<button type="button" class="link-button" id="inspect-moon" aria-haspopup="dialog">Enlarge Moon views</button>' : ''}
        <details class="scene-description" hidden><summary>Scene in words</summary><p id="scene-text"></p></details>
      </div>
      <div class="instrument-panel">
        <div id="step-guide">
          ${experiment.id === 'moon-phases' ? `
            <div id="step-preview" hidden>
              <p aria-live="polite"></p>
              <button type="button" class="link-button" id="return-step">Return to current step</button>
            </div>
            <svg id="step-orbit" viewBox="0 0 250 110" role="img" text-anchor="middle" font-size="13" fill="currentColor">
              <circle cx="24" cy="55" r="19" fill="#f5d28e" stroke="currentColor"/>
              <text x="24" y="60">Sun</text>
              <path d="M48 55h16m-6-5 6 5-6 5" stroke="currentColor" stroke-width="2" fill="none"/>
              <circle cx="158" cy="55" r="42" fill="none" stroke="currentColor" stroke-dasharray="3 3"/>
              <circle cx="158" cy="55" r="21" fill="#d8e9df" stroke="currentColor"/>
              <text x="158" y="60">Earth</text>
              <g id="step-moon"><circle r="7" fill="#624489" stroke="currentColor"/><text y="4" stroke="#edf3ef" stroke-width="3" paint-order="stroke">Moon</text></g>
            </svg>` : ''}
          <p id="step-text" tabindex="-1" aria-live="polite"></p>
          <div class="step-nav">
            <button type="button" class="link-button" id="previous-step">${experiment.id === 'moon-phases' ? 'Preview previous' : 'Previous'}</button>
            <button type="button" class="link-button" id="next-step">${experiment.id === 'moon-phases' ? 'Preview next' : 'Next step'}</button>
            <button type="button" class="link-button" id="view-model">View model</button>
          </div>
          <div class="capture-tools">
            <div class="compare-actions">
              <button type="button" class="button" id="suggest-phase" hidden></button>
              <button type="button" class="button" id="view-pair" hidden>View captures</button>
              <button class="button primary" type="button" id="capture">Capture A</button>
              <button class="button" type="button" id="edit-a" aria-expanded="false" aria-controls="replace-a clear-captures" hidden>Edit A</button>
              ${experiment.id === 'moon-phases' ? '<button class="button" type="button" id="own-pair" hidden></button><button class="button" type="button" id="repeat-b" hidden>Save same phase as B</button>' : ''}
              <button class="button" type="button" id="replace-a" hidden>Replace A</button>
              <button class="button" type="button" id="undo-captures" hidden>Undo</button>
            </div>
            <div class="clear-row">
              <button class="button" type="button" id="clear-captures" hidden>Clear pair</button>
            </div>
            <p role="status" id="capture-status"></p>
            <p id="comparison-warning" role="status"></p>
            <p class="capture-note">Saved in this tab only. Reloading or closing clears captures.</p>
          </div>
        </div>
        <section class="controls" id="controls" aria-labelledby="controls-title"></section>
        <button type="button" class="link-button" id="review-readings">Review readings</button>
      </div>
    </div>
    <section class="comparison" aria-labelledby="compare-title">
      <div class="compare-head">
        <div><h2 id="compare-title" tabindex="-1" aria-describedby="lab-question">Compare observations</h2><p id="lab-question">${experiment.question}</p></div>
      </div>
      <dialog id="enlarged" aria-labelledby="enlarged-title">
        <form method="dialog" class="about-heading"><h2 id="enlarged-title"></h2><button class="button" autofocus>Close</button></form>
        <div class="zoom-tools">
          ${experiment.id === 'moon-phases' ? `<label>View <select id="moon-panel">
            <option value="both">Both views</option><option value="orbit">Orbit view</option><option value="earth">View from Earth</option>
          </select></label>` : ''}
          <button class="button" type="button" id="magnify" aria-pressed="false">2× zoom</button>
        </div>
        <p id="pan-hint" hidden>Swipe, scroll or focus the diagram and use the arrow keys to pan.</p>
        <div class="zoom-window" tabindex="0" role="region" aria-label="Diagram. Scroll to pan when zoomed.">
          <canvas width="720" height="420" role="img"></canvas>
        </div>
        <p id="zoom-description"></p>
      </dialog>
      <div id="comparison-result" tabindex="-1"></div>
      ${worksheets[experiment.id] ? '<button type="button" class="link-button" id="go-worksheet" aria-controls="worksheet-title" hidden>Worksheet and print options ↓</button>' : ''}
      ${investigation}
    </section>
    ${worksheetMarkup(experiment)}
    <div class="sim-more">
      <section class="info-box"><h2>How it works</h2><p>${experiment.description}</p><p>${experiment.model}</p>${stageNote}</section>
      <section class="info-box"><h2>Useful links</h2><p>External sites need internet access.</p><div class="resources">${simulationResources(experiment)}</div></section>
    </div>`;
}
