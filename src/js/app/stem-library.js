function prepareStemLibrary() {
  const host=$('#stem-cards');
  if(host.children.length)return;
  for(const lab of stemLabs) {
    const a=document.createElement('a');
    a.className='card stem-entry';a.href='#'+lab.id;a.dataset.id=lab.id;
    a.setAttribute('aria-labelledby','title-'+lab.id);
    a.setAttribute('aria-describedby','summary-'+lab.id);
    a.innerHTML='<div class="card-art"><canvas width="480" height="280" aria-hidden="true"></canvas></div><div class="card-body"><span class="topic">'+lab.subject+' · '+lab.topic+'</span><h3 id="title-'+lab.id+'">'+lab.name+'</h3><p id="summary-'+lab.id+'">'+lab.summary+worksheetLabel(lab.id)+'</p><div class="card-link">Open simulation <span>→</span></div></div>';
    host.append(a);
  }
  function drawPreviews(){
    for(const [i,lab] of stemLabs.entries()){
      const ctx=host.children[i].querySelector('canvas').getContext('2d');ctx.setTransform(2/3,0,0,2/3,0,0);
      const still=galleryStills[lab.id];
      if(still && hasImage(still))ctx.drawImage(still,0,0,720,420);else lab.paint(ctx,initialExperiment(lab));
    }
  }
  const queuePreviews=onNextFrame(drawPreviews);
  drawPreviews();
  for(const image of [...Object.values(galleryStills),...Object.values(stemPhotos),photo,solarPhoto,expansionAssets.earth]) {
    if(!hasImage(image))image.addEventListener('load',queuePreviews,{once:true});
  }
  const search=$('#stem-search'),subject=$('#stem-subject');
  function filter() {
    const words=search.value.toLowerCase().trim().split(/\s+/);
    let count=0;
    stemLabs.forEach((lab,i)=>{
      const text=[lab.name,lab.sourceTopic,lab.topic,lab.subject,lab.summary,lab.keywords,worksheetSearch(lab.id)].join(' ').toLowerCase();
      const show=(!subject.value||subject.value===lab.subject)&&words.every(word=>text.includes(word));
      host.children[i].hidden=!show;
      if(show)count++;
    });
    $('#stem-count').textContent=count+' simulation'+(count===1?'':'s');
    $('#stem-empty').hidden=count>0;
  }
  search.addEventListener('input',filter);
  subject.addEventListener('change',filter);
  $('#stem-clear').addEventListener('click',()=>{subject.value='';search.value='';filter();search.focus();});
  host.addEventListener('click',e=>{const a=e.target.closest('a');if(a)lastCard=a;});
  filter();
}
