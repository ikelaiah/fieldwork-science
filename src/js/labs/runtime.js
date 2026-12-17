const stemLabs=[];
const rangeControl = (key, label, min, max, value, step = 1, unit = '') => ({key, label, min, max, value, step, unit});
const choiceControl = (key, label, options, value = 0) => ({key, label, options, value});
const MATHEMATICS = 'Mathematics';
const SCIENCE = 'Science';
const books={
  algebra:['OpenStax · Elementary Algebra','https://openstax.org/details/books/elementary-algebra-2e'],
  stats:['OpenStax · Introductory Statistics','https://openstax.org/details/books/introductory-statistics-2e'],
  physics:['OpenStax · College Physics','https://openstax.org/details/books/college-physics-2e'],
  biology:['OpenStax · Biology','https://openstax.org/details/books/biology-2e'],
  chemistry:['OpenStax · Chemistry','https://openstax.org/details/books/chemistry-2e'],
  astronomy:['OpenStax · Astronomy','https://openstax.org/details/books/astronomy-2e']
};
function registerStemLab({book, resource = books[book], ...definition}) {
  const entry = {...definition, theme: 'stem', stem: true, resource};
  entry.setup = () => openStemExperiment(entry);
  stemLabs.push(entry);
}
function initialExperiment(lab) {
  return Object.assign(Object.fromEntries(lab.controls.map(c=>[c.key,c.value])),lab.initial?.()||{});
}

function openStemExperiment(lab) {
  let state=initialExperiment(lab);
  const ctx=sceneContext();
  simulationControls(lab.controls.map(c=>c.options?
    '<div class="control"><label for="stem-'+c.key+'">'+c.label+'</label><select id="stem-'+c.key+'">'+c.options.map((o,i)=>'<option value="'+i+'">'+o+'</option>').join('')+'</select></div>':
    '<div class="control"><label for="stem-'+c.key+'">'+c.label+' <output id="out-'+c.key+'"></output></label><input type="range" id="stem-'+c.key+'" min="'+c.min+'" max="'+c.max+'" step="'+c.step+'"></div>').join('')
    +'<div class="control-rows">'+(lab.actions||[]).map((a,i)=>'<button type="button" class="button primary" data-action="'+i+'">'+a[0]+'</button>').join('')
    +'<button id="stem-reset" class="button" type="button">Reset</button></div><p class="feedback" id="stem-note" role="status"></p>');
  let dataRows;
  if(lab.dataTable){
    const details=document.createElement('details'),summary=document.createElement('summary'),table=document.createElement('table');
    details.className='investigation-steps';summary.textContent=lab.dataTable.title;
    table.className='capture-table';table.setAttribute('aria-label',lab.dataTable.title);
    const header=table.createTHead().insertRow();
    for(const title of lab.dataTable.columns){const th=document.createElement('th');th.scope='col';th.textContent=title;header.append(th);}
    dataRows=table.createTBody();details.append(summary,table);$('#readouts').after(details);
  }
  function render() {
    const display=galleryView?.prepare?.(state) ?? state;
    writeMeasures(lab.paint(ctx,display), display, lab.describe?.(display));
    if(dataRows){
      dataRows.replaceChildren();
      for(const values of lab.dataTable.rows(state)){
        const row=dataRows.insertRow();for(const value of values)row.insertCell().textContent=value;
      }
    }
    galleryView?.paint(ctx,display);
    for(const c of lab.controls){
      const input=$('#stem-'+c.key);input.value=state[c.key];
      if(!c.options){
        const text=fmt(state[c.key],3)+(c.unit?' '+c.unit:'');
        $('#out-'+c.key).textContent=text;
        if(c.unit)input.setAttribute('aria-valuetext',text);
      }
    }
    const msg=state.message||lab.hint||lab.question;
    if($('#stem-note').textContent!==msg)$('#stem-note').textContent=msg;
  }
  for(const c of lab.controls) $('#stem-'+c.key).addEventListener(c.options?'change':'input',e=>{
    state[c.key]=+e.target.value;state.message='';
    lab.changed?.(state,c.key);render();
  });
  for(const b of $('#controls').querySelectorAll('[data-action]')) b.addEventListener('click',()=>{
    lab.actions[+b.dataset.action][1](state);render();
  });
  $('#stem-reset').addEventListener('click',()=>{galleryView?.reset?.();state=initialExperiment(lab);render();});
  if(lab.gesture) sceneGesture(lab.gesture.bounds,lab.gesture.hint,(x,y,start)=>{
    lab.gesture.move(state,x,y,start);render();return lab.gesture.drag!==false;
  });
  mountGalleryView(lab.id,render);
  const release=watchImages([...Object.values(stemPhotos),photo,solarPhoto,expansionAssets.earth],render);
  const stopPlayback = lab.playback && addLabPlayback(lab.playback);
  render();
  return () => {
    stopPlayback?.();
    release();
  };
}
