const gameteTypes=['AB','Ab','aB','ab'];
function divisionProducts(orientation){return orientation?['Ab','Ab','aB','aB']:['AB','AB','ab','ab'];}
registerStemLab({
  id:'meiosis-gametes',name:'How can one parent make different gametes?',subject:SCIENCE,topic:'Heredity · Years 9–12',book:'biology',
  summary:'Orient two homologous chromosome pairs and track their alleles into four gametes.',
  question:'Can one division yield all four combinations, and what changes across many divisions?',
  description:'The parent is AaBb with the two genes on different chromosome pairs. Follow homologues at division I and sister chromatids at division II.',
  model:'Independent assortment of two pairs. Sister chromatids are identical and crossing over is disabled. The pool counts only completed divisions you record.',
  investigation:['Start with A and B towards the same pole. Predict the four products, step through both divisions and add them to the pool.',
    'Reverse the second pair for a fresh division. Identify the complementary types and add them.',
    'Compare one division with your pooled results. Use the gametes to explain where a two-gene cross gets its combinations.'],
  controls:[choiceControl('orientation','Orientation at division I',['A with B','A with b']),choiceControl('stage','Division stage',['Paired at equator','After division I','After division II'])],
  initial:()=>({pool:[0,0,0,0],recorded:false}),
  changed(s,key){if(key==='orientation'){s.stage=0;s.recorded=false;}},
  actions:[['Record four gametes',s=>{
    if(s.stage!==2 || s.recorded){s.message=s.recorded?'This division is already in the pool. Start another division.':'Finish division II first.';return;}
    for(const g of divisionProducts(s.orientation))s.pool[gameteTypes.indexOf(g)]++;
    s.recorded=true;
  }],['Start another division',s=>{s.recorded=false;s.stage=0;s.message='Set the chromosome orientation for the new division.';}]],
  paint(ctx,s){
    plate(ctx,'Meiosis of AaBb','Long chromosome carries A/a. Short chromosome carries B/b.');
    const products=divisionProducts(s.orientation);
    function cell(x,y,letters,dup){
      roundBox(ctx,x-56,y-55,112,110,35,'#2e4954','#79979b');
      [...letters].forEach((l,i)=>{
        const xx=x-21+i*40,len=i?23:33,col=l===l.toUpperCase()?gold:teal;
        line(ctx,xx-5,y-len,xx+(dup?5:-5),y+len,col,5);
        if(dup)line(ctx,xx+5,y-len,xx-5,y+len,col,5);
        if(l===l.toLowerCase())line(ctx,xx-8,y+9,xx+1,y+9,'#274049',2);
        labText(ctx,l,xx+11,y+2,17,pale);
      });
    }
    if(s.stage===0){
      oval(ctx,210,225,160,91,0,'#2e4954','#79979b');
      line(ctx,210,145,210,302,'#bed0ce',2);
      [products[0],products[3]].forEach((g,j)=>[...g].forEach((l,i)=>{
        const xx=143+j*132,yy=193+i*61,span=i?15:23,col=l===l.toUpperCase()?gold:teal;
        line(ctx,xx-7,yy-span,xx+7,yy+span,col,5);line(ctx,xx+7,yy-span,xx-7,yy+span,col,5);labText(ctx,l,xx+16,yy);
        if(l===l.toLowerCase())line(ctx,xx-7,yy+7,xx+7,yy+7,'#274049',2);
      }));
    }else if(s.stage===1){cell(118,224,products[0],true);cell(305,224,products[3],true);}
    else products.forEach((g,i)=>cell(117+(i%2)*184,160+Math.floor(i/2)*133,g,false));
    labText(ctx,'Pooled gametes',450,103,21);
    gameteTypes.forEach((g,i)=>{labText(ctx,g,461,154+i*52,20,i%2?teal:gold);labText(ctx,s.pool[i],580,154+i*52,21);});
    return [['Division',s.stage===2?products.join(' · '):'In progress'],['Gametes pooled',String(s.pool.reduce((a,b)=>a+b,0))],['AB / Ab / aB / ab',s.pool.join(' / ')]];
  }
});
