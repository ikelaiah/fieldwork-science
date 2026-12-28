function prepareStemLibrary() {
  const host=$('#stem-cards');
  if(host.children.length)return;
  for(const lab of stemLabs) {
    const a=document.createElement('a');
    a.className='card stem-entry';a.href='#'+lab.id;a.dataset.id=lab.id;
    a.innerHTML='<div class="card-art"><canvas width="480" height="280" aria-hidden="true"></canvas></div><div class="card-body"><span class="topic">'+lab.subject+' · '+lab.topic+'</span><h3 id="title-'+lab.id+'">'+lab.name+'</h3><p id="summary-'+lab.id+'">'+lab.summary+worksheetLabel(lab.id)+'</p><div class="card-link">Open simulation <span>→</span></div></div>';
    host.append(a);
  }
  for (const id of guideTitles.keys()) addGuideLink(host, id);
  observeCards(host);
  host.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a)lastCard=a;});
}

function drawStemPreview(card) {
  const lab = stemLabs.find(entry => entry.id === card.dataset.id);
  const ctx = card.querySelector('canvas').getContext('2d');
  ctx.setTransform(2/3, 0, 0, 2/3, 0, 0);
  const still = galleryStills[lab.id];
  if (still && hasImage(still)) ctx.drawImage(still, 0, 0, 720, 420);
  else lab.paint(ctx, initialExperiment(lab));
}
