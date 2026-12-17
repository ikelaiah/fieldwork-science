const rockStates = {
  sedimentary: {name: 'Sedimentary rock', detail: 'Sandstone outcrop', color: '#a46345', image: 'sandstone'},
  metamorphic: {name: 'Metamorphic rock', detail: 'Biotite gneiss specimen', color: '#7f697f', image: 'gneiss'},
  igneous: {name: 'Igneous rock', detail: 'Basalt specimen', color: '#655a58', image: 'basalt'},
  sediment: {name: 'Sediment', detail: 'Loose grains and fragments', color: '#b88355'},
  magma: {name: 'Magma', detail: 'Molten rock · surface lava shown as an analogue', color: '#a95535'}
};

const rockProcesses = [
  {id: 'uplift', name: 'Uplift and exposure', from: ['igneous','sedimentary','metamorphic'], explanation: 'Uplift raises the crust. Erosion of the overlying material can expose the same rock at the surface.'},
  {id: 'weather', name: 'Weathering and erosion', from: ['sedimentary', 'metamorphic', 'igneous'], to: 'sediment', explanation: 'Weathering breaks down the rock. Erosion removes and transports the loose material.'},
  {id: 'compact', name: 'Compaction and cementation', from: ['sediment'], to: 'sedimentary', explanation: 'As sediment is buried, pressure compacts it. Minerals cement the grains together.'},
  {id: 'heat', name: 'Heat and pressure', from: ['sedimentary', 'igneous'], to: 'metamorphic', explanation: 'Heat and pressure can change the minerals or structure of the existing rock while it remains solid.'},
  {id: 'melt', name: 'Melting', from: ['sedimentary', 'metamorphic', 'igneous'], to: 'magma', explanation: 'At high enough temperatures, rock melts to form magma.'},
  {id: 'cool', name: 'Cooling and crystallisation', from: ['magma'], to: 'igneous', explanation: 'Magma or lava cools and solidifies to form igneous rock.'}
];

function drawRockCycle(ctx, state, transition, zoom) {
  scenePanel(ctx,'#233137');
  function sample(key,x,y,w,h) {
    const rock=rockStates[key];
    const image=rock.image ? expansionAssets[rock.image] : key==='magma' ? labPhotos.melt : labPhotos.sand;
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
    fitImage(ctx,image,x-(zoom-1)*w/2,y-(zoom-1)*h/2,w*zoom,h*zoom);
    ctx.restore();
  }
  const previous=transition?.fromState;
  if(previous) {
    sample(previous,10,56,340,269);
    sample(state,370,56,340,269);
    textAt(ctx,'Before',18,33,'#d6ddd8',18);
    textAt(ctx,'After',381,33,'#ffe5aa',18);
    textAt(ctx,rockStates[previous].name,18,349,'#fafffa',18);
    textAt(ctx,rockStates[state].name,381,349,'#fafffa',18);
    textAt(ctx,transition.name,360,389,'#ffdda5',17,'center');
  } else {
    sample(state,10,12,700,320);
    textAt(ctx,rockStates[state].name,22,359,'#fff5df',24);
    textAt(ctx,rockStates[state].detail,22,390,'#ccdad6',16);
  }
}
function setupRocks() {
  const ctx = sceneContext();
  simulationControls(`
    <div class="control"><label for="rock-start">Starting rock</label>
      <select id="rock-start"><option value="sedimentary">Sedimentary</option>
        <option value="metamorphic">Metamorphic</option><option value="igneous">Igneous</option></select>
    </div>
    <div class="control"><label for="rock-lens">Hand lens <output id="rock-mag"></output></label><input id="rock-lens" type="range" min="1" max="3" step=".25" value="1"></div>
    <fieldset class="control"><legend>Choose a process</legend><div class="process-list">${rockProcesses.map(p =>
      `<button type="button" class="button" data-process="${p.id}">${p.name}</button>`).join('')}</div></fieldset>
    <div class="control-rows"><button type="button" class="button" id="rock-reset" data-partial>Reset path</button></div>
    <p class="hint" id="rock-route"></p>
    <p id="rock-message" class="feedback" role="status">Choose a process to transform the rock.</p>`);
  const start = $('#rock-start');
  const list = $('.process-list');
  let state = start.value;
  const route=[rockStates[state].name];
  const lens=$('#rock-lens');
  lens.addEventListener('input',render);
  let last = null;
  let steps = 0;

  function render() {
    for (const [index, button] of [...list.children].entries()) {
      button.disabled = !rockProcesses[index].from.includes(state) || (rockProcesses[index].id==='uplift' && last?.id==='uplift');
    }
    writeMeasures([
      ['Current material', rockStates[state].name], ['Last process', last?.name || '—'],
      ['Processes applied', String(steps)]
    ]);
    $('#rock-mag').textContent=lens.value+'×';
    lens.setAttribute('aria-valuetext', lens.value + ' times');
    $('#rock-route').textContent='Your path · '+route.join(' → ');
    drawRockCycle(ctx,state,last,+lens.value);
    galleryView?.paint(ctx,{state,last,zoom:+lens.value});
  }
  function reset() {
    state = start.value;
    route.splice(0,route.length,rockStates[state].name);lens.value=1;
    last = null;
    steps = 0;
    $('#rock-message').textContent = 'Choose a process to transform the rock.';
    render();
  }
  start.addEventListener('change', reset);
  $('#rock-reset').addEventListener('click', reset);
  list.addEventListener('click', event => {
    const button = event.target.closest('button[data-process]');
    if (!button) return;
    const process = rockProcesses.find(p => p.id === button.dataset.process);
    if (!process.from.includes(state)) return;
    last = {...process, fromState:state, to:process.id==='uplift'?state:process.to};
    state=last.to;
    route.push((process.id==='uplift'?'Exposed ':'')+rockStates[state].name);
    steps++;
    $('#rock-message').textContent = last.explanation;
    render();
    if (button.disabled) {
      const available = $('button:not(:disabled)', list);
      if (available) available.focus({preventScroll: true});
    }
  });
  mountGalleryView('rock-cycle',render);
  const removeArt=watchImages([expansionAssets.sandstone,expansionAssets.gneiss,expansionAssets.basalt,labPhotos.melt,labPhotos.sand],render);
  render();
  return removeArt;
}
