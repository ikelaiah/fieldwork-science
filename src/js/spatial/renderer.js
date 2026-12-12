// The WebGL canvas is composited into the teaching canvas so observations capture
// the same view. A single renderer is reused when moving between experiments.
// Renderer-lifetime assets. The reflection map is filtered by Three.js once and
// shared by all the instruments. The room lights are baked into the map.
let studioAssets;
function studioFor(renderer) {
  if(studioAssets)return studioAssets;
  const w=256,h=128;
  const hdr=renderer.capabilities.isWebGL2 || renderer.extensions.has('OES_texture_half_float_linear');
  const pixels=hdr?new Uint16Array(w*h*4):new Uint8Array(w*h*4);
  const encode=hdr?THREE.DataUtils.toHalfFloat:v=>Math.round(255*Math.min(1,v));
  const clamp=v=>Math.max(0,Math.min(1,v));
  function panel(u,v,x,y,width,height){
    const dx=Math.abs(((u-x+1.5)%1)-.5),dy=Math.abs(v-y);
    return clamp((width/2-dx)*w)*clamp((height/2-dy)*h);
  }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=(x+.5)/w,v=(y+.5)/h;
    const ceiling=clamp((v-.49)*5),bench=.06+.12*Math.max(0,1-Math.abs(v-.26)*3);
    const base=bench*(1-ceiling)+.24*ceiling;
    const window=panel(u,v,.22,.65,.17,.26)*
      (1-.90*panel(u,v,.22,.65,.006,.29))*(1-.84*panel(u,v,.22,.64,.18,.007));
    const strip=panel(u,v,.72,.64,.028,.39),softbox=panel(u,v,.52,.82,.21,.055);
    const edge=panel(u,v,.94,.61,.017,.25);
    const channels=[base*.88+3.7*window+4.6*strip+1.8*softbox+3*edge,
      base+4.1*window+3.8*strip+1.9*softbox+2.1*edge,
      base*1.08+4.6*window+2.8*strip+2.1*softbox+1.3*edge,1];
    for(let c=0;c<4;c++)pixels[(y*w+x)*4+c]=encode(channels[c]);
  }
  const reflection=new THREE.DataTexture(pixels,w,h,THREE.RGBAFormat,hdr?THREE.HalfFloatType:THREE.UnsignedByteType);
  reflection.mapping=THREE.EquirectangularReflectionMapping;reflection.colorSpace=THREE.LinearSRGBColorSpace;
  reflection.minFilter=reflection.magFilter=THREE.LinearFilter;reflection.needsUpdate=true;

  const size=64;
  let seed=4301;
  function noise(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  function finishTexture(brushed){
    const data=new Uint8Array(size*size*4);
    for(let row=0;row<size;row++){
      const stripe=noise();
      for(let col=0;col<size;col++){
        const value=Math.round(brushed?150+84*stripe+20*noise():194+60*noise());
        data.set([value,value,value,255],4*(row*size+col));
      }
    }
    const texture=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);
    texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(3,3);
    texture.magFilter=THREE.LinearFilter;texture.minFilter=THREE.LinearMipmapLinearFilter;
    texture.generateMipmaps=true;texture.needsUpdate=true;return texture;
  }
  const brushed=finishTexture(true),pebble=finishTexture(false);
  const backdrop=document.createElement('canvas');backdrop.width=256;backdrop.height=128;
  const pen=backdrop.getContext('2d'),wall=pen.createLinearGradient(0,0,0,128);
  wall.addColorStop(0,'#34454f');wall.addColorStop(.45,'#62767a');wall.addColorStop(.62,'#596665');wall.addColorStop(1,'#394747');
  pen.fillStyle=wall;pen.fillRect(0,0,256,128);
  const glow=pen.createRadialGradient(22,25,2,22,25,102);glow.addColorStop(0,'#eef4e852');glow.addColorStop(1,'#e4e7d800');pen.fillStyle=glow;pen.fillRect(0,0,256,128);
  const background=new THREE.CanvasTexture(backdrop);background.colorSpace=THREE.SRGBColorSpace;
  // Tiny repeating albedo tile for porous foam and cut stone. Mipmaps keep
  // the fine pores from shimmering on a distant object.
  const grain=document.createElement('canvas');grain.width=grain.height=64;
  const brush=grain.getContext('2d');brush.fillStyle='#f1eee9';brush.fillRect(0,0,64,64);
  for(let i=0;i<370;i++){
    const x=noise()*64,y=noise()*64,r=.3+noise()*1.35;
    brush.fillStyle=i%4?'#66605943':'#4f49484f';
    brush.beginPath();brush.ellipse(x,y,r,r*.68,0,0,2*Math.PI);brush.fill();
  }
  const pores=new THREE.CanvasTexture(grain);pores.colorSpace=THREE.SRGBColorSpace;
  pores.wrapS=pores.wrapT=THREE.RepeatWrapping;pores.repeat.set(3,2);
  studioAssets={reflection,background,
    porous:{map:pores,metalness:0,roughness:.95,envMapIntensity:.33},
    steel:{metalness:.96,roughness:.35,roughnessMap:brushed,envMapIntensity:1.24},
    brass:{metalness:.93,roughness:.31,roughnessMap:brushed,envMapIntensity:1.16},
    copper:{metalness:.95,roughness:.28,roughnessMap:brushed,envMapIntensity:1.25},
    plastic:{metalness:0,roughness:.39,roughnessMap:pebble,envMapIntensity:.86},
    rubber:{metalness:0,roughness:.90,roughnessMap:pebble,envMapIntensity:.43},
    glass:{metalness:0,roughness:.055,transparent:true,opacity:.045,depthWrite:false,envMapIntensity:1.45,glassWall:true}};
  return studioAssets;
}

// A thin glass wall reflects more at grazing angles. Composite its specular
// light separately from its faint tint so the marks and liquid remain visible.
function glassHighlights(shader){
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    float facing=clamp(dot(normal,normalize(vViewPosition)),0.0,1.0);
    float rim=pow(1.0-facing,4.0);
    vec3 reflected=reflectedLight.directSpecular+reflectedLight.indirectSpecular;
    float peak=max(reflected.r,max(reflected.g,reflected.b));
    float coverage=clamp(diffuseColor.a+rim*0.58+peak*0.68,0.035,0.94);
    outgoingLight=(diffuseColor.rgb*(diffuseColor.a+0.14*rim)+reflected)/coverage;
    diffuseColor.a=coverage;
    #include <opaque_fragment>
  `);
}

// A narrow bevel catches light along a moulded case or machined casting.
// Small marks and sheet parts keep their original rectangular geometry.
function housingGeometry(w,h,d,radius){
  const geometry=new THREE.BoxGeometry(w,h,d,3,3,3),pos=geometry.attributes.position,norm=geometry.attributes.normal;
  const half=[w/2,h/2,d/2],r=Math.min(radius,...half.map(n=>n*.45));
  const p=new THREE.Vector3(),inner=new THREE.Vector3(),normal=new THREE.Vector3();
  for(let i=0;i<pos.count;i++){
    p.fromBufferAttribute(pos,i);
    for(let k=0;k<3;k++){
      const n=p.getComponent(k),extent=half[k],innerExtent=extent-r;
      p.setComponent(k,Math.sign(n)*(Math.abs(n)>extent*.8?extent:innerExtent));
      inner.setComponent(k,Math.max(-innerExtent,Math.min(innerExtent,p.getComponent(k))));
    }
    normal.copy(p).sub(inner).normalize();p.copy(inner).addScaledVector(normal,r);
    pos.setXYZ(i,p.x,p.y,p.z);norm.setXYZ(i,normal.x,normal.y,normal.z);
  }
  return geometry;
}

let labRenderer;
function openModel(width, height, background,benchBackdrop=false) {
  if (labRenderer === undefined) {
    try {
      labRenderer = new THREE.WebGLRenderer({antialias:true, alpha:false, powerPreference:'low-power'});
      labRenderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6));
      labRenderer.setClearColor(0x172936);
    } catch { labRenderer = null; }
  }
  if (!labRenderer || labRenderer.getContext().isContextLost()) return null;
  labRenderer.setSize(width, height, false);
  const scene = new THREE.Scene();
  const finishes=studioFor(labRenderer);
  scene.background=benchBackdrop?finishes.background:new THREE.Color(background);
  const camera = new THREE.PerspectiveCamera(34,width/height,.05,120);
  scene.add(new THREE.HemisphereLight(0xe6eff5,0x8d7562,.91));
  const light = new THREE.DirectionalLight(0xffefdc,2.15);
  light.position.set(-3,6,4);
  scene.add(light);
  const fill = new THREE.DirectionalLight(0xc1dde8,.68);
  fill.position.set(4,2,-3);
  scene.add(fill);
  scene.environment=finishes.reflection;
  const textures=new Set();
  function mesh(geometry, colour, options={}, parent=scene) {
    const {glassWall,...surface}=options;
    const material=new THREE.MeshStandardMaterial({color:colour,roughness:.62,metalness:0,...surface});
    if(glassWall){
      material.onBeforeCompile=glassHighlights;
      material.customProgramCacheKey=()=>'thin-glass-v1';
      material.forceSinglePass=true;
    }
    if(material.map && material.map!==finishes.porous.map) textures.add(material.map);
    const object = new THREE.Mesh(geometry,material);
    parent.add(object);
    return object;
  }
  function box(x,y,z,w,h,d,colour,options={},parent) {
    const {bevel,...surface}=options;
    const geometry=bevel?housingGeometry(w,h,d,bevel):new THREE.BoxGeometry(w,h,d);
    const part=mesh(geometry,colour,surface,parent);
    part.position.set(x,y,z);
    return part;
  }
  function rod(a,b,r,colour,options,parent) {
    const from=new THREE.Vector3(...a), to=new THREE.Vector3(...b);
    const axis=to.clone().sub(from);
    const part=mesh(new THREE.CylinderGeometry(r,r,axis.length(),16),colour,options,parent);
    part.position.copy(from).lerp(to,.5);
    part.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),axis.normalize());
    return part;
  }
  function point(x,y,z,r,colour) {
    const obj=mesh(new THREE.SphereGeometry(r,18,12),colour);
    obj.position.set(x,y,z);
    return obj;
  }
  // Three's unit skybox leaves gaps with a wide parallel projection. Frame the
  // corresponding part of the panorama as a screen background for these views.
  let roomCrop;
  const direction=new THREE.Vector3();
  function draw(ctx,x=0,y=0,viewCamera=camera) {
    const background=scene.background;
    if(viewCamera.isOrthographicCamera && background?.mapping===THREE.EquirectangularReflectionMapping){
      if(!roomCrop){
        roomCrop=background.clone();roomCrop.mapping=THREE.UVMapping;
        roomCrop.wrapS=THREE.RepeatWrapping;roomCrop.needsUpdate=true;
      }
      viewCamera.getWorldDirection(direction);
      const horizontal=Math.atan(Math.tan(17*Math.PI/180)*width/height)/Math.PI;
      roomCrop.repeat.set(horizontal,34/180);
      roomCrop.offset.set(.5+Math.atan2(direction.z,direction.x)/(2*Math.PI)-horizontal/2,
        Math.max(0,Math.min(1-roomCrop.repeat.y,.5+Math.asin(direction.y)/Math.PI-roomCrop.repeat.y/2)));
      scene.background=roomCrop;
    }
    try {labRenderer.render(scene,viewCamera);} finally {scene.background=background;}
    ctx.drawImage(labRenderer.domElement,x,y,width,height);
  }
  function dispose() {
    scene.traverse(object=>{
      if(object.isInstancedMesh)object.dispose();
      object.geometry?.dispose();
      object.material?.dispose();
    });
    roomCrop?.dispose();
    for (const texture of textures) texture.dispose();
    labRenderer.renderLists.dispose();
  }
  // Render fine planetary detail at the teaching canvas resolution, including on 1x displays.
  function highResolution(){
    const scale=2/labRenderer.getPixelRatio();
    labRenderer.setSize(width*scale,height*scale,false);
  }
  return {scene,camera,keyLight:light,highResolution,mesh,box,rod,point,draw,dispose,finishes};
}
