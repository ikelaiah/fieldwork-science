const pollenSources=['Bagged · no pollen','Self pollen','Compatible pollen'];
const flowerStages=['Before visit','On the stigma','Pollen tube growth','Fruit development'];
function flowerGroup(s){
  const deposit=s.stage>=1 && s.source!==0;
  const fertile=s.stage>=2 && s.source===2;
  return {deposit,tube:fertile,fruit:s.stage===3 && fertile?8:0};
}
registerStemLab({
  id:'flower-visit',name:'From flower visit to fruit',subject:SCIENCE,topic:'Plant reproduction · Years 4–8',book:'biology',
  summary:'Follow pollen from anther to stigma and compare fruit set in three groups of flowers.',
  question:'Does finding pollen on a stigma guarantee that this flower will form a fruit?',
  description:'Compare groups of ten flowers of a self-incompatible species. A compatible pollen tube can reach an ovule, allowing fertilisation and subsequent seed and fruit development.',
  model:'Illustrative outcomes for equal groups under the same conditions. All ten treated stigmas receive pollen. Eight flowers mature fruit after compatible pollination. Species and real fruit-set rates vary.',
  investigation:['Follow a compatible visit one stage at a time. Identify the anther, stigma and ovule in the section.',
    'Repeat with self pollen. Capture evidence of pollen arrival and compare the later fruit count.',
    'Compare with a bagged group receiving no pollen. Explain which observation distinguishes arrival from successful reproduction.'],
  controls:[choiceControl('source','Treatment',pollenSources),choiceControl('stage','Observe stage',flowerStages)],
  paint(ctx,s){
    const v=flowerGroup(s);
    apparatusPlate(ctx,'Flower section','One representative flower from a ten-flower group.');
    for(let i=0;i<5;i++)oval(ctx,112+i*23,219-Math.sin(i*Math.PI/4)*28,23,65,(i-2)*.50,'#ce8598');
    line(ctx,158,267,158,345,'#82a980',12);
    for(const x of [100,220]){line(ctx,158,269,x,196,gold,4);oval(ctx,x,191,13,6,0,gold);}
    oval(ctx,158,266,22,26,0,teal);line(ctx,158,250,158,172,teal,9);
    oval(ctx,158,169,15,7,0,teal);circle(ctx,158,269,6,pale);
    if(v.deposit)for(let i=0;i<5;i++)circle(ctx,148+i*5,160+i%2*3,3,gold);
    if(v.tube)line(ctx,158,168,158,263,gold,3);
    labText(ctx,'Anther',35,180,15);labText(ctx,'Stigma',181,146,15);labText(ctx,'Ovule',194,285,15);
    labText(ctx,'Ten flowers in this group',355,57,19);
    for(let i=0;i<10;i++){
      const x=383+i%5*65,y=131+Math.floor(i/5)*83;
      if(i<v.fruit){oval(ctx,x,y,16,20,0,'#e08c58');line(ctx,x,y-18,x+5,y-26,teal,3);}
      else {for(let j=0;j<5;j++){const a=j*2*Math.PI/5;circle(ctx,x+10*Math.cos(a),y+10*Math.sin(a),8,'#d898ad');}circle(ctx,x,y,7,v.deposit?gold:'#67706a');}
    }
    labText(ctx,flowerStages[s.stage],361,284,20);labText(ctx,'Stigmas with pollen: '+(v.deposit?10:0)+' / 10',361,324);
    labText(ctx,s.stage===3?'Fruit set: '+v.fruit+' / 10':'Count fruit at the final stage',361,360,17,gold);
    return [['Treatment',pollenSources[s.source]],['Stage',flowerStages[s.stage]],['Stigmas with pollen',v.deposit?'10 / 10':'0 / 10'],['Fruit set',s.stage===3?v.fruit+' / 10':'Pending']];
  }
});
