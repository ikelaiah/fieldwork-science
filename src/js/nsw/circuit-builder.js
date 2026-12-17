// A 5 by 4 patch board. Branch current is positive from socket a to socket b.
const patchParts = {
  wire:'Lead', cell:'Battery', lamp:'Lamp', switch:'Switch', resistor:'Resistor', fuse:'Fuse', amp:'Ammeter'
};
const patchSlots = [];
for(let a=0;a<20;a++){
  if(a%5<4) patchSlots.push([a,a+1]);
  if(a<15) patchSlots.push([a,a+5]);
}
const patchName = n => 'ABCD'[Math.floor(n/5)] + (1+n%5);
const patchPoint = n => [74+(n%5)*143,87+Math.floor(n/5)*95];
function patchPart(kind,a,b,value) {
  return {kind,a,b,value:value ?? ({resistor:20,lamp:12,fuse:.3,cell:6}[kind] || 0),open:false};
}
function patchExample(which) {
  if(which==='empty')return [];
  const parts=[patchPart('cell',1,6),patchPart('switch',1,2),patchPart('lamp',3,8),patchPart('amp',2,3),
    patchPart('wire',8,13),patchPart('wire',13,12),patchPart('wire',12,11),patchPart('wire',11,6)];
  if(which==='parallel')parts.push(patchPart('wire',3,4),patchPart('resistor',4,9,12),patchPart('wire',9,8));
  return parts;
}
function patchResistance(p) {
  if(p.open)return Infinity;
  if(p.kind==='cell')return .2;
  return ['lamp','resistor'].includes(p.kind)?p.value:.01;
}
// Nodal conductance equations, with a separate zero-potential reference per island.
// A battery is a Thevenin source. The optional test current measures an unpowered network.
function patchSolve(parts,testPair) {
  const size=20, parent=Array.from({length:size},(_,i)=>i);
  function root(n){while(parent[n]!==n)n=parent[n];return n;}
  const matrix=Array.from({length:size},()=>new Float64Array(size+1));
  for(const p of parts){
    const g=1/patchResistance(p);if(!g)continue;
    const {a,b}=p;parent[root(a)]=root(b);
    matrix[a][a]+=g;matrix[b][b]+=g;matrix[a][b]-=g;matrix[b][a]-=g;
    if(p.kind==='cell'){matrix[a][size]+=g*p.value;matrix[b][size]-=g*p.value;}
  }
  const island=parent.map((_,n)=>root(n));
  if(testPair && island[testPair[0]]===island[testPair[1]]){
    matrix[testPair[0]][size]+=1;matrix[testPair[1]][size]-=1;
  }
  for(let n=0;n<size;n++)if(island[n]===n){matrix[n].fill(0);matrix[n][n]=1;}
  for(let c=0;c<size;c++){
    let pivot=c;
    for(let r=c+1;r<size;r++)if(Math.abs(matrix[r][c])>Math.abs(matrix[pivot][c]))pivot=r;
    [matrix[c],matrix[pivot]]=[matrix[pivot],matrix[c]];
    const denom=matrix[c][c];for(let k=c;k<=size;k++)matrix[c][k]/=denom;
    for(let r=0;r<size;r++)if(r!==c && matrix[r][c]){
      const scale=matrix[r][c];for(let k=c;k<=size;k++)matrix[r][k]-=scale*matrix[c][k];
    }
  }
  const volts=matrix.map(row=>row[size]);
  const amps=parts.map(p=>(volts[p.a]-volts[p.b]-(p.kind==='cell'?p.value:0))/patchResistance(p));
  return {volts,amps,island};
}
function patchSettle(parts) {
  let result;
  do {
    result=patchSolve(parts);
    const failed=parts.filter((p,i)=>p.kind==='fuse'&&!p.open&&Math.abs(result.amps[i])>p.value+1e-9);
    if(!failed.length)return result;
    failed.forEach(p=>p.open=true);
  }while(true);
}
function patchMeter(parts,result,mode,probes) {
  if(probes.length!==2)return 'Place probes';
  const [a,b]=probes;
  if(mode==='ohms'){
    const passive=parts.filter(p=>p.kind!=='cell'),r=patchSolve(passive,[a,b]);
    if(parts.some(p=>p.kind==='cell' && [a,b].some(n=>result.island[n]===result.island[p.a])))return 'Remove battery';
    return r.island[a]===r.island[b]?Math.abs(r.volts[a]-r.volts[b]).toFixed(2)+' Ω':'OL · open';
  }
  return result.island[a]===result.island[b]?(Math.abs(result.volts[a]-result.volts[b])<.0001?0:result.volts[a]-result.volts[b]).toFixed(2)+' V':'Floating';
}
function patchFinish(ctx,y,h,colours) {
  const gradient=ctx.createLinearGradient(0,y,0,y+h);
  colours.forEach((c,i)=>gradient.addColorStop(i/(colours.length-1),c));return gradient;
}
function patchDrawPart(ctx,p,current,span,withText){
  const silver=patchFinish(ctx,-7,14,['#52666d','#f7f1d6','#819398','#374a50']);
  const brass=patchFinish(ctx,-8,16,['#7b5125','#ffe8a2','#d3a55b','#65421c']);
  const l=span/2-6;
  ctx.lineCap='round';
  for(const dir of [-1,1]){line(ctx,dir*l,1,dir*15,1,'#101e24',5);line(ctx,dir*l,0,dir*15,0,silver,3.6);}
  if(p.kind==='wire'){
    line(ctx,-l+4,0,l-4,0,'#133b42',8);line(ctx,-l+5,-1,l-5,-1,'#7ec7bc',4);
  }else if(p.kind==='cell'){
    roundBox(ctx,-30,-13,60,26,4,patchFinish(ctx,-13,26,['#51565a','#343c44','#1c252b','#41474c']),'#121d21');
    roundBox(ctx,-30,-13,20,26,3,patchFinish(ctx,-13,26,['#824c33','#f8bb81','#c97947','#75412d']));
    roundBox(ctx,-34,-6,5,12,1,silver);
    textAt(ctx,'+',-21,0,'#38241d',15,'center');textAt(ctx,'−',22,0,'#f2e8c9',15,'center');
  }else if(p.kind==='lamp'){
    roundBox(ctx,-27,-11,54,22,5,brass);
    const power=current*current*p.value, glow=Math.min(1,Math.sqrt(power/2.8));
    if(glow>.01){const halo=ctx.createRadialGradient(0,0,4,0,0,35);halo.addColorStop(0,'rgba(255,210,102,'+glow*.85+')');halo.addColorStop(1,'#ffcd5800');circle(ctx,0,0,35,halo);}
    const bulb=ctx.createRadialGradient(-5,-7,1,0,0,17);
    bulb.addColorStop(0,glow>.02?'#fff9cc':'#e0efec');bulb.addColorStop(.45,glow>.02?'#ffd880':'#738c92');bulb.addColorStop(1,'#334c58');
    circle(ctx,0,0,17,bulb,'#c5d9da',1.5);
    for(let j=-2;j<2;j++)line(ctx,j*3,j%2?3:-2,(j+1)*3,(j+1)%2?3:-2,glow>.01?'#fff8d2':'#534539',1.6);
  }else if(p.kind==='resistor'){
    roundBox(ctx,-24,-8,48,16,7,patchFinish(ctx,-8,16,['#b38b5b','#f4d4a1','#d9b98b','#96714c']),'#846944');
    const digits=String(p.value),bands=['#282726','#70432d','#ba483a','#e1893f','#ecc551','#54875c','#4c7198','#946e9c','#888b86','#f7eee2'];
    [bands[+digits[0]],bands[+digits[1]],bands[digits.length-2],'#b39242'].forEach((c,i)=>roundBox(ctx,[-15,-7,1,13][i],-7,4,14,1,c));
  }else if(p.kind==='switch'){
    roundBox(ctx,-27,-9,54,18,5,'#293039','#122228');circle(ctx,-19,0,5,brass);circle(ctx,19,0,5,brass);
    line(ctx,-19,0,18,p.open?-18:0,'#dca961',5);line(ctx,-19,-1,18,p.open?-19:-1,'#ffe6ab',2);
  }else if(p.kind==='fuse'){
    roundBox(ctx,-23,-7,46,14,5,'#c7f2f244','#a7d2d6',1);
    if(!p.open)line(ctx,-17,0,17,0,'#f4d49a',1.6);
    else {line(ctx,-17,0,-5,2,'#cda87c',1.5);line(ctx,7,-2,17,0,'#cda87c',1.5);}
    [-24,16].forEach(x=>roundBox(ctx,x,-8,9,16,2,silver));
  }else if(p.kind==='amp'){
    roundBox(ctx,-26,-13,52,26,5,'#e6bd6d','#694f32');
    roundBox(ctx,-22,-8,44,16,2,'#25322d');
    textAt(ctx,withText?Math.abs(current).toFixed(2)+' A':'A',0,0,'#d5efba',11,'center');
  }
}
function patchBoard(ctx,parts,result,opts={}){
  const bg=ctx.createLinearGradient(0,0,700,420);bg.addColorStop(0,'#2b4b50');bg.addColorStop(1,'#10272e');
  ctx.fillStyle=bg;ctx.fillRect(0,0,720,420);
  roundBox(ctx,16,48,688,356,13,'#132e33','#728785',1);
  textAt(ctx,'DC   /   PATCH BOARD',24,24,'#e2ede5',17);
  textAt(ctx,parts.length+' parts',693,25,'#afc8c0',15,'right');
  for(const [a,b] of patchSlots){
    const [x,y]=patchPoint(a),[u,v]=patchPoint(b);
    ctx.setLineDash([2,6]);line(ctx,x,y,u,v,'#5e8179',1.2);ctx.setLineDash([]);
  }
  for(let n=0;n<20;n++){
    const [x,y]=patchPoint(n);if(n<5)textAt(ctx,String(n+1),x,61,'#abc2b9',13,'center');
    if(n%5===0)textAt(ctx,patchName(n)[0],35,y,'#abc2b9',13,'center');
  }
  parts.forEach((p,i)=>{
    const [x,y]=patchPoint(p.a),[u,v]=patchPoint(p.b),mx=(x+u)/2,my=(y+v)/2;
    const amp=result.amps[i];ctx.save();ctx.translate(mx,my);ctx.rotate(Math.atan2(v-y,u-x));
    if(opts.selected===i)roundBox(ctx,-38,-19,76,38,7,'#93d6b91a','#9bdebb',1.7);
    const flipped=p.kind==='amp' && (u<x||v<y);if(flipped)ctx.rotate(Math.PI);
    patchDrawPart(ctx,p,amp,Math.hypot(u-x,v-y),true);if(flipped)ctx.rotate(-Math.PI);
    if(opts.flow && Math.abs(amp)>.00005){
      const dir=Math.sign(amp)*(opts.flow==='electron'?-1:1);
      arrow(ctx,-10*dir,-22,10*dir,-22,'#a0e8cd',2,6);
      if(opts.time!=null){
        const len=Math.hypot(u-x,v-y)-20;
        const along=((opts.time*(18+Math.min(Math.abs(amp),1)*36))%len-len/2)*dir;
        circle(ctx,along,-22,2.8,'#ffe3a0');
      }
    }ctx.restore();
    const label=p.kind==='cell'?p.value+' V':p.kind==='lamp'||p.kind==='resistor'?p.value+' Ω':p.kind==='fuse'?(p.open?'BLOWN':p.value+' A'):p.kind==='switch'?(p.open?'OPEN':'CLOSED'):'';
    if(label){const vertical=x===u;textAt(ctx,label,mx+(vertical?21:0),my+(vertical?0:22),'#f2e7c8',12,vertical?'left':'center');}
  });
  for(let n=0;n<20;n++){
    const [x,y]=patchPoint(n),probe=opts.probes?.indexOf(n)??-1;
    circle(ctx,x,y,9,'#0c2026');circle(ctx,x,y-1,7,'#a18e64','#cfbc84');circle(ctx,x,y-1,3.5,'#263332');
    if(opts.start===n||probe>=0){
      circle(ctx,x,y,12,null,probe===0?'#f38f83':probe===1?'#d1e0e7':'#a7eaca',2.6);
      if(probe>=0)textAt(ctx,probe===0?'+':'−',x+14,y-12,'#fff',15,'center');
    }
  }
}
function setupPatchBench() {
  const ctx=sceneContext(),canvas=ctx.canvas,stage=canvas.parentElement;
  let parts=patchExample('lamp'), tool='inspect',selected=1,start=null,probes=[],focus=0,showFocus=false;
  let result, pointerStart=null,frame=0,lastTime=0;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const history=[];
  simulationControls(`
    <div class="control"><label for="patch-example">Starting board</label><select id="patch-example"><option value="lamp">Switched lamp</option><option value="empty">Empty board</option><option value="parallel">Two parallel branches</option></select><button class="button" id="patch-load">Load board</button></div>
    <div class="control"><label for="patch-flow">Current arrows</label><select id="patch-flow"><option value="">Hidden</option><option value="conventional">Conventional current</option><option value="electron">Electron flow</option></select></div>
    <div class="control" id="patch-inspector"></div>
    <button class="button" id="patch-undo">Undo last edit</button>
    <p class="hint">The battery has 0.20 Ω internal resistance. Each lead, closed switch, intact fuse and ammeter adds 0.01 Ω.</p>`);
  const tray=document.createElement('div');tray.className='patch-tray';
  const hint=document.createElement('p');hint.className='scene-hint';hint.setAttribute('role','status');
  stage.after(hint,tray);
  const tools={inspect:'Inspect',...patchParts,volts:'Voltmeter',ohms:'Ohmmeter'};
  const buttons=new Map();
  for(const [key,label] of Object.entries(tools)){
    const btn=document.createElement('button');btn.type='button';btn.className='patch-tool';btn.dataset.part=key;
    const icon=document.createElement('canvas');icon.width=108;icon.height=52;icon.setAttribute('aria-hidden','true');
    const g=icon.getContext('2d');g.scale(1.5,1.5);g.translate(36,17);
    if(patchParts[key])patchDrawPart(g,patchPart(key,0,1),0,68,false);
    else if(key==='inspect'){circle(g,-4,-3,7,null,'#c7dacd',3);line(g,2,3,10,11,'#c7dacd',3);}
    else {roundBox(g,-17,-10,34,20,6,'#d9bd75');textAt(g,key==='volts'?'V':'Ω',0,0,'#25372e',16,'center');}
    const title=document.createElement('span');title.textContent=label;btn.append(icon,title);tray.append(btn);buttons.set(key,btn);
    btn.addEventListener('click',()=>choose(key));
    if(patchParts[key]){
      btn.draggable=true;btn.addEventListener('dragstart',e=>{choose(key);e.dataTransfer.setData('text/plain','patch:'+key);e.dataTransfer.effectAllowed='copy';});
    }
  }
  const socketMenu=document.createElement('select');
  socketMenu.id='patch-socket';
  for(let n=0;n<20;n++)socketMenu.add(new Option(patchName(n),n));
  const label=document.createElement('label');
  label.htmlFor=socketMenu.id;
  label.textContent='Board socket';
  const use=document.createElement('button');
  use.className='button';
  use.type='button';
  use.textContent='Choose socket';
  use.onclick=()=>socket(+socketMenu.value);
  const entry=document.createElement('details');
  entry.innerHTML='<summary>Choose sockets by name</summary><p class="hint">Select a tool, then choose each socket in turn. Use neighbouring sockets for parts.</p>';
  entry.append(label,socketMenu,use);
  $('#patch-inspector').before(entry);
  const inspector=$('#patch-inspector'),preset=$('#patch-example'),flow=$('#patch-flow');
  function status(message){hint.textContent=message;}
  function choose(key){
    const prev=tool;tool=key;start=null;
    if(key==='volts'||key==='ohms'){
      if(prev!==key)probes=[];
      status('Choose two sockets. The first is the red probe (+) and the second is the black probe (−).');
    }else if(key==='inspect')status('Choose a part or its two sockets to inspect it. Select a switch to open or close it.');
    else status('Place '+tools[key].toLowerCase()+' on a dotted gap, or join two neighbouring sockets.');
    render();
  }
  function snapshot(){history.push(JSON.stringify({parts,selected}));if(history.length>60)history.shift();}
  function paint(time){
    const animate=flow.value&&!motion.matches && result.amps.some(a=>Math.abs(a)>.00005);
    patchBoard(ctx,parts,result,{selected,start,probes:tool==='volts'||tool==='ohms'?probes:[],flow:flow.value,time:animate?time/1000:null});
    if(showFocus){const [x,y]=patchPoint(focus);circle(ctx,x,y,16,null,'#fff',2);}
    if(animate && !frame)frame=requestAnimationFrame(tick);
  }
  function tick(time){
    frame=0;
    if(time-lastTime>=45){lastTime=time;paint(time);}
    else frame=requestAnimationFrame(tick);
  }
  function render(){
    result=patchSettle(parts);
    cancelAnimationFrame(frame);frame=0;paint(performance.now());
    buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===tool)));
    const cell=parts.findIndex(p=>p.kind==='cell'),p=parts[selected];
    const current=i=>Math.abs(result.amps[i]||0).toFixed(2)+' A';
    const metering=tool==='volts'||tool==='ohms';
    writeMeasures([['Battery current',cell>=0?current(cell):'No battery'],['Selected branch',p?current(selected):'—'],[tool==='ohms'?'Ohmmeter':'Voltmeter',metering?patchMeter(parts,result,tool,probes):'—']], {parts, result, cell, selected, tool, probes},
      'Rows A to D, columns 1 to 5. ' + (parts.length ? parts.map((part,i) => {
        const state = part.kind === 'switch' || part.kind === 'fuse' ? (part.open ? ' open' : ' closed') : '';
        const rating = {cell:' V', resistor:' Ω', lamp:' Ω', fuse:' A'}[part.kind];
        return patchParts[part.kind] + ' ' + patchName(part.a) + ' to ' + patchName(part.b) +
          (rating ? ' ' + part.value + rating : '') + state + ', current ' + current(i);
      }).join('. ') : 'Empty board.'));
    const undo=$('#patch-undo');
    if(!history.length && document.activeElement===undo) {
      (entry.open ? socketMenu : buttons.get(tool)).focus();
    }
    undo.disabled=!history.length;
    // Preserve focus while an inspector control is being adjusted.
    const signature=JSON.stringify([selected,p]);
    if(inspector.dataset.state===signature)return;
    const focused=inspector.contains(document.activeElement)?document.activeElement.id:'';
    inspector.dataset.state=signature;inspector.replaceChildren();
    const heading=document.createElement('strong');heading.textContent=p?patchParts[p.kind]+' · '+patchName(p.a)+'–'+patchName(p.b):'Select a part to inspect it';inspector.append(heading);
    if(!p){
      if(focused)undo.focus();
      return;
    }
    const action=(label,id,change)=>{const b=document.createElement('button');b.className='button';b.textContent=label;b.id=id;b.onclick=()=>{snapshot();change();render();};inspector.append(b);};
    const values=p.kind==='resistor'?[10,12,20,100,200]:p.kind==='fuse'?[.15,.3]:p.kind==='cell'?[1.5,3,4.5,6,9,12]:null;
    if(values){
      const label=document.createElement('label');label.htmlFor='patch-value';
      const unit=p.kind==='cell'?'V':p.kind==='resistor'?'Ω':'A';
      label.textContent=p.kind==='fuse'?'Fuse rating':p.kind==='cell'?'Battery voltage':'Resistance';
      const sel=document.createElement('select');sel.id='patch-value';
      values.forEach(v=>sel.add(new Option(v+' '+unit,String(v))));sel.value=String(p.value);
      sel.onchange=()=>{snapshot();p.value=+sel.value;render();};inspector.append(label,sel);
    }
    if(p.kind==='switch')action(p.open?'Close switch':'Open switch','patch-toggle',()=>p.open=!p.open);
    if(p.kind==='cell')action('Reverse battery','patch-flip',()=>{[p.a,p.b]=[p.b,p.a];});
    if(p.kind==='fuse'&&p.open)action('Replace blown fuse','patch-replace',()=>p.open=false);
    action('Remove part','patch-remove',()=>{parts.splice(selected,1);selected=-1;});
    if(focused)(document.getElementById(focused) || undo).focus();
  }
  function atSlot(a,b){
    const idx=parts.findIndex(p=>(p.a===a&&p.b===b)||(p.a===b&&p.b===a));
    if(idx>=0){
      selected=idx;
      if(tool==='inspect'&&parts[idx].kind==='switch'){snapshot();parts[idx].open=!parts[idx].open;}
      status(patchParts[parts[idx].kind]+' selected. Use the part controls to change or remove it.');
    }else if(patchParts[tool]){
      if(tool==='cell'&&parts.some(p=>p.kind==='cell')){status('This bench supports one battery. Select the existing one to change or remove it.');return render();}
      snapshot();parts.push(patchPart(tool,a,b));selected=parts.length-1;
      status(tools[tool]+' placed between '+patchName(a)+' and '+patchName(b)+'.');
    }else {selected=-1;status('Choose a part from the tray to fill this gap.');}
    render();
  }
  function socket(n){
    focus=n;
    socketMenu.value=String(n);
    if(tool==='volts'||tool==='ohms'){
      probes=probes.length===1?[probes[0],n]:[n];status(probes.length===1?'Red probe at '+patchName(n)+'. Choose the black probe socket.':'Probes at '+probes.map(patchName).join(' and ')+'. '+patchMeter(parts,result,tool,probes));render();return;
    }
    if(start===null){start=n;status('From '+patchName(n)+'. Choose a neighbouring socket.');render();return;}
    const a=start;start=null;
    if(patchSlots.some(([x,y])=>(x===a&&y===n)||(y===a&&x===n)))atSlot(a,n);
    else {status('Choose two neighbouring sockets in the same row or column.');render();}
  }
  function hit(e){
    const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)*720/rect.width,y=(e.clientY-rect.top)*420/rect.height;
    let best=null,dist=Infinity;
    for(let n=0;n<20;n++){const [u,v]=patchPoint(n),d=Math.hypot(x-u,y-v);if(d<24&&d<dist){dist=d;best={node:n};}}
    if(best)return best;
    for(const [a,b] of patchSlots){const [u,v]=patchPoint(a),[s,t]=patchPoint(b),d=Math.hypot(x-(u+s)/2,y-(v+t)/2);if(d<40&&d<dist){dist=d;best={a,b};}}
    return best;
  }
  canvas.removeAttribute('aria-hidden');canvas.tabIndex=0;canvas.setAttribute('aria-label','Circuit patch board. Arrow keys move between sockets. Enter chooses a socket. Escape cancels the connection.');
  canvas.style.touchAction='none';canvas.style.cursor='crosshair';
  canvas.onpointerdown=e=>{if(e.button!==0)return;showFocus=false;pointerStart=hit(e);canvas.setPointerCapture(e.pointerId);};
  canvas.onpointercancel=()=>pointerStart=null;
  canvas.onpointerup=e=>{
    const end=hit(e),begin=pointerStart;pointerStart=null;if(!end||!begin)return;
    if(begin.node!=null&&end.node!=null&&begin.node!==end.node){start=null;if(tool==='volts'||tool==='ohms')probes=[];socket(begin.node);socket(end.node);}
    else if(end.node!=null)socket(end.node);
    else if(tool!=='volts'&&tool!=='ohms'){start=null;atSlot(end.a,end.b);}
  };
  canvas.ondragover=e=>e.preventDefault();
  canvas.ondrop=e=>{e.preventDefault();const key=e.dataTransfer.getData('text/plain').replace(/^patch:/,'');const pos=hit(e);if(!patchParts[key]||!pos)return;choose(key);if(pos.node!=null)socket(pos.node);else atSlot(pos.a,pos.b);};
  canvas.onkeydown=e=>{
    const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-5,ArrowDown:5}[e.key];
    if(delta){const next=focus+delta;if(next>=0&&next<20&&(Math.abs(delta)===5||Math.floor(next/5)===Math.floor(focus/5)))focus=next;status('Socket '+patchName(focus)+(start!==null?' · from '+patchName(start):''));}
    else if(e.key==='Enter'||e.key===' ')socket(focus);
    else if(e.key==='Escape'){start=null;probes=[];status('Selection cancelled.');}
    else return;
    e.preventDefault();showFocus=true;render();
  };
  flow.onchange=render;
  $('#patch-load').onclick=()=>{snapshot();parts=patchExample(preset.value);selected=-1;probes=[];choose(parts.length?'inspect':'wire');};
  $('#patch-undo').onclick=()=>{if(!history.length)return;const old=JSON.parse(history.pop());parts=old.parts;selected=old.selected;start=null;probes=[];status('Last edit undone.');render();};
  choose('inspect');
  motion.addEventListener('change',render);
  return ()=>{cancelAnimationFrame(frame);motion.removeEventListener('change',render);};
}
