// The strip scale and its chemistry-bench counterpart use the same spot positions.
function inkBands(solvent) {
  return solvent ? [.72, .34] : [.50, .78];
}

registerStemLab({
  id:'paper-chromatography', name:'Paper chromatography', subject:SCIENCE, topic:'Mixtures', book:'chemistry',
  summary:'Develop an unknown ink beside two references. Measure how far each pigment travels.',
  question:'Which reference dyes could be in the unknown ink?',
  description:'The solvent rises through the paper. Each dye spends a different fraction of its time moving with the solvent.',
  model:'The unknown contains two ideal dyes. In a real run, different compounds can share a retention factor and spots have finite widths.',
  investigation:[
    'Select Water and develop the solvent front to 6 cm. Read from the pencil origin to the centre of reference A.',
    'Use the cursor to mark the origin, front and both spot centres. Capture A and divide each spot distance by the front distance. Which unknown spots line up?',
    'Switch solvent and measure both references again. Capture B. Which matches survive both tests?'
  ],
  controls:[choiceControl('solvent','Solvent',['Water','Second solvent']),rangeControl('front','Solvent-front distance',1,8,6,.1,'cm'),rangeControl('cursor','Ruler cursor above origin',0,8,3,.1,'cm'),choiceControl('mark','Position to mark',['Origin','Solvent front','Ref A centre','Ref B centre'])],
  initial:()=>({marks:[null,null,null,null]}),
  changed(s,key){if(key==='solvent'||key==='front')s.marks.fill(null);},
  actions:[['Mark ruler position',s=>{s.marks[s.mark]=s.cursor;}]],
  paint(ctx,s){
    const bands=inkBands(s.solvent), y=d=>330-28*d;
    apparatusPlate(ctx,'Paper chromatography','Compare three lanes on the same strip.');
    roundBox(ctx,55,97,215,252,9,'#cbdad3','#819c9a',3);
    roundBox(ctx,116,110,82,230,1,'#f7ebca');
    roundBox(ctx,65,321,195,22,3,'#88b6b8');
    const chamberY=d=>308-23*d;
    line(ctx,117,chamberY(0),197,chamberY(0),'#685b52');
    line(ctx,117,chamberY(s.front),197,chamberY(s.front),'#347e89',2);
    for(const [i,rf] of bands.entries()) oval(ctx,157,chamberY(s.front*rf),17,4,0,i?'#397aaf':'#bc476a');
    labText(ctx,'Developing chamber',164,382,17,pale,'center');
    roundBox(ctx,352,63,345,326,9,'#f4ead3');
    for(let cm=0;cm<=8;cm++){
      line(ctx,366,y(cm),377,y(cm),'#586762',2);
      labText(ctx,cm,385,y(cm),14,'#344846');
    }
    const lanes=[450,542,636];
    line(ctx,413,y(0),676,y(0),'#665c57',2);
    line(ctx,413,y(s.front),676,y(s.front),'#347e89',2);
    lanes.forEach((x,i)=>{
      labText(ctx,['Ref A','Ref B','Unknown'][i],x,355,15,'#283e40','center');
      for(let j=0;j<2;j++)if(i===j||i===2)oval(ctx,x,y(s.front*bands[j]),12,5,0,j?'#397aaf':'#bc476a');
    });
    ctx.save();ctx.setLineDash([4,4]);line(ctx,409,y(s.cursor),678,y(s.cursor),'#52445c');ctx.restore();
    labText(ctx,'Migration above origin (cm)',526,86,16,'#283e40','center');
    for(const [i,mark] of s.marks.entries()){
      if(mark!==null)circle(ctx,[417,675,450,542][i],y(mark),7,null,'#56455b',2);
    }
    const [origin,front,...spots]=s.marks;
    const markedRf=spot=>{
      if([origin,front,spot].includes(null))return '—';
      if(front<=origin||spot<origin||spot>front)return 'Check marks';
      return ((spot-origin)/(front-origin)).toFixed(2);
    };
    return [['Solvent front',fmt(s.front,1)+' cm'],['Ruler cursor',fmt(s.cursor,1)+' cm'],['Cursor Rf',s.cursor>s.front?'Above front':(s.cursor/s.front).toFixed(2)],['Marked Rf A / B',spots.map(markedRf).join(' / ')]];
  }
});
