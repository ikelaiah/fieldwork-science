const primaryBase='https://curriculum.nsw.edu.au/learning-areas/science/science-and-technology-k-6-2024/';
const primaryLabs=[];
function registerPrimaryLab({skill = 'SCI', ...definition}) {
  const {year, topic, summary} = definition;
  const stage = year === 4 ? 2 : 3;
  const lab = {
    ...definition,
    stage,
    code: `ST${stage}-${skill}-01`,
    theme: 'primary',
    syllabusUrl: `${primaryBase}content/stage-${stage}/${stage === 2 ? 'fa6139b3e6' : 'fab23dc156'}`,
    keywords: `primary Stage ${stage} ${topic} ${summary}`
  };
  lab.setup = () => openStemExperiment(lab);
  primaryLabs.push(lab);
}
function primaryBench(ctx,title,sub){
  scenePanel(ctx,'#304751');fitImage(ctx,expansionAssets.bench,0,0,720,420);
  ctx.fillStyle='#182b3299';ctx.fillRect(0,0,720,420);
  roundBox(ctx,12,12,696,54,8,'#193038f3');textAt(ctx,title,26,31,'#fff3d5',18);textAt(ctx,sub,27,52,'#d6e4dd',13);
}
function fieldTag(ctx,x,y,w,a,b){
  roundBox(ctx,x,y,w,54,6,'#193439ef');textAt(ctx,a,x+11,y+17,'#e7d5a4',13);
  textAt(ctx,b,x+11,y+37,'#f2f5eb',16);
}
