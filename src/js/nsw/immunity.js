function responseLevel(day, history) {
  const memory = history === 'memory';
  const time = day - (memory ? 1 : 4);
  if (time <= 0) return 0;
  const ratio = time / (memory ? 6 : 10);
  return (memory ? 87 : 42) * ratio ** 2 * Math.exp(2 - 2 * ratio);
}

function drawAntibody(ctx, x, y, scale, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  wirePath(ctx, [[-25, -28], [0, 0], [0, 31]], color, 7, false);
  wirePath(ctx, [[25, -28], [0, 0]], color, 7, false);
  wirePath(ctx, [[-31, -21], [-19, -8]], '#eedc8b', 3, false);
  wirePath(ctx, [[31, -21], [19, -8]], '#eedc8b', 3, false);
  ctx.restore();
}

function drawImmunity(ctx, day, history, compare) {
  const memory = history === 'memory';
  scenePanel(ctx, '#e9dfe9', '#ab86aa3e');
  roundBox(ctx, 16, 16, 451, 388, 13, '#fffbf6', '#b3a3b2');
  roundBox(ctx, 480, 16, 224, 388, 13, '#33283e', '#74637c');
  const {toX, toY} = ruledPlot(ctx, {x: 62, y: 79, width: 375, height: 235}, 28, 100, 7, 25, 'Days after exposure', 'Relative antibody level');
  const series = [{id: 'first', color: '#875339'}, {id: 'memory', color: '#684580'}];
  for (const {id, color} of series) {
    if (id !== history && !compare) continue;
    ctx.setLineDash(id === 'first' ? [5, 4] : []);
    plotCurve(ctx, value => responseLevel(value, id), 28, toX, toY, color, 3);
  }
  ctx.setLineDash([3, 4]);
  line(ctx, toX(day), toY(0), toX(day), toY(100), '#97809a', 1.4);
  ctx.setLineDash([]);
  circle(ctx, toX(day), toY(responseLevel(day, history)), 5.6, memory ? '#684580' : '#875339', '#fffaf5', 2);
  for (const {id,color} of series) {
    if (id !== history && !compare) continue;
    const x=id==='first'?60:231;
    ctx.save();
    if(id==='first')ctx.setLineDash([5,4]);
    line(ctx,x,377,x+22,377,color,3);
    ctx.restore();
    textAt(ctx,id==='first'?'First response':'With immune memory',x+30,377,color,14);
  }

  // The two cells form a permanent visual key. Only the graph and day reading vary.
  textAt(ctx,'Who makes antibodies?',493,41,'#fff4ed',17);
  fitImage(ctx,labPhotos.bCell,492,65,88,88);
  textAt(ctx,'B cell',590,91,'#fff4ed',16);
  textAt(ctx,'Recognises',590,115,'#e0d2de',13);
  textAt(ctx,'the antigen',590,133,'#e0d2de',13);
  arrow(ctx,536,159,536,192,'#f2c888',2,7);
  textAt(ctx,'Some develop into',553,176,'#f2d6b0',13);
  fitImage(ctx,labPhotos.plasma,492,199,88,88);
  textAt(ctx,'Plasma cell',590,225,'#fff4ed',16);
  textAt(ctx,'Releases',590,249,'#e0d2de',13);
  textAt(ctx,'antibodies',590,267,'#e0d2de',13);
  line(ctx,493,304,690,304,'#726075',1);
  const level=responseLevel(day,history);
  textAt(ctx,'Day '+day+' · antibody level',494,331,'#fff2e5',15);
  roundBox(ctx,494,352,188,10,5,'#58485e');
  if(level>0)roundBox(ctx,494,352,level*1.88,10,Math.min(5,level*.94),'#efc48d');
  textAt(ctx,Math.round(level)+' / 100',494,384,'#efcf9f',15);

}

function immuneDayExplanation(day, memory) {
  const start = memory ? 1 : 4;
  const peak = memory ? 7 : 14;
  const prefix = 'Day ' + day + ' · ';
  if (day <= start) return prefix + (memory
    ? 'Memory B cells from the earlier exposure can recognise this antigen. The antibody rise is still ahead.'
    : 'B cells that recognise this antigen are being activated. The first antibody rise takes several days.');
  if (day < peak) return prefix + (memory
    ? 'Memory B cells respond quickly. Plasma cells release antibodies, and the level rises sooner than on first exposure.'
    : 'Some activated B cells have developed into plasma cells. They release antibodies, so the level rises.');
  if (day === peak) return prefix + 'The ' + (memory ? 'repeat' : 'first') + ' response reaches its highest antibody level in this model.';
  return prefix + 'The antibody level is falling as production slows and antibodies are cleared. Memory B cells can still respond to another exposure.';
}

function setupImmunity() {
  const ctx = sceneContext();
  simulationControls(`
    <div class="control"><label for="immune-history">Immune history</label><select id="immune-history">
      <option value="first">First exposure</option><option value="memory">Repeat exposure with memory</option></select></div>
    <div class="control"><label for="immune-day">Days after exposure <output id="immune-day-value" for="immune-day">7</output></label>
      <input type="range" id="immune-day" min="0" max="28" value="7"></div>
    <div class="control"><label class="check-label" for="compare-responses"><input type="checkbox" id="compare-responses" checked> Compare both curves</label></div>
    <p class="feedback" id="immune-explanation" role="status"></p>
    <p class="hint">The dot tracks the antibody level for the selected day. The two pictures show the cells’ roles throughout the response.</p>`);
  const history = $('#immune-history');
  const dayInput = $('#immune-day');
  const compare = $('#compare-responses');
  function render() {
    const day = +dayInput.value;
    const selected = history.value;
    const memory = selected === 'memory';
    $('#immune-day-value').textContent = String(day);
    dayInput.setAttribute('aria-valuetext', `Day ${day} after exposure`);
    writeMeasures([
      ['Day after exposure', String(day)], ['Response', memory ? 'Immune memory' : 'First response'],
      ['Relative antibody level', `${Math.round(responseLevel(day, selected))} / 100`]
    ], {day, memory, selected});
    $('#immune-explanation').textContent=immuneDayExplanation(day,memory);
    drawImmunity(ctx, day, selected, compare.checked);
  }
  sceneGesture([60,73,378,251],'Drag across the graph to inspect a day. Compare the antibody level after a first and repeat exposure.',x=>{
    dayInput.value=Math.round((x-62)/375*28);
    render();
  });
  dayInput.addEventListener('input', render);
  history.addEventListener('change', render);
  compare.addEventListener('change', render);
  const release=watchImages([labPhotos.plasma,labPhotos.bCell],render);
  render();
  return release;
}
