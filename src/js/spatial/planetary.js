// All planetary views use parallel sunlight and no reflections from the lab room.
function planetaryScene(model, redraw) {
  const {scene,keyLight,camera,mesh}=model;
  model.highResolution();
  scene.environment=null;
  for(const light of [...scene.children])if(light.isLight && light!==keyLight)scene.remove(light);
  keyLight.color.set(0xfff8ee);
  keyLight.intensity=4.25;
  scene.add(new THREE.AmbientLight(0x98b8e6,.075));

  // A fixed field of faint stars keeps repeated observations comparable.
  const sky=document.createElement('canvas');
  sky.height=840;sky.width=Math.round(sky.height*camera.aspect);
  const ink=sky.getContext('2d');
  const shade=ink.createRadialGradient(160,220,0,300,430,660);
  shade.addColorStop(0,'#0e2036');shade.addColorStop(1,'#030711');
  ink.fillStyle=shade;ink.fillRect(0,0,sky.width,sky.height);
  let seed=127;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<430;i++){
    const x=random()*sky.width,y=random()*sky.height,bright=random()**4;
    ink.globalAlpha=.29+.64*bright;
    if(bright>.96)circle(ink,x,y,3,'#78bcff26');
    circle(ink,x,y,.55+bright,'#d2e8ff');
  }
  scene.background=new THREE.CanvasTexture(sky);
  scene.background.colorSpace=THREE.SRGBColorSpace;

  // openModel owns material.map. Track the additional shader and background
  // textures here, and repaint a cold offline load once the images decode.
  const extra=[scene.background],pending=[];
  function whenReady(image,update){
    if(hasImage(image)){update();return;}
    const loaded=()=>{update();redraw();};
    image.addEventListener('load',loaded,{once:true});
    pending.push(()=>image.removeEventListener('load',loaded));
  }
  function texture(image,colour=false){
    const tex=new THREE.Texture(image);
    tex.wrapS=THREE.RepeatWrapping;
    if(colour)tex.colorSpace=THREE.SRGBColorSpace;
    else extra.push(tex);
    whenReady(image,()=>{tex.needsUpdate=true;});
    return tex;
  }
  const land=texture(labPhotos.earthMap,true),clouds=texture(labPhotos.cloudOpacity);
  function earth(parent=scene,geometry=new THREE.SphereGeometry(1,96,64)){
    const globe=mesh(geometry,0xffffff,{map:land,roughness:.94},parent);
    // Both cloud and atmospheric effects live on the globe's own fragments.
    // They follow its UVs, respect the cutaway and receive eclipse shading.
    globe.material.onBeforeCompile=shader=>{
      shader.uniforms.cloudCover={value:clouds};
      shader.fragmentShader='uniform sampler2D cloudCover;\n'+shader.fragmentShader
        .replace('#include <map_fragment>',`
          #include <map_fragment>
          // Blue Marble's deep water is distinctly blue in linear colour.
          vec3 surface=diffuseColor.rgb;
          float ocean=smoothstep(.006,.022,surface.b-max(surface.r,surface.g));
          float cloud=texture2D(cloudCover,vMapUv).r;
          float shade=texture2D(cloudCover,vMapUv+vec2(.0015,.001)).r;
          vec3 sea=vec3(.003,.039,.125)+surface*.54;
          diffuseColor.rgb=mix(surface,sea,ocean)*(1.-.38*shade);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.96,.985,1.),min(.96,cloud*1.27));
        `)
        .replace('#include <roughnessmap_fragment>',`
          #include <roughnessmap_fragment>
          roughnessFactor=mix(.94,.37,ocean*(1.-smoothstep(.0,.35,cloud)));
        `)
        .replace('#include <opaque_fragment>',`
          // Limit the peak from the mathematical point source on calm water.
          outgoingLight-=reflectedLight.directSpecular*.62;
          float sunward=dot(normal,directionalLights[0].direction);
          float rim=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
          float daylight=smoothstep(-.14,.24,sunward);
          vec3 air=vec3(.12,.43,1.)*(.22*pow(rim,2.)+1.08*pow(rim,6.));
          outgoingLight+=air*(.028+.972*daylight);
          outgoingLight+=vec3(.004,.016,.043)*daylight*(1.-max(sunward,0.));
          #include <opaque_fragment>
        `);
    };
    return globe;
  }
  function moon(){
    return mesh(new THREE.SphereGeometry(1,64,48),0xffffff,{
      map:texture(labPhotos.lunarMap,true),bumpMap:texture(labPhotos.moonHeight),
      bumpScale:.009,roughness:1
    });
  }
  function sun(radius){
    const tile=document.createElement('canvas');tile.width=tile.height=640;
    const g=tile.getContext('2d'),map=new THREE.CanvasTexture(tile);
    map.colorSpace=THREE.SRGBColorSpace;extra.push(map);
    function paint(){
      g.clearRect(0,0,640,640);
      sunDisc(g,320,320,128);
      const glow=g.createRadialGradient(320,320,0,320,320,308);
      glow.addColorStop(0,'#fffabe88');glow.addColorStop(.38,'#ffef9e55');
      glow.addColorStop(.42,'#ffbe4c55');glow.addColorStop(.48,'#ff9a2219');
      glow.addColorStop(1,'#ff810000');
      circle(g,320,320,308,glow);map.needsUpdate=true;
    }
    if(!hasImage(solarPhoto))paint();
    whenReady(solarPhoto,paint);
    // A depth-tested disc lets the foreground planet occlude the Sun.
    const disc=new THREE.Sprite(new THREE.SpriteMaterial({map,depthWrite:false}));
    disc.scale.setScalar(radius*5);scene.add(disc);
    return disc;
  }
  return {earth,moon,sun,dispose(){
    for(const cancel of pending)cancel();
    for(const tex of extra)tex.dispose();
  }};
}
