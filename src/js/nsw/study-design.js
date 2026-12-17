function sampleNormal() {
  const magnitude = Math.sqrt(-2 * Math.log(1 - Math.random()));
  return magnitude * Math.cos(2 * Math.PI * Math.random());
}


function trialParticipants() {
  return Array.from({length: 40}, () => ({ability: 60 + 6 * sampleNormal(), noise: 2 * sampleNormal()}));
}

function trialOutcome(participants, design) {
  const ordered = design.allocation === 'random' ? participants : [...participants].sort((a, b) => b.ability - a.ability);
  const expectation = design.labels === 'blinded' ? 0 : 4;
  return {
    treatment: ordered.slice(0, 20).map(person => person.ability + person.noise + design.effect + expectation),
    control: ordered.slice(20).map(person => person.ability + person.noise)
  };
}

function drawFairTrial(ctx, result, design) {
  const scores = [...result.treatment, ...result.control];
  const min = Math.min(35, Math.floor(Math.min(...scores) / 5) * 5);
  const max = Math.max(90, Math.ceil(Math.max(...scores) / 5) * 5);
  scenePanel(ctx, '#ece7ee', '#b4a0ba4c');
  roundBox(ctx, 18, 17, 684, 386, 13, '#fdf9f4', '#b6a5b6');
  textAt(ctx, 'Word task scores', 38, 47, '#48364e', 23);
  textAt(ctx, '20 participants per group', 682, 47, '#635565', 14, 'right');
  const from = 170, to = 674;
  const x = value => from + (value - min) / (max - min) * (to - from);
  for (let tick = Math.ceil(min / 10) * 10; tick <= max; tick += 10) {
    line(ctx, x(tick), 101, x(tick), 307, '#ccbecd88');
    textAt(ctx, String(tick), x(tick), 326, '#625358', 13, 'center');
  }
  const groups = [
    ['Focus drink', result.treatment, 147, '#8c5d94'],
    ['Comparison', result.control, 249, '#548392']
  ];
  for (const [name, group, y, color] of groups) {
    textAt(ctx, name, 40, y, '#4f4155', 15);
    group.forEach((score, index) => circle(ctx, x(score), y + (index * 19 % 43 - 21), 4.2, color, '#faf2ed', 1));
    const average = x(displayMean(group));
    line(ctx, average, y - 34, average, y + 34, '#52364e', 3.3);
  }
  textAt(ctx, 'Simulated score (points)', 423, 355, '#58425b', 15, 'center');
  textAt(ctx, design.labels === 'blinded' ? 'Matched drinks · blinded trial' : 'Known labels · expectation effect', 683, 380, '#705276', 13, 'right');
}

function setupFairTrial() {
  const ctx = sceneContext();
  simulationControls(`
    <div class="control"><label for="trial-assignment">Group allocation</label><select id="trial-assignment">
      <option value="random">Random allocation</option><option value="selected">Higher scorers opt in</option></select></div>
    <div class="control"><label for="trial-labels">Blinding</label><select id="trial-labels">
      <option value="blinded">Drink identity hidden</option><option value="open">Drink identity known</option></select></div>
    <div class="control"><label for="trial-effect">True treatment effect in model</label>
      <select id="trial-effect"><option value="0">0 points</option><option value="4">+4 points</option></select></div>
    <div class="control-rows"><button class="button primary" type="button" id="trial-resample">Draw another sample</button></div>
    <p class="feedback" id="fair-trial-msg" role="status"></p>`);
  const assign = $('#trial-assignment');
  const labels = $('#trial-labels');
  const effect = $('#trial-effect');
  let participants = trialParticipants();
  function render() {
    const design = {allocation: assign.value, labels: labels.value, effect: +effect.value};
    const result = trialOutcome(participants, design);
    const meanA = displayMean(result.treatment);
    const meanB = displayMean(result.control);
    writeMeasures([
      ['Focus drink average', `${meanA.toFixed(1)} pts`],
      ['Comparison average', `${meanB.toFixed(1)} pts`],
      ['Observed difference', `${formatSigned(meanA - meanB, 1)} pts`],
      ['Model treatment effect', `${design.effect} pts`]
    ], {result, design}, ['treatment','control'].map(group =>
      group + ' group scores, ' + result[group].map(score=>score.toFixed(1)).join(', ')).join('. '));
    const contributions = [];
    if (design.allocation === 'selected') contributions.push('Participant selection favours the treatment group.');
    if (design.labels === 'open') contributions.push('Known labels add a modelled expectation effect.');
    $('#fair-trial-msg').textContent = contributions.length ? contributions.join(' ')
      : 'Random allocation and matched drinks reduce these sources of bias. Sample averages can still differ by chance.';
    drawFairTrial(ctx, result, design);
  }
  for (const select of [assign, labels, effect]) select.addEventListener('change', render);
  $('#trial-resample').addEventListener('click', () => {
    participants = trialParticipants();
    render();
  });
  render();
}

const referenceMean = 20;
const intervalCritical = {
  5: {90: 2.131847, 95: 2.776445, 99: 4.604095},
  10: {90: 1.833113, 95: 2.262157, 99: 3.249836},
  20: {90: 1.729133, 95: 2.093024, 99: 2.860935},
  40: {90: 1.684875, 95: 2.022691, 99: 2.707913}
};

function confidenceInterval(sample, confidence) {
  const mean = displayMean(sample);
  const sd = Math.sqrt(sample.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (sample.length - 1));
  const half = intervalCritical[sample.length][confidence] * sd / Math.sqrt(sample.length);
  return {low: mean - half, high: mean + half, mean, sd, covers: mean - half <= referenceMean && mean + half >= referenceMean};
}

function drawConfidence(ctx, history, n, confidence) {
  scenePanel(ctx, '#e2e8ef', '#8d9bb04a');
  roundBox(ctx, 17, 16, 685, 388, 13, '#fffcf6', '#abb0c4');
  textAt(ctx, `${confidence}% confidence intervals`, 38, 45, '#40364d', 23);
  textAt(ctx, `Sample size: ${n}`, 684, 45, '#4e5874', 15, 'right');
  const shown = history.slice(-12);
  const minimum = Math.min(14, ...shown.map(interval => Math.floor(interval.low)));
  const maximum = Math.max(26, ...shown.map(interval => Math.ceil(interval.high)));
  const x = value => 101 + (value - minimum) / (maximum - minimum) * 551;
  const ref = x(referenceMean);
  line(ctx, ref, 89, ref, 337, '#a85655', 2);
  textAt(ctx, 'True mean: 20 cm', ref, 77, '#834848', 14, 'center');
  for (let tick = Math.ceil(minimum / 2) * 2; tick <= maximum; tick += 2) {
    line(ctx, x(tick), 337, x(tick), 344, '#7c6884', 1.2);
    textAt(ctx, String(tick), x(tick), 356, '#544761', 13, 'center');
  }
  line(ctx, x(minimum), 337, x(maximum), 337, '#927e99', 1.1);
  if (!shown.length) textAt(ctx, 'Draw samples to compare their intervals.', 366, 203, '#645371', 16, 'center');
  shown.forEach(({low, high, mean, covers}, i) => {
    const y = 111 + i * 18;
    const ink = covers ? '#497a8e' : '#b36351';
    textAt(ctx, String(history.length - shown.length + i + 1), 81, y, '#635565', 12, 'right');
    line(ctx, x(low), y, x(high), y, ink, 2.4);
    line(ctx, x(low), y - 4, x(low), y + 4, ink, 1.5);
    line(ctx, x(high), y - 4, x(high), y + 4, ink, 1.5);
    circle(ctx, x(mean), y, 3.9, ink, '#faf6ed', .85);
  });
  circle(ctx, 91, 382, 4, '#497a8e');
  textAt(ctx, 'Covers the true mean', 102, 382, '#4f4f63', 13);
  circle(ctx, 278, 382, 4, '#b36351');
  textAt(ctx, 'Misses the true mean', 289, 382, '#4f4f63', 13);
  textAt(ctx, 'Mean length (cm)', 652, 382, '#4f4f63', 13, 'right');
}

function setupConfidence() {
  const ctx = sceneContext();
  simulationControls(`
    <div class="control"><label for="interval-size">Sample size</label><select id="interval-size">
      <option value="5">5</option><option value="10" selected>10</option><option value="20">20</option><option value="40">40</option></select></div>
    <div class="control"><label for="interval-level">Confidence level</label><select id="interval-level">
      <option value="90">90%</option><option value="95" selected>95%</option><option value="99">99%</option></select></div>
    <div class="control-rows"><button class="button primary" type="button" id="interval-one">Draw one sample</button>
      <button class="button" type="button" id="interval-many">Draw 20</button></div>
    <div class="control-rows"><button class="button" type="button" id="interval-clear">Clear samples</button></div>
    <div class="control"><label for="interval-inspect">Inspect a displayed sample</label><select id="interval-inspect"></select></div><p id="interval-detail" class="feedback" role="status"></p>
    <p class="hint">Each dot is a sample mean. Each bar is its interval. The chart shows up to 12 recent intervals.</p>`);
  const size = $('#interval-size');
  const level = $('#interval-level');
  let history = [];
  function render() {
    const last = history.at(-1);
    const inspect = $('#interval-inspect'), first = Math.max(0,history.length-12);
    const selected = Math.max(first, Math.min(history.length-1, Number(inspect.value || history.length-1)));
    const passed = history.filter(i => i.covers).length;
    writeMeasures([
      ['Samples drawn', String(history.length)],
      ['Intervals covering mean', history.length ? `${passed} of ${history.length}` : '—'],
      ['Observed coverage', history.length ? `${(100 * passed / history.length).toFixed(1)}%` : '—'],
      ['Latest interval', last ? `${last.low.toFixed(1)}–${last.high.toFixed(1)} cm` : '—']
    ], {last, inspected: history[selected], selected, passed, count: history.length, n: +size.value, confidence: +level.value});
    drawConfidence(ctx, history, +size.value, +level.value);
    inspect.replaceChildren(...history.slice(first).map((_,i)=>new Option('Sample '+(first+i+1),first+i)));
    inspect.disabled=!history.length;inspect.value=selected;
    const v=history[+inspect.value];$('#interval-detail').textContent=v?'Sample '+(+inspect.value+1)+' has a mean of '+v.mean.toFixed(1)+' cm and an interval of '+v.low.toFixed(1)+'–'+v.high.toFixed(1)+' cm. It '+(v.covers?'includes':'misses')+' the reference mean.':'Draw a sample to inspect it.';
    if(v){ctx.strokeStyle='#cf924d';ctx.lineWidth=1.5;ctx.strokeRect(63,103+(+inspect.value-first)*18,607,16);}
  }
  function draw(count) {
    for (let i = 0; i < count; i++) {
      const data = Array.from({length: +size.value}, () => referenceMean + 4 * sampleNormal());
      history.push(confidenceInterval(data, +level.value));
    }
    render();
  }
  function clear() {
    history = [];
    render();
  }
  $('#interval-inspect').onchange=render;
  sceneGesture([62,99,612,223],'Tap a confidence interval to inspect its sample mean and limits.',(x,y,start)=>{
    if(!start||!history.length)return false;
    const first=Math.max(0,history.length-12),i=Math.round((y-111)/18);
    if(i>=0 && first+i<history.length){$('#interval-inspect').value=first+i;render();}return false;
  });
  $('#interval-one').addEventListener('click', () => draw(1));
  $('#interval-many').addEventListener('click', () => draw(20));
  $('#interval-clear').addEventListener('click', clear);
  size.addEventListener('change', clear);
  level.addEventListener('change', clear);
  render();
}
