const titrationFlask = [[135, 339], [177, 339], [180, 347], [184, 361], [180, 367], [172, 370], [139, 370], [130, 366], [128, 361], [131, 349]];

const acidVolume = 25;
const titrantMolarity = .1;

function titrationPH(acid, added) {
  const net = (acid * acidVolume - titrantMolarity * added) / (acidVolume + added);
  const radical = Math.sqrt(net ** 2 + 4e-14);
  const hydrogen = net >= 0 ? (net + radical) / 2 : 2e-14 / (radical - net);
  return -Math.log10(hydrogen);
}

function drawTitration(ctx, acid, added, indicator, samples = null, endpoint = null) {
  const ph = titrationPH(acid, added);
  const eq = acidVolume * acid / titrantMolarity;
  scenePanel(ctx, '#dfe7ed', '#8c9caf46');
  fitImage(ctx, year12Assets.titration, 0, 0, 310, 420);
  // The photograph has no legible graduations. Track the falling meniscus
  // beside the tube, with the delivered volume increasing downwards.
  const level=ml=>56+3.04*ml;
  roundBox(ctx,177,41,99,184,6,'#233644dc');
  textAt(ctx,'mL',235,54,'#fff5dd',13);
  for(let ml=0;ml<=50;ml+=10){
    line(ctx,189,level(ml),202,level(ml),'#fff5dd',1);
    textAt(ctx,ml+'',209,level(ml),'#fff5dd',12);
  }
  line(ctx,148,level(added),163,level(added),'#224652',2);
  line(ctx,163,level(added),199,level(added),'#97ebed',3);
  if (indicator && ph > 8.2) {
    const intensity = Math.min(.58, .14 + (ph - 8.2) * .20);
    ctx.fillStyle = `rgba(225,77,149,${intensity})`;
    ctx.beginPath();
    ctx.moveTo(...titrationFlask[0]);
    for (const point of titrationFlask.slice(1)) ctx.lineTo(...point);
    ctx.closePath();
    ctx.fill();
  }
  roundBox(ctx, 10, 10, 172, 32, 8, '#343143e6');
  textAt(ctx, 'Burette and flask', 22, 26, '#fff6ee', 17);
  roundBox(ctx, 325, 16, 379, 388, 13, '#fffcf6', '#b5a4b5');
  const {toX, toY} = seniorPlot(ctx, {x: 376, y: 87, width: 295, height: 217}, 0, 45, 0, 14, 'NaOH added (mL)', 'pH',
    {formatX: n => String(Number(n.toFixed(2))), formatY: n => String(Number(n.toFixed(1)))});
  if (indicator) {
    ctx.fillStyle = '#dfa6c053';
    ctx.fillRect(toX(0), toY(10), toX(45) - toX(0), toY(8.2) - toY(10));
  }
  if (samples) {
    for (const [v, reading] of samples) circle(ctx, toX(v), toY(reading), 3, '#65436e');
    circle(ctx, toX(added), toY(ph), 5, '#a53f72', '#fff', 1.2);
    const legend = endpoint === null ? 'Measured pH after each addition' : 'Endpoint marked at ' + endpoint.toFixed(2) + ' mL';
    textAt(ctx, legend, 366, 378, '#584160', 14);
    return;
  }
  ctx.setLineDash([4, 4]);
  line(ctx, toX(eq), toY(0), toX(eq), toY(14), '#a18baa', 1.35);
  ctx.setLineDash([]);
  const vols = Array.from({length: 226}, (_, i) => i / 5);
  vols.push(eq - .02, eq, eq + .02);
  vols.sort((a, b) => a - b);
  tracePoints(ctx, vols.map(volume => [volume, titrationPH(acid, volume)]), toX, toY, '#714982', 3);
  circle(ctx, toX(added), toY(ph), 5.8, '#9c587d', '#fffdf6', 2);
  textAt(ctx, `Equivalence: ${eq.toFixed(2)} mL`, 366, 378, '#584160', 14);
}

function setupTitration() {
  const ctx = sceneContext();
  simulationControls(`
    <div class="control"><label class="check-label"><input type="checkbox" id="blind-titration"> Investigate an unknown acid concentration</label></div>
    <div id="unknown-instructions" hidden><p class="hint">Titrate 25.00 mL of HCl with 0.100 mol/L NaOH. Mark the first faint pink endpoint to estimate the acid concentration.</p></div>
    <div class="control"><label for="acid-strength">Acid concentration <output id="acid-strength-out"></output></label>
      <input id="acid-strength" type="range" min=".05" max=".15" step=".01" value=".10"></div>
    <div class="control"><label for="base-added">Sodium hydroxide added <output id="base-added-out"></output></label>
      <input id="base-added" type="range" min="0" max="45" step=".05" value="0"></div>
    <div class="control"><label class="check-label" for="titration-indicator"><input id="titration-indicator" type="checkbox" checked> Phenolphthalein</label></div>
    <div class="control-rows"><button type="button" class="button primary" id="base-drop">Add 0.10 mL</button>
      <button type="button" class="button" id="base-reset" data-partial>Empty flask and restart</button></div>
    <div id="unknown-actions" hidden><div class="control-rows"><button class="button" id="dose-five">Add 5.00 mL</button>
      <button class="button" id="dose-one">Add 1.00 mL</button><button class="button" id="mark-endpoint">Mark endpoint</button></div>
      <p role="status" class="feedback" id="endpoint-result">Add base and watch the indicator.</p></div>
    <p class="hint">Near equivalence, add base in small steps and watch the pH and indicator colour.</p>`);
  const acid = $('#acid-strength');
  const added = $('#base-added');
  const indicator = $('#titration-indicator');
  const drop = $('#base-drop');
  drop.insertAdjacentHTML('afterend','<button type="button" class="button" id="single-titration-drop">Add one drop · 0.05 mL</button>');
  $('#single-titration-drop').onclick=()=>dispense(.05);
  const blind = $('#blind-titration');
  const mark = $('#mark-endpoint');
  const endpointResult = $('#endpoint-result');
  let unknown = .10;
  let samples = [];
  let endpoint = null;

  function freshSample() {
    // Avoid serving the same concentration on two consecutive mystery runs.
    const offset = 1 + Math.floor(Math.random() * 20);
    unknown = (.05 + ((Math.round((unknown - .05) * 200) + offset) % 21) / 200);
    samples = [[0, titrationPH(unknown, 0)]];
    endpoint = null;
    added.value = 0;
    endpointResult.textContent = 'Add base and watch the indicator.';
  }
  function render() {
    const a = blind.checked ? unknown : +acid.value;
    const v = +added.value;
    const ph = titrationPH(a, v);
    $('#acid-strength-out').textContent = `${a.toFixed(2)} mol/L`;
    $('#base-added-out').textContent = `${v.toFixed(2)} mL`;
    acid.setAttribute('aria-valuetext', `${a.toFixed(2)} moles per litre`);
    added.setAttribute('aria-valuetext', `${v.toFixed(2)} millilitres`);
    const mystery = blind.checked;
    acid.closest('.control').hidden = mystery;
    added.closest('.control').hidden = mystery;
    $('#unknown-actions').hidden = !mystery;
    $('#unknown-instructions').hidden = !mystery;
    indicator.disabled = mystery;
    drop.disabled = v >= 45 || endpoint !== null;
    $('#single-titration-drop').disabled=drop.disabled;
    $('#dose-five').disabled = drop.disabled;
    $('#dose-one').disabled = drop.disabled;
    mark.disabled = v === 0 || endpoint !== null;
    $('#base-reset').textContent = mystery ? 'New unknown sample' : 'Empty flask and restart';
    writeMeasures([
      ['Base added', `${v.toFixed(2)} mL`], ['Calculated pH', ph.toFixed(2)],
      mystery ? ['Acid concentration', endpoint === null ? 'Unknown' : unknown.toFixed(3) + ' mol/L']
        : ['Equivalence volume', `${(acidVolume * a / titrantMolarity).toFixed(2)} mL`],
      ['Indicator', indicator.checked ? (ph > 8.2 ? 'Pink' : 'Colourless') : 'Off']
    ], {a, v, ph, mystery, endpoint});
    drawTitration(ctx, a, v, indicator.checked, mystery ? samples : null, endpoint);
    galleryView?.paint(ctx,{v,ph,indicator:indicator.checked});
  }
  acid.addEventListener('input', () => { added.value = 0; render(); });
  added.addEventListener('input', render);
  indicator.addEventListener('change', render);
  function dispense(amount) {
    if (drop.disabled) return;
    added.value = Math.min(45, +added.value + amount).toFixed(2);
    if (blind.checked) samples.push([+added.value, titrationPH(unknown, +added.value)]);
    render();
  }
  drop.addEventListener('click', () => dispense(.1));
  $('#dose-five').addEventListener('click', () => dispense(5));
  $('#dose-one').addEventListener('click', () => dispense(1));
  mark.addEventListener('click', () => {
    endpoint = +added.value;
    const estimate = titrantMolarity * endpoint / acidVolume;
    const difference = 100 * (estimate - unknown) / unknown;
    const comparison = Math.abs(difference) < .00001 ? 'matches the sample'
      : Math.abs(difference).toFixed(1) + '% ' + (difference > 0 ? 'above' : 'below') + ' the sample';
    endpointResult.textContent = 'At ' + endpoint.toFixed(2) + ' mL, your estimate is ' + estimate.toFixed(4)
      + ' mol/L (' + comparison + '). Sample concentration: ' + unknown.toFixed(3) + ' mol/L.';
    render();
  });
  blind.addEventListener('change', () => {
    if (blind.checked) { indicator.checked = true; freshSample(); }
    else { endpoint = null; added.value = 0; }
    render();
  });
  $('#base-reset').addEventListener('click', () => {
    if (blind.checked) freshSample();
    else added.value = 0;
    render();
  });
  mountGalleryView('acid-base-titration',render);
  const remove = watchImages([year12Assets.titration], render);
  render();
  return remove;
}
