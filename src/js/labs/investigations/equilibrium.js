function reversibleReading(s,t=s.time){
  // A ⇌ B at constant volume. kf = 0.4/min, kr = 0.2/min.
  function evolve(a,b,dt){
    const total=a+b,eq=total/3;
    const next=eq+(a-eq)*Math.exp(-.6*dt);
    return {a:next,b:total-next};
  }
  let v=evolve(3,0,t);
  if(s.doseTime!==null && t>=s.doseTime){
    const before=evolve(3,0,s.doseTime);
    v=evolve(before.a+1,before.b,t-s.doseTime);
  }
  return {...v,forward:.4*v.a,reverse:.2*v.b};
}
registerStemLab({
  id:'dynamic-equilibrium',name:'Is a reaction still happening at equilibrium?',subject:SCIENCE,topic:'Equilibrium · Suggested Year 12 Chemistry',book:'chemistry',
  summary:'Compare forward and reverse rates, add reactant and check whether the equilibrium ratio returns.',
  question:'What can be happening in a closed vessel while its concentrations are steady?',
  description:'Follow a reversible A ⇌ B system at fixed temperature and volume. At equilibrium, forward and reverse conversion rates are equal.',
  model:'Ideal first-order conversion. Forward rate constant 0.4/min and reverse 0.2/min. One addition increases A by 1 mmol/L at fixed volume.',
  investigation:['Advance to 15 min. Capture the concentrations and both rates. Explain what a nonzero reverse rate means.',
    'Predict which rate jumps when you add A. Add A, capture B immediately and compare.',
    'Move Model time to 30 min. Compare the rates and the ratio of B concentration to A concentration with their values before adding A. How can concentrations stay steady while both reactions continue?'],
  controls:[rangeControl('time','Model time',0,40,0,.25,'min')],
  initial:()=>({doseTime:null}),
  actions:[['Add A at this time',s=>{
    if(s.doseTime!==null){s.message='One addition per run. Reset for another trial.';return;}
    s.doseTime=s.time;s.message='Added 1 mmol/L of A. Follow both rates.';
  }]],
  playback:{key:'time',label:'Advance reaction',duration:12000},
  paint(ctx,s){
    plate(ctx,'Dynamic equilibrium','A and forward rate in green · B and reverse rate in gold.');
    function panel(y,h,max,title,first,second){
      const px=t=>86+t*14.8,py=v=>y+h-h*v/max;
      labText(ctx,title,26,y-17,16);
      for(const n of [0,max/2,max]){line(ctx,86,py(n),678,py(n),'#425b65');labText(ctx,fmt(n),76,py(n),12,pale,'right');}
      if(s.doseTime!==null && s.time>=s.doseTime)line(ctx,px(s.doseTime),y,px(s.doseTime),y+h,coral,1);
      for(const [key,col] of [[first,teal],[second,gold]]){
        ctx.beginPath();
        for(let i=0;i<=Math.ceil(s.time*8);i++){
          const t=Math.min(s.time,i/8),v=reversibleReading(s,t);
          if(t===s.doseTime){
            const before=reversibleReading({doseTime:null},t);
            ctx.lineTo(px(t),py(before[key]));
          }
          ctx.lineTo(px(t),py(v[key]));
        }
        ctx.strokeStyle=col;ctx.lineWidth=3;ctx.stroke();circle(ctx,px(s.time),py(reversibleReading(s)[key]),4,col);
      }
    }
    panel(107,86,4,'Concentrations A and B (mmol/L)','a','b');
    panel(250,86,1.6,'Forward and reverse conversions (mmol/L/min)','forward','reverse');
    for(let t=0;t<=40;t+=10)labText(ctx,t,86+t*14.8,357,13,pale,'center');labText(ctx,'Time (min)',385,383,15,pale,'center');
    const v=reversibleReading(s);
    return [['A / B (mmol/L)',v.a.toFixed(2)+' / '+v.b.toFixed(2)],['Forward / reverse (mmol/L/min)',v.forward.toFixed(3)+' / '+v.reverse.toFixed(3)],['B:A',fmt(v.b/v.a,3)+':1'],['A addition',s.doseTime===null?'None':s.doseTime+' min']];
  }
});
