const rippleScale = 39;

function drawRipples(ctx, frequency, speed, phase, markers) {
  scenePanel(ctx, '#163340');
  fitImage(ctx, seniorAssets.ripple, 0, 0, 720, 420);
  const cx = 154;
  const cy = 210;
  const wavelength = speed / frequency;
  const spacing = wavelength * rippleScale;
  const offset = phase * spacing;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(37, 37, 646, 346, 12);
  ctx.clip();
  for (let radius = offset; radius <= 600; radius += spacing) {
    if (radius < 3) continue;
    const strength = Math.max(.13, .69 - radius / 1090);
    circle(ctx, cx, cy, radius + 3, null, `rgba(11,35,55,${strength * .9})`, 3.8);
    circle(ctx, cx, cy, radius, null, `rgba(191,241,235,${strength})`, 2.2);
  }
  circle(ctx, cx, cy, 10, '#b5b6bb', '#fff2dd', 1.4);
  circle(ctx, cx, cy, 4, '#524b61');
  ctx.restore();

  roundBox(ctx, 38, 38, 202, 38, 8, '#142433df');
  textAt(ctx, 'Ripples in shallow water', 52, 58, '#e9fbf6', 16);
  const marker = Math.max(1, Math.ceil((65 - offset) / spacing));
  const rulerX = cx + marker * spacing + offset;
  const rulerEnd = rulerX + spacing;
  if (markers) {
    const [a, b] = markers.map(value => cx + value * rippleScale);
    line(ctx, a, cy + 34, b, cy + 34, '#fff2bb', 2);
    for (const [i,x] of [a,b].entries()) {
      line(ctx, x, cy - 22, x, cy + 34, '#261f2c', 4);
      line(ctx, x, cy - 22, x, cy + 34, '#ffe6ad', 2);
      circle(ctx, x, cy - 30, 11, '#fff2bb', '#473b36');
      textAt(ctx, i ? 'B' : 'A', x, cy - 30, '#25343b', 13, 'center');
    }
  } else if (rulerEnd < 680) {
    const rulerY = cy;
    arrow(ctx, rulerX, rulerY, rulerEnd, rulerY, '#ffe6ad', 2.1);
    arrow(ctx, rulerEnd, rulerY, rulerX, rulerY, '#ffe6ad', 2.1);
    line(ctx, rulerX, rulerY - 13, rulerX, rulerY + 13, '#ffe6ad', 1.4);
    line(ctx, rulerEnd, rulerY - 13, rulerEnd, rulerY + 13, '#ffe6ad', 1.4);
    const middle = (rulerX + rulerEnd) / 2;
    roundBox(ctx, middle - 40, rulerY + 14, 80, 25, 5, '#172e3be6');
    textAt(ctx, `${wavelength.toFixed(2)} cm`, middle, rulerY + 27, '#ffefbd', 14, 'center');
  }
  const scaleX = 50;
  const scaleY = 350;
  roundBox(ctx, scaleX - 12, scaleY - 22, 166, 49, 7, '#172c39e5');
  line(ctx, scaleX, scaleY, scaleX + rippleScale * 3, scaleY, '#f4efe4', 1.8);
  for (let i = 0; i <= 3; i++) {
    const x = scaleX + i * rippleScale;
    line(ctx, x, scaleY - 4, x, scaleY + 5, '#f4efe4', 1.8);
    textAt(ctx, String(i), x, scaleY + 14, '#f4efe4', 12, 'center');
  }
  textAt(ctx, 'cm', scaleX + 133, scaleY + 14, '#f4efe4', 12);
}

function setupRipples() {
  const ctx = sceneContext();
  simulationControls(`
    <div class="control" id="tank-camera"><label for="tank-view">Tank view</label><select id="tank-view"><option value="surface">3D water surface</option><option value="plan">Overhead measuring view</option></select></div>
    <div class="control" id="tank-tilt-control"><label for="tank-tilt">Viewing elevation</label><input type="range" id="tank-tilt" min="22" max="75" value="36"></div>
    <div class="control" id="tank-turn-control"><label for="tank-turn">Camera orbit (°)</label><input type="range" id="tank-turn" min="-22" max="22" value="7"></div>
    <div class="control"><label for="ripple-frequency">Frequency <output id="ripple-frequency-value">1.0 Hz</output></label>
      <input id="ripple-frequency" type="range" min="0.8" max="3" step="0.1" value="1"></div>
    <div class="control"><label for="ripple-speed">Wave speed <output id="ripple-speed-value">2.4 cm/s</output></label>
      <input id="ripple-speed" type="range" min="1" max="3.2" step="0.1" value="2.4"></div>
    <div class="control"><label class="check-label" for="ripple-slow"><input id="ripple-slow" type="checkbox" checked> Slow-motion playback</label></div>
    <div class="control-rows"><button class="button primary" type="button" id="ripple-play">Play ripples</button>
      <button class="button" type="button" id="ripple-step">Step ¼ cycle</button></div>
    <div class="control"><label class="check-label"><input id="ripple-measure" type="checkbox"> Measure crests myself</label></div>
    <div id="ripple-markers" class="control-pairs" hidden>
      <div class="control"><label for="marker-a">Marker A</label><input type="range" id="marker-a" min="0" max="12" step=".05" value="2"></div>
      <div class="control"><label for="marker-b">Marker B</label><input type="range" id="marker-b" min="0" max="12" step=".05" value="5"></div>
    </div>`);
  const frequency = $('#ripple-frequency');
  const speed = $('#ripple-speed');
  const slow = $('#ripple-slow');
  const play = $('#ripple-play');
  let frame = 0;
  let phase = .42;
  let lastTime;
  const measure = $('#ripple-measure');
  const markerA = $('#marker-a'), markerB = $('#marker-b');
  let activeMarker;
  const tank=makeTank(()=>draw()),view=$('#tank-view'),tilt=$('#tank-tilt'),turn=$('#tank-turn');
  if(!tank){view.value='plan';$('#tank-camera').hidden=true;}
  const draw = () => {
    const surface=tank && view.value==='surface';
    $('#tank-tilt-control').hidden=$('#tank-turn-control').hidden=!surface;
    if(surface) {
      tank.paint(ctx,+frequency.value,+speed.value,phase,+tilt.value,+turn.value);
      roundBox(ctx,18,16,183,34,6,'#233439ec');
      textAt(ctx,'Water surface · 3D',31,34,'#ecf6ef',16);
    } else drawRipples(ctx,+frequency.value,+speed.value,phase,measure.checked?[+markerA.value,+markerB.value]:null);
  };
  view.addEventListener('change',()=>{
    if(view.value==='surface'){measure.checked=false;$('#ripple-markers').hidden=true;}
    render();
  });
  tilt.addEventListener('input',draw);
  turn.addEventListener('input',draw);
  const surfaceDrag=tank && sceneGesture([0,0,720,420], 'Drag the water surface to turn the tank.', horizontalOrbitDrag(turn, .19, draw));
  const markerDrag=sceneGesture([143, 162, 537, 93], 'Select “Measure crests myself”, then drag markers A and B onto neighbouring crests along the horizontal line.', (x, y, start) => {
    if (!measure.checked) return false;
    const pos = (x - 154) / rippleScale;
    if (start) activeMarker = Math.abs(pos - markerA.value) <= Math.abs(pos - markerB.value) ? markerA : markerB;
    activeMarker.value = pos;
    render();
  });
  measure.addEventListener('change', () => {
    pause();
    if(measure.checked)view.value='plan';
    $('#ripple-markers').hidden = !measure.checked;
    render();
  });
  for (const marker of [markerA, markerB]) marker.addEventListener('input', render);

  function render() {
    const surface=view.value==='surface';
    if(surfaceDrag)surfaceDrag.setVisible(surface);
    markerDrag.setVisible(!surface);
    const f = +frequency.value;
    const v = +speed.value;
    $('#ripple-frequency-value').textContent = `${f.toFixed(1)} Hz`;
    $('#ripple-speed-value').textContent = `${v.toFixed(1)} cm/s`;
    frequency.setAttribute('aria-valuetext', `${f.toFixed(1)} hertz`);
    speed.setAttribute('aria-valuetext', `${v.toFixed(1)} centimetres per second`);
    const wavelength = v / f;
    const crests = [];
    for (let x = phase * wavelength; x <= 12; x += wavelength) {
      if (x * rippleScale >= 3) crests.push(x.toFixed(2));
    }
    for (const marker of [markerA,markerB]) marker.setAttribute('aria-valuetext', marker.value + ' cm');
    writeMeasures([['Frequency', `${f.toFixed(1)} Hz`], ['Wave speed', `${v.toFixed(1)} cm/s`],
      measure.checked ? ['Measured separation', Math.abs(markerA.value - markerB.value).toFixed(2) + ' cm']
        : ['Wavelength', `${(v / f).toFixed(2)} cm`]], {f, v, measuring: measure.checked, a: +markerA.value, b: +markerB.value},
      frame ? 'Pause the waves to read crest positions.' :
        'Crest distances from the source along the measuring line in cm, ' + crests.join(', ') + '.');
    draw();
  }
  function pause() {
    cancelAnimationFrame(frame);
    frame = 0;
    lastTime = undefined;
    play.textContent = 'Play ripples';
  }
  function animate(time) {
    if (lastTime !== undefined) {
      phase = (phase + Math.min(time - lastTime, 80) / 1000 * +frequency.value * (slow.checked ? .25 : 1)) % 1;
    }
    lastTime = time;
    draw();
    frame = requestAnimationFrame(animate);
  }
  function preferenceChange() {
    if (reducedMotion.matches) { pause(); render(); }
    play.hidden = reducedMotion.matches;
    slow.closest('.control').hidden = reducedMotion.matches;
  }
  play.addEventListener('click', () => {
    if (frame) { pause(); render(); }
    else {
      play.textContent = 'Pause ripples';
      frame = requestAnimationFrame(animate);
      render();
    }
  });
  $('#ripple-step').addEventListener('click', () => {
    pause();
    phase = (phase + .25) % 1;
    render();
  });
  frequency.addEventListener('input', render);
  speed.addEventListener('input', render);
  reducedMotion.addEventListener('change', preferenceChange);
  const removeArt = watchImages([seniorAssets.ripple], draw);
  preferenceChange();
  render();
  return () => { pause(); tank?.dispose(); removeArt(); reducedMotion.removeEventListener('change', preferenceChange); };
}


function makeTank(redraw) {
  const model=openModel(720,420,0x22343c,true);
  if(!model) return null;
  const {mesh,box,point,camera}=model;
  const width=17, depth=9;
  box(0,-.45,0,width+.35,.32,depth+.35,0x324852);
  for(const s of [-1,1]) {
    box(0,-.06,s*depth/2,width+.35,.54,.13,0xbac6c9,model.finishes.steel);
    box(s*width/2,-.06,0,.14,.54,depth,0xaab8bc,model.finishes.steel);
  }
  // Cache each resolution on first use; changing phase never allocates geometry.
  const surfaces=new Map();
  function surfaceFor(wavelength){
    const columns=wavelength>=1.6?64:wavelength>=.8?128:256;
    if(!surfaces.has(columns)){
      const geometry=new THREE.PlaneGeometry(width,depth,columns,columns/2);
      geometry.rotateX(-Math.PI/2);surfaces.set(columns,geometry);
    }
    return surfaces.get(columns);
  }
  // Use the same physical wavelength for vertex displacement and optical highlights.
  // The pattern on the tank floor is an illustrative caustic, not a second wave.
  const uniforms={frequency:{value:1},speed:{value:2.4},phase:{value:0},room:{value:model.finishes.reflection}};
  const disposeRoom=scenePanorama(model.scene,'workshop',redraw,{brightness:.65,onLoad:texture=>{uniforms.room.value=texture;}});
  box(0,-.73,0,19,.24,11,0x787970,{roughness:.73,bevel:.05});
  const waterMaterial=new THREE.ShaderMaterial({
    uniforms,
    vertexShader:`
      varying vec2 floorPos;
      varying vec3 surface;
      uniform float frequency, speed, phase;
      void main(){
        vec3 p=position;
        floorPos=p.xz;
        float r=length(p.xz-vec2(-5.2,0.0));
        p.y=0.14*cos(6.283185*(r*frequency/speed-phase))/(1.0+0.11*r);
        surface=(modelMatrix*vec4(p,1.0)).xyz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec2 floorPos;
      varying vec3 surface;
      uniform float frequency,speed,phase;
      uniform sampler2D room;
      void main(){
        vec2 v=floorPos-vec2(-5.2,0.);
        float r=max(length(v),0.001), k=6.283185*frequency/speed;
        float a=k*r-6.283185*phase, amp=0.14/(1.+0.11*r);
        float slope=-amp*k*sin(a)-0.11*amp*cos(a)/(1.+0.11*r);
        vec2 grad=slope*v/r;
        // The wet contact line is just inside the steel lip.
        vec2 walls=vec2(8.43,4.43)-abs(floorPos);
        float wallDist=min(walls.x,walls.y);
        float wet=1.-smoothstep(0.,.13,wallDist);
        grad+=wet*.48*(walls.x<walls.y?vec2(sign(floorPos.x),0.):vec2(0.,sign(floorPos.y)));
        vec3 normal=normalize(vec3(-grad.x,1.,-grad.y));
        vec3 eye=normalize(cameraPosition-surface);
        vec3 reflection=reflect(-eye,normal);
        float fresnel=pow(1.-max(dot(normal,eye),0.),3.);
        vec2 tile=abs(fract((floorPos+grad*.38)*.85)-.5);
        float grout=smoothstep(.464,.492,max(tile.x,tile.y));
        float caustic=pow(max(0.,cos(a-.63)),7.)/(1.+.09*r);
        vec3 colour=mix(vec3(.115,.255,.285),vec3(.24,.42,.43),.5+.38*sin(a));
        colour+=vec3(.19,.24,.223)*caustic;
        colour-=vec3(.026,.044,.036)*grout;
        vec2 uv=vec2(atan(reflection.z,reflection.x)*0.159155+.5,asin(clamp(reflection.y,-1.,1.))*.31831+.5);
        vec3 roomLight=texture2D(room,uv).rgb;
        colour+=roomLight*(.025+.30*fresnel);
        colour+=wet*(.03+.07*fresnel)*vec3(.67,.92,1.);
        gl_FragColor=vec4(colour,1.);
      }`});
  const water=new THREE.Mesh(surfaceFor(2.4),waterMaterial);
  model.scene.add(water);
  const tip=point(-5.2,0,0,.25,0xe4ad67);
  const stem=model.rod([-5.2,0,0],[-5.2,1.17,0],.083,0xd8b475,model.finishes.brass);
  camera.lookAt(0,0,0);
  return {...model,paint(ctx,frequency,speed,phase,view,turn) {
    water.geometry=surfaceFor(speed/frequency);
    uniforms.frequency.value=frequency;
    uniforms.speed.value=speed;
    uniforms.phase.value=phase;
    stem.position.y=.59+.14*Math.cos(2*Math.PI*phase);
    tip.position.y=stem.position.y-.59;
    const elevation=view*Math.PI/180;
    const yaw=turn*Math.PI/180,cos=Math.cos(yaw),sin=Math.sin(yaw);
    // Frame all four corners, including when the long tank is diagonal in the view.
    const tanHalfFov=Math.tan(camera.fov*Math.PI/360);
    let distance=21.8;
    for(const x of [-width/2-.25,width/2+.25])for(const z of [-depth/2-.25,depth/2+.25]){
      const along=x*sin+z*cos,across=x*cos-z*sin;
      const extent=Math.max(Math.abs(across)/camera.aspect,Math.abs(along*Math.sin(elevation))+.45);
      distance=Math.max(distance,along*Math.cos(elevation)+1.04*extent/tanHalfFov);
    }
    const horizontal=distance*Math.cos(elevation);
    camera.position.set(horizontal*sin,distance*Math.sin(elevation),horizontal*cos);
    camera.lookAt(0,0,0);
    model.draw(ctx);
  },dispose(){
    for(const geometry of surfaces.values())if(geometry!==water.geometry)geometry.dispose();
    disposeRoom();model.dispose();
  }};
}
