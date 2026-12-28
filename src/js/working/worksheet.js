// Each step contains a quantity, its working and an optional answer. Keep the
// model's full precision between steps and round only for display.
const worksheets = {...nswWorking, ...investigationWorking, ...fieldWorking, ...mathsWorking};

function worksheetSearch(id) {
  if (mathsWorking[id]) return 'worked solution calculations printable worksheet';
  return worksheets[id] ? 'worked calculations printable worksheet' : '';
}

function worksheetLabel(id) {
  if (!worksheets[id]) return '';
  return `<span class="worksheet-label">${mathsWorking[id] ? 'Worked solution' : 'Worked calculations'}</span>`;
}

function moonWorksheetPrompts(count, includePair, guided) {
  if (count !== 2 || !includePair) {
    return {
      question: 'How much of the Moon’s disc looks bright from Earth in this trial?',
      task: 'Sketch the Moon as it looks from Earth. Shade any dark area and label the phase.'
    };
  }
  if (!guided) {
    return {
      question: 'How do the positions of the Sun, Earth and Moon explain your two observations?',
      task: 'Sketch both Moon views. What stayed the same and what changed between A and B?'
    };
  }
  return {
    question: classroomGuides['moon-phases'].at(-1),
    task: 'Sketch both Moon positions and shade the dark part of each view. Which side was bright in B? Did it match your prediction?'
  };
}

function worksheetMarkup(lab) {
  if (!worksheets[lab.id]) return '';
  const maths = Boolean(mathsWorking[lab.id]);
  const moon = lab.id === 'moon-phases';
  const prompts = moon && moonWorksheetPrompts(0, false, false);
  return `<section class="worksheet${maths ? ' maths-sheet' : ''}" aria-labelledby="worksheet-title">
    <div class="compare-head">
      <div><h2 id="worksheet-title" tabindex="-1"><span class="print-scope">Worksheet · </span>${maths ? 'Worked solution' : 'Worked calculations'}</h2>
        <p>${maths ? lab.question : moon ? 'Check your readings.' : 'Check your readings. Round only your final answer.'}</p>
        <p class="print-scope">${moon ? 'Choose what to include with the current trial.' : 'Print the current trial and its working, or save a PDF.'}</p>
        <label class="print-scope" id="print-pair-option" hidden><input type="checkbox" id="print-pair" checked> Include the A and B readings${moon ? ', orbit and Moon views' : ''}</label>
        ${moon ? '<label class="print-scope" id="print-maths-option"><input type="checkbox" id="print-maths" checked> Include extension maths (cosine and modulo)</label>' : ''}
        ${moon ? '<button class="link-button" id="collect-b" type="button" hidden>Return to the lab to capture B</button>' : ''}
      </div>
      <button class="button" type="button" id="print-working">Print worksheet</button>
    </div>
    <p class="paper-only">Name ______________________________ &nbsp; Date ______________</p>
    <p id="working-inputs"></p>
    ${maths ? '<p class="maths-rounding">Keep full precision as you work. Decimal answers may be rounded.</p>' : ''}
    ${moon ? `<p id="moon-trial" class="print-scope"></p><p id="moon-cycle"></p>
      <button type="button" class="link-button" id="moon-maths" aria-expanded="false" aria-controls="calculation">Show calculation and terms</button>` : ''}
    <div id="calculation">
      ${moon ? `<p>Round only your final answer.</p><p id="moon-precision"></p><p><strong>Modulo</strong> keeps the days left after complete 29.5-day cycles. For example, day 29.5 starts a new cycle at day 0.</p>
        <p><strong>Cosine (cos)</strong> tells us how far the Moon lies towards the Sun along the Sun–Earth line, as a fraction of the orbit radius. At either quarter it is zero, so half the disc looks bright.</p>` : ''}
      <ol id="working-steps"></ol>
    </div>
    <div class="worksheet-notes">
      ${maths ? '' : `<p class="paper-only">${moon ? prompts.question : lab.question}</p>`}
      <h3><span class="print-scope">On your printed worksheet (optional)</span><span class="paper-only">Your working (optional)</span></h3>
      ${moon ? `<p class="print-scope">${prompts.question}</p>` : ''}
      <p class="worksheet-task">${moon ? prompts.task : 'Check a step or try different inputs on paper. You don’t need to repeat the full solution.'}</p>
      <div class="writing-lines" aria-hidden="true"></div>
    </div>
  </section>`;
}

function scientificValue(n, digits) {
  const [value, power] = n.toExponential(digits).split('e');
  const superscript = String(Number(power)).replace(/[-0-9]/g, c => c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);
  return value + ' × 10' + superscript;
}

function workNumber(n, places = 5) {
  if (Math.abs(n) < 1e-14) return '0';
  if (places === 5 && Math.abs(n) < 1e-5) return scientificValue(n,3);
  return String(Number(n.toFixed(places)));
}

// Format numeric substitutions without changing the arithmetic.
function w(strings, ...values) {
  return values.reduce((s, v, i) => s + (typeof v === 'number' ? workNumber(v) : v) + strings[i + 1], strings[0]);
}

function motionWorking(u, a, t) {
  return [
    ['Velocity', w`v = u + at = ${u} m/s + (${a} m/s² × ${t} s)`, w`${u+a*t} m/s`],
    ['Displacement', w`x = ut + ½at² = ${u} m/s × ${t} s + ½ × (${a} m/s²) × (${t} s)²`, w`${u*t+a*t*t/2} m`]
  ];
}

function moonTrialLabel(day, pair) {
  const matches = [];
  const rounded = [];
  pair.forEach((capture, index) => {
    const letter = index === 0 ? 'A' : 'B';
    if (capture.day === day) matches.push(letter);
    else if (capture.day.toFixed(1) === day.toFixed(1)) {
      rounded.push(`${letter} was saved at day ${workNumber(capture.day)}. The current day is ${workNumber(day)}. Both display as ${day.toFixed(1)}.`);
    }
  });
  const match = matches.length ? ' · Matches ' + matches.join(' and ') : '';
  return `Current trial · ${phaseNames[moonPhaseIndex(day)]} · Day ${day.toFixed(1)}${match}` + (rounded.length ? ' · ' + rounded.join(' ') : '');
}

function updateMoonTrial(day, pair) {
  const label = $('#moon-trial');
  const text = moonTrialLabel(day, pair);
  if (label.textContent !== text) label.textContent = text;
}

function updateWorksheet(lab, inputs) {
  const calculate = worksheets[lab.id];
  if (!calculate) return;
  if (lab.id === 'moon-phases') {
    const precision = $('#moon-precision');
    const rounded = inputs.day.toFixed(1);
    const note = Number(rounded) === inputs.day ? '' :
      `The display rounds to day ${rounded}. The calculation uses day ${workNumber(inputs.day)} before rounding.`;
    if (precision.textContent !== note) precision.textContent = note;
    const cycle = $('#moon-cycle');
    const message = moonCycleExplanation(inputs.day);
    if (cycle.textContent !== message) cycle.textContent = message;
  }
  const steps = calculate(inputs).filter(Boolean);
  const list = $('#working-steps');
  const given = $('#working-inputs');
  const settings = (lab.controls || []).map(c => {
    const value = c.options ? c.options[inputs[c.key]] : w`${inputs[c.key]} ${c.unit}`.trim();
    return c.label + ' ' + value;
  }).join('  ·  ');
  if (given.textContent !== settings) given.textContent = settings;
  // Animated trials may refresh many times a second. Keep unchanged nodes.
  steps.forEach(([label, method, answer = ''], i) => {
    if (!list.children[i]) list.insertAdjacentHTML('beforeend', '<li><b></b><span></span><strong></strong></li>');
    const row = list.children[i];
    [label, method, answer].forEach((value, j) => {
      if (row.children[j].textContent !== value) row.children[j].textContent = value;
    });
  });
  while (list.children.length > steps.length) list.lastElementChild.remove();
}
