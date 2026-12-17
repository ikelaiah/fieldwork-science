const ledgerReactions=[
  {formulas:['Mg','O₂','MgO'],atoms:[['Mg'],['O','O'],['Mg','O']]},
  {formulas:['H₂','O₂','H₂O'],atoms:[['H','H'],['O','O'],['H','H','O']]},
  {formulas:['Al','O₂','Al₂O₃'],atoms:[['Al'],['O','O'],['Al','Al','O','O','O']]}
];
function atomLedger(s){
  const atoms=ledgerReactions[s.reaction].atoms;
  return [...new Set(atoms.flat())].map(element=>{
    const counts=atoms.map(group=>group.filter(a=>a===element).length);
    return {element,left:counts[0]*s.a+counts[1]*s.b,right:counts[2]*s.c};
  });
}
registerStemLab({
  describe(s) {
    return s.show ? 'The atom counts are covered.' : atomLedger(s).map(({element,left,right})=>
      element+', '+left+' atoms on the left and '+right+' on the right.').join(' ');
  },
  id:'atom-ledger',name:'Where did every atom go?',subject:SCIENCE,topic:'Chemical equations · Suggested Years 9–10',book:'chemistry',
  summary:'Build a balanced equation with formula tiles, then check every element in the atom ledger.',
  question:'Which smallest whole-number coefficients conserve each element?',
  description:'Each tile represents an atom, molecule or formula unit. Add whole tiles to each group and compare the two sides.',
  model:'The tiles count particles or formula units in a symbolic equation. Positions do not represent reaction paths or the structure of a solid.',
  investigation:['Build magnesium oxide using the fewest whole tiles. Capture the ledger when both counts match.',
    'Double all three coefficients. Explain why the totals still match and decide which equation is simplest.',
    'Hide the ledger, switch to aluminium oxide and predict all three coefficients before checking.'],
  controls:[choiceControl('reaction','Equation',['Magnesium oxide','Water','Aluminium oxide']),rangeControl('a','First reactant tiles',1,6,1),rangeControl('b','Oxygen tiles',1,6,1),rangeControl('c','Product tiles',1,6,1),choiceControl('show','Atom ledger',['Visible','Hidden'])],
  changed(s,key){if(key==='reaction')s.a=s.b=s.c=1;},
  actions:[['Check my equation',s=>{const ok=atomLedger(s).every(row=>row.left===row.right);
    s.message=ok?'Balanced. Could all three coefficients be divided by the same whole number?':'There is an unequal atom count. Revisit one coefficient.';}]],
  paint(ctx,s){
    const reaction=ledgerReactions[s.reaction],rows=atomLedger(s);
    plate(ctx,'Atom ledger','Each tile keeps its chemical formula as you change the number of copies.');
    const counts=[s.a,s.b,s.c];
    reaction.formulas.forEach((formula,j)=>{
      const x=26+j*235;
      labText(ctx,counts[j]+' '+formula,x,108,26,j===2?gold:teal);
      for(let n=0;n<counts[j];n++){
        const xx=x+n%3*61,yy=141+Math.floor(n/3)*47;
        roundBox(ctx,xx,yy,57,37,7,j===2?'#705f46':'#34585c');labText(ctx,formula,xx+28,yy+18,16,pale,'center');
      }
      if(j<2)labText(ctx,j===0?'+':'→',x+201,163,28);
    });
    line(ctx,26,254,686,254,'#678087');
    labText(ctx,'Element',39,283);labText(ctx,'Before',278,283);labText(ctx,'After',475,283);
    rows.forEach((r,i)=>{const y=323+i*36;labText(ctx,r.element,40,y,20,gold);labText(ctx,s.show?'?':r.left,280,y);labText(ctx,s.show?'?':r.right,478,y);});
    const status=s.show?'Covered':rows.every(r=>r.left===r.right)?'Balanced':'Unequal counts';
    return [['Equation',counts.map((n,i)=>n+' '+reaction.formulas[i]).slice(0,2).join(' + ')+' → '+s.c+' '+reaction.formulas[2]],['Ledger',status]];
  }
});
