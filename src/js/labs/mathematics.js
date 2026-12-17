function strip(ctx,x,y,width,numerator,denominator,colour) {
  for(let i=0;i<denominator;i++){
    const unit=width/denominator;
    roundBox(ctx,x+i*unit,y,unit-2,40,3,i<numerator?colour:'#405762');
  }
}
registerStemLab({
  describe(s) {
    return 'Same whole. Strip A shades '+s.a+' of '+s.b+' equal parts. Strip B shades '+s.c+' of '+s.d+'.';
  },
  id: 'fraction-bench',
  name: 'Two strips, one whole',
  subject: MATHEMATICS,
  topic: 'Fractions',
  sourceTopic: "Fraction Garden (Comparing Fractions)",
  summary: 'Partition equal lengths and compare the shaded shares.',
  description: 'Equal-length strips represent the same whole. Changing the number of divisions changes the size of each part.',
  model: 'Both strips run from zero to one. A shaded count is limited to the number of parts.',
  question: 'Can three sixths and four eighths cover exactly the same length?',
  book: 'algebra',
  controls: [rangeControl('a','Shaded parts A',0,12,3),rangeControl('b','Total parts A',1,12,6),rangeControl('c','Shaded parts B',0,12,4),rangeControl('d','Total parts B',1,12,8)],
  paint: (ctx,s)=>{s.a=Math.min(s.a,s.b);s.c=Math.min(s.c,s.d);plate(ctx,'Fraction strips','Both strips are the same length.');
    for(const [i,n,d,c] of [[0,s.a,s.b,teal],[1,s.c,s.d,gold]]){
      labText(ctx,n+' / '+d,44,125+127*i,23,c);strip(ctx,44,153+127*i,628,n,d,c);}
    const delta=s.a*s.d-s.c*s.b;
    return [['Strip A',fmt(100*s.a/s.b)+'%'],['Strip B',fmt(100*s.c/s.d)+'%'],['Comparison',delta===0?'Equal':delta>0?'A is larger':'B is larger']];}
});

function regroup(s){const stock=Math.max(s.stock,s.take);return {stock,ones:stock%10,tens:Math.floor(stock/10)%10,hundreds:Math.floor(stock/100)};}
registerStemLab({
  describe(s) {
    const {hundreds,tens,ones}=regroup(s);
    return (hundreds-s.h)+' hundreds, '+(tens+10*s.h-s.t-Math.floor(s.take/10)*s.sent)+
      ' tens and '+(ones+10*s.t-(s.take%10)*s.sent)+' ones.';
  },
  id: 'depot-exchange',
  name: 'Depot exchange',
  subject: MATHEMATICS,
  topic: 'Place value',
  sourceTopic: "Cargo Captain (Multi-digit Subtraction)",
  summary: 'Unpack a supply order and see why subtraction sometimes needs regrouping.',
  description: 'Exchanging a hundred for ten tens or a ten for ten ones preserves the amount available. Remove the order from the regrouped stock.',
  model: 'Each panel counts a place value. Dispatch is possible when every column contains enough pieces.',
  question: 'When must you exchange a hundred before you can exchange a ten?',
  book: 'algebra',
  controls: [rangeControl('stock','Starting stock',100,500,302),rangeControl('take','Order',1,99,47)],
  paint: (ctx,s)=>{
    const stock=regroup(s),h=stock.hundreds-s.h,t=stock.tens+10*s.h-s.t,o=stock.ones+10*s.t;
    plate(ctx,'Warehouse stock',s.sent?'Order dispatched':'Exchange bundles, then dispatch the order.');
    [[h,'Hundreds',teal],[t-Math.floor(s.take/10)*s.sent,'Tens',gold],[o-(s.take%10)*s.sent,'Ones',coral]].forEach(([n,title,c],i)=>{
      const x=32+i*230;roundBox(ctx,x,116,202,191,14,'#304754');
      labText(ctx,title,x+14,145,16);labText(ctx,n,x+100,221,53,c,'center');
      labText(ctx,'× '+[100,10,1][i],x+100,280,18,pale,'center');
    });
    return [['Stock remaining',String(s.stock-s.sent*s.take)],['Order',String(s.take)],['Status',s.sent?'Dispatched':'Preparing']];},
  initial:()=>({h:0,t:0,sent:0}),
  changed:s=>Object.assign(s,{h:0,t:0,sent:0}),
  actions:[
    ['Unpack 100',s=>{if(!s.sent&&regroup(s).hundreds>s.h)s.h++;else s.message='No hundred is available to unpack.';}],
    ['Unpack 10',s=>{
      if(s.sent)return;
      const {hundreds,tens}=regroup(s);
      const available=tens+s.h*10-s.t;
      if(!available)s.message='Unpack a hundred to make more tens.';
      else if(s.h===hundreds && available<=Math.floor(s.take/10))s.message='Keep these tens to fill the order.';
      else s.t++;
    }],
    ['Dispatch',s=>{const v=regroup(s);if(v.ones+s.t*10>=s.take%10 && v.tens+s.h*10-s.t>=Math.floor(s.take/10))s.sent=1;else s.message='A column needs more loose units. Exchange a bundle first.';}]]
});

const routeLegs = [[88,124],[132,62],[76,146]];
registerStemLab({
  describe(s) {
    return routeLegs.map(([first,second],i)=>['Coast','Valley','Ridge'][i]+', '+first+' km then '+second+' km').join('. ')+
      '. Fuel needed for this route, '+fmt((routeLegs[s.route][0]+routeLegs[s.route][1])*s.rate/100,2)+' L.';
  },
  id: 'range-planner',
  name: 'Field trip fuel planner',
  subject: MATHEMATICS,
  topic: 'Rates and distance',
  sourceTopic: "Road Trip (Problem Solving)",
  summary: 'Compare three routes to a field station and budget fuel for the journey.',
  description: 'Fuel used is distance multiplied by litres per 100 km and divided by 100. Compare it with the fuel available before setting out.',
  model: 'Road distances and routes are fictional. Fuel consumption is constant within a trial.',
  question: 'Can the shortest route still exceed the fuel available?',
  book: 'algebra',
  controls: [choiceControl('route','Route',['Coast','Valley','Ridge']),rangeControl('rate','Fuel consumption',4,16,8,.5,'L/100 km'),rangeControl('fuel','Fuel at departure',5,50,18,1,'L')],
  paint: (ctx,s)=>{
    const ys=[122,208,294],legs=routeLegs,places=['Coast','Valley','Ridge'];
    plate(ctx,'Route survey','Road labels give distances in kilometres.');
    for(let i=0;i<3;i++){const c=i===s.route?gold:'#69838e';line(ctx,72,210,353,ys[i],c,3);line(ctx,353,ys[i],647,210,c,3);
      circle(ctx,353,ys[i],8,c);labText(ctx,places[i],353,ys[i]-22,14,pale,'center');
      labText(ctx,legs[i][0],195,(210+ys[i])/2-7,13,c);labText(ctx,legs[i][1],506,(210+ys[i])/2-7,13,c);}
    circle(ctx,72,210,10,teal);circle(ctx,647,210,10,teal);labText(ctx,'School',43,258);labText(ctx,'Station',613,258);
    const d=legs[s.route][0]+legs[s.route][1],use=d*s.rate/100;
    stemBar(ctx,62,353,600,16,use/s.fuel,use>s.fuel?coral:teal,'Fuel needed · '+fmt(use,2)+' L of '+s.fuel+' L');
    return [['Distance',d+' km'],['Range',fmt(s.fuel*100/s.rate,2)+' km'],['Fuel balance',fmt(s.fuel-use,2)+' L']];}
});

function blockEdit(s,change){const i=s.row*3+s.col;s.h[i]=Math.max(0,Math.min(4,s.h[i]+change));}
registerStemLab({
  describe(s) {
    const indices=[0,1,2];
    const front=indices.map(c=>Math.max(...indices.map(r=>s.h[3*r+c])));
    const side=indices.map(r=>Math.max(...s.h.slice(3*r,3*r+3)));
    const top=indices.map(r=>s.h.slice(3*r,3*r+3).map(h=>h?'filled':'empty').join(', '));
    return 'Top view from row 0. '+top.join('. ')+'. Front heights, '+front.join(', ')+'. Side heights, '+side.join(', ')+'.';
  },
  id: 'projection-workshop',
  name: 'Block projection workshop',
  subject: MATHEMATICS,
  topic: 'Spatial geometry',
  sourceTopic: "3D and Orthographic Views",
  summary: 'Build a structure and compare it with three orthographic views.',
  description: 'A top view shows occupied cells. A front or side silhouette shows the tallest stack along each line of sight.',
  model: 'The structure is a three-by-three grid of columns up to four blocks high.',
  question: 'Can two different structures have the same front and side views?',
  book: 'algebra',
  controls: [rangeControl('col','Column (0–2)',0,2,1),rangeControl('row','Row (0–2)',0,2,1)],
  paint: (ctx,s)=>{
    plate(ctx,'Block construction','Add to or remove from the selected column.');
    const project=(x,y,z)=>[192+(x-y)*40,255+(x+y)*19-z*44];
    for(let y=0;y<3;y++)for(let x=0;x<3;x++){
      const h=s.h[y*3+x],selected=x===s.col&&y===s.row;
      const quad=(arr,c)=>poly(ctx,arr.map(p=>project(...p)),c,'#203743',1);
      quad([[x,y,0],[x+1,y,0],[x+1,y+1,0],[x,y+1,0]],selected?gold:'#536c75');
      for(let z=0;z<h;z++){
        quad([[x+1,y,z],[x+1,y+1,z],[x+1,y+1,z+1],[x+1,y,z+1]],selected?'#be8d52':'#4a9188');
        quad([[x,y+1,z],[x+1,y+1,z],[x+1,y+1,z+1],[x,y+1,z+1]],selected?'#987044':'#367477');
        quad([[x,y,z+1],[x+1,y,z+1],[x+1,y+1,z+1],[x,y+1,z+1]],selected?gold:teal);
      }
    }
    for(const [i,name] of ['Top','Front','Side'].entries()){
      const left=391+i*102;labText(ctx,name,left+34,145,16,pale,'center');
      for(let row=0;row<(i?4:3);row++)for(let col=0;col<3;col++){
        const n=i===0?s.h[row*3+col]:i===1?Math.max(...[0,1,2].map(y=>s.h[y*3+col])):Math.max(...s.h.slice(col*3,col*3+3));
        roundBox(ctx,left+col*23,170+row*23,21,21,2,(i?n>=4-row:n>0)?(i===0?gold:teal):'#425863');
      }
    }
    return [['Blocks',String(s.h.reduce((a,b)=>a+b,0))],['Selected height',String(s.h[s.row*3+s.col])]];},
  initial:()=>({h:[0,1,0,1,2,1,0,0,1]}),
  actions:[['Add block',s=>blockEdit(s,1)],['Remove block',s=>blockEdit(s,-1)]]
});

registerStemLab({
  id: 'expression-press',
  name: 'Expression press',
  subject: MATHEMATICS,
  topic: 'Algebra',
  sourceTopic: "Equivalent Algebraic Expressions II",
  summary: 'Build a grouped expression and test a proposed expansion.',
  description: 'Distributing a multiplier changes both the coefficient of x and the constant. Agreement at a single x can occur by chance.',
  model: 'The identity check compares coefficients, while the evaluation uses the selected test value.',
  question: 'Can two expressions agree at one x but give different answers at another?',
  book: 'algebra',
  controls: [rangeControl('a','Number of groups',1,6,3),rangeControl('b','Extra units per group',-5,5,2),rangeControl('k','Proposed coefficient of x',-8,8,3),rangeControl('c','Proposed constant',-30,30,2),rangeControl('x','Test x',-5,5,1)],
  paint: (ctx,s)=>{plate(ctx,'Distributive property','Each packet contains one x and a signed number of units.');
    for(let i=0;i<s.a;i++){const x=35+105*i;roundBox(ctx,x,120,91,78,8,'#356155');labText(ctx,'x '+(s.b>=0?'+ ':'− ')+Math.abs(s.b),x+45,159,20,pale,'center');}
    labText(ctx,s.a+'(x '+(s.b>=0?'+ ':'− ')+Math.abs(s.b)+')',45,264,27,teal);
    labText(ctx,'Candidate   '+s.k+'x '+(s.c>=0?'+ ':'− ')+Math.abs(s.c),45,328,24,gold);
    return [['Grouped value',String(s.a*(s.x+s.b))],['Proposed value',String(s.k*s.x+s.c)],['All x?',s.k===s.a&&s.c===s.a*s.b?'Equivalent':'Different expressions']];}
});

registerStemLab({
  id: 'portion-counter',
  name: 'Whole and partial portions',
  subject: MATHEMATICS,
  topic: 'Fractions',
  sourceTopic: "Improper Fractions and Mixed Numbers",
  summary: 'Place equal-sized pieces onto trays and read the total in two forms.',
  description: 'Dividing the piece count by the pieces per whole gives the whole-number quotient and the remaining pieces.',
  model: 'Each tray represents one whole. Every piece is the same size within a trial.',
  question: 'What happens to the whole-number part when you add one more piece?',
  book: 'algebra',
  controls: [rangeControl('n','Pieces',0,20,11),rangeControl('d','Pieces per whole',2,10,4)],
  paint: (ctx,s)=>{
    plate(ctx,'Portion trays','Each circle holds one whole.');
    const count=Math.max(1,Math.ceil(s.n/s.d)),cols=5;
    for(let i=0;i<count;i++){const x=88+i%cols*135,y=157+Math.floor(i/cols)*120;
      for(let j=0;j<s.d;j++){const a=-Math.PI/2+j*2*Math.PI/s.d,b=a+2*Math.PI/s.d;
        ctx.beginPath();ctx.moveTo(x,y);ctx.arc(x,y,45,a,b);ctx.closePath();ctx.fillStyle=i*s.d+j<s.n?gold:'#415462';ctx.fill();ctx.strokeStyle='#253943';ctx.lineWidth=2;ctx.stroke();}}
    return [['Fraction',s.n+' / '+s.d],['Whole trays',String(Math.floor(s.n/s.d))],['Left over',s.n%s.d+' / '+s.d]];}
});

const middle=a=>a.length%2?a[(a.length-1)/2]:(a[a.length/2-1]+a[a.length/2])/2;
registerStemLab({
  describe(s) {
    return 'Ordered observations, '+[...s.data].sort((a,b)=>a-b).join(', ')+'. Selected observation '+s.index+' has value '+s.data[s.index-1]+'.';
  },
  id: 'dotplot-bench',
  name: 'From dots to quartiles',
  subject: MATHEMATICS,
  topic: 'Statistics',
  sourceTopic: "Box-and-Whisker Plots",
  summary: 'Move individual observations and watch the box plot respond.',
  description: 'Sort the observations and split them around the median. The medians of the lower and upper halves give the quartiles.',
  model: 'Whiskers here mark the minimum and maximum. Quartiles exclude the overall median for an odd sample size.',
  question: 'Can you change the range without moving the median?',
  book: 'stats',
  controls: [rangeControl('index','Selected observation',1,9,5),rangeControl('v','Observation value',0,20,9)],
  paint: (ctx,s)=>{
    const vals=[...s.data].sort((a,b)=>a-b),q=[vals[0],middle(vals.slice(0,4)),vals[4],middle(vals.slice(5)),vals[8]],x=v=>52+30*v;
    plate(ctx,'Dot plot and box plot','Both displays use the same nine observations.');
    const counts={};s.data.forEach((v,i)=>{counts[v]=(counts[v]||0)+1;circle(ctx,x(v),216-(counts[v]-1)*15,7,i===s.index-1?gold:teal);});
    line(ctx,x(0),230,x(20),230,pale);line(ctx,x(q[0]),285,x(q[4]),285,gold,2);
    roundBox(ctx,x(q[1]),260,Math.max(1,x(q[3])-x(q[1])),50,1,'#527e79',teal,2);
    [q[0],q[2],q[4]].forEach(v=>line(ctx,x(v),263,x(v),307,gold,3));
    for(let i=0;i<=20;i+=2)labText(ctx,i,x(i),339,14,pale,'center');
    return [['Median',fmt(q[2])],['Quartiles',fmt(q[1])+' and '+fmt(q[3])],['Range',String(q[4]-q[0])]];},
  initial:()=>({data:[2,3,5,7,9,10,12,12,18]}),
  changed:(s,k)=>{if(k==='index')s.v=s.data[s.index-1];else s.data[s.index-1]=s.v;},
  gesture:{bounds:[40,86,625,260],hint:'Drag a dot to change that observation, or tap the scale to move the selected value.',move:(s,x,y,start)=>{if(start){const counts={};let nearest=15;for(const [i,v] of s.data.entries()){const n=counts[v]||0;counts[v]=n+1;const d=Math.hypot(x-(52+30*v),y-(216-15*n));if(d<nearest){s.index=i+1;nearest=d;}}}s.v=Math.max(0,Math.min(20,Math.round((x-52)/30)));s.data[s.index-1]=s.v;}}
});

function spinBatch(s,n){for(let i=0;i<n;i++){s.last=Math.floor(Math.random()*s.parts);s.lastB=Math.floor(Math.random()*s.parts);s.n++;const a=s.last<s.favour,b=s.lastB<s.favour;if(s.rule===0?a:s.rule===1?a&&b:a||b)s.hits++;}}
registerStemLab({
  describe(s) {
    const result=j=>j<s.favour?'gold':'not gold';
    return s.n ? 'Last spin. First wheel '+result(s.last)+(s.rule?', second wheel '+result(s.lastB):'')+'.' : 'No spins yet.';
  },
  id: 'spinner-trials',
  name: 'Spinner trials',
  subject: MATHEMATICS,
  topic: 'Probability',
  sourceTopic: "Probability Simulations",
  summary: 'Spin a balanced wheel and compare observed outcomes with the theoretical chance.',
  description: 'Every sector has equal area. For a single wheel, divide the number of gold sectors by the total number of sectors. For two wheels, the expected share depends on whether both or at least one must land on gold.',
  model: 'Spins are independent pseudorandom draws. The observed share can vary even for a large sample.',
  question: 'Does a larger number of trials always bring the result closer?',
  book: 'stats',
  controls: [choiceControl('rule','Count a success when',['One wheel lands on gold','Both wheels land on gold','At least one wheel lands on gold']),rangeControl('parts','Sectors',2,12,8),rangeControl('favour','Gold sectors',0,12,3)],
  paint: (ctx,s)=>{
    s.favour=Math.min(s.favour,s.parts);plate(ctx,'Chance wheel','Gold is the favourable outcome.');
    const chance=s.favour/s.parts, expected=s.rule===0?chance:s.rule===1?chance*chance:1-(1-chance)**2;
    for(let wheel=0;wheel<(s.rule?2:1);wheel++){
    const x=s.rule?111+wheel*171:215,y=240,r=s.rule?71:118;
    for(let j=0;j<s.parts;j++){const a=-Math.PI/2+j*2*Math.PI/s.parts,b=a+2*Math.PI/s.parts;ctx.beginPath();ctx.moveTo(x,y);ctx.arc(x,y,r,a,b);ctx.closePath();ctx.fillStyle=j<s.favour?gold:'#558b95';ctx.fill();ctx.strokeStyle='#263a46';ctx.stroke();}
    const a=((wheel?s.lastB:s.last)+.5)*2*Math.PI/s.parts-Math.PI/2;arrow(ctx,x,y,x+Math.cos(a)*r*.8,y+Math.sin(a)*r*.8,'#24303d',4,10);
    }
    stemBar(ctx,390,173,265,20,expected,gold,'Expected');
    stemBar(ctx,390,272,265,20,s.n?s.hits/s.n:0,teal,'Observed');
    return [['Spins',String(s.n)],['Gold results',String(s.hits)],['Observed',s.n?fmt(s.hits/s.n*100,1)+'%':'—'],['Expected',fmt(expected*100,1)+'%']];},
  initial:()=>({n:0,hits:0,last:0,lastB:0}),
  changed:s=>Object.assign(s,{n:0,hits:0,last:0,lastB:0}),
  actions:[['Spin once',s=>spinBatch(s,1)],['Spin 100 times',s=>spinBatch(s,100)]]
});
const factorTargets = [null, [5,6], [-1,-12], [0,-9]];
registerStemLab({
  id: 'factor-frame',
  name: 'Factor frame',
  subject: MATHEMATICS,
  topic: 'Algebra',
  sourceTopic: "Modeling the Factorization of x² + bx + c",
  summary: 'Build a monic quadratic from two integer side extensions.',
  description: 'Multiplying (x+p)(x+q) makes one x² term, p+q linear terms and the constant pq.',
  model: 'The four regions show signed algebraic contributions. Their sizes are illustrative when extensions are negative.',
  question: 'Can two different pairs of integers give the same linear coefficient but different constants?',
  book: 'algebra',
  controls: [choiceControl('target','Factor challenge',['Free exploration','x² + 5x + 6','x² − x − 12','x² − 9']),rangeControl('p','First extension p',-8,8,2),rangeControl('q','Second extension q',-8,8,3),rangeControl('x','Test x',0,10,5)],
  paint: (ctx,s)=>{
    plate(ctx,'Four products','Read across each row and down each column.');
    const w=230,h=97;
    [[0,0,'x²',teal],[1,0,s.p+'x',gold],[0,1,s.q+'x',gold],[1,1,s.p*s.q,coral]].forEach(([i,j,v,c])=>{
      roundBox(ctx,165+i*w,114+j*h,w-5,h-5,5,'#344d59',c,2);labText(ctx,v,277+i*w,161+j*h,26,c,'center');});
    labText(ctx,'x',277,94,17,pale,'center');labText(ctx,s.p,509,94,17,pale,'center');
    labText(ctx,'x',130,162,17);labText(ctx,s.q,130,256,17);
    labText(ctx,'(x '+(s.p<0?'−':'+')+' '+Math.abs(s.p)+')(x '+(s.q<0?'−':'+')+' '+Math.abs(s.q)+')',392,363,25,pale,'center');
    const target=factorTargets[s.target];
    return [['Linear coefficient b',String(s.p+s.q)],['Constant c',String(s.p*s.q)],['Value at x = '+s.x,String((s.x+s.p)*(s.x+s.q))],
      ['Factor challenge',s.target?(s.p+s.q===target[0]&&s.p*s.q===target[1]?'Matched both coefficients':'Adjust the two factors'):'Free exploration']];}
});

registerStemLab({
  id: 'gradient-survey',
  name: 'Gradient survey',
  subject: MATHEMATICS,
  topic: 'Coordinate geometry',
  sourceTopic: "Slope",
  summary: 'Move two survey points and measure rise over run.',
  description: 'The slope is the signed vertical change divided by the signed horizontal change. Reversing both points leaves a finite slope unchanged.',
  model: 'A vertical line has undefined slope. Coincident points do not determine a unique line.',
  question: 'What happens to slope as the horizontal distance approaches zero?',
  book: 'algebra',
  controls: [rangeControl('ax','A · x',-8,8,-4),rangeControl('ay','A · y',-8,8,-2),rangeControl('bx','B · x',-8,8,4),rangeControl('by','B · y',-8,8,4)],
  paint: (ctx,s)=>{
    plate(ctx,'Rise and run');const g=coordinateAxes(ctx,8);
    const a=[g.x(s.ax),g.y(s.ay)],b=[g.x(s.bx),g.y(s.by)];
    line(ctx,...a,b[0],a[1],teal,3);line(ctx,b[0],a[1],...b,gold,3);line(ctx,...a,...b,pale,2);
    circle(ctx,...a,7,teal);circle(ctx,...b,7,gold);
    const dir=b[0]>=a[0]?1:-1;
    labText(ctx,'A',a[0]-14*dir,a[1]-13,14,pale,'center');labText(ctx,'B',b[0]+14*dir,b[1]-13,14,pale,'center');
    const run=s.bx-s.ax,rise=s.by-s.ay;
    return [['Run',String(run)],['Rise',String(rise)],['Slope',run?fmt(rise/run):rise?'Undefined':'Coincident points']];},
  gesture:{bounds:coordinateGrid,hint:'Drag the nearer survey point on the grid.',move:(s,x,y,start)=>{
    const [left,top,width,height]=coordinateGrid;
    const a=Math.round((x-left)/width*16-8),b=Math.round((top+height-y)/height*16-8);
    if(start)s.pin=Math.hypot(a-s.ax,b-s.ay)<Math.hypot(a-s.bx,b-s.by)?'a':'b';
    s[s.pin+'x']=Math.max(-8,Math.min(8,a));s[s.pin+'y']=Math.max(-8,Math.min(8,b));}}
});

registerStemLab({
  id: 'square-surfaces',
  name: 'Three squares on a triangle',
  subject: MATHEMATICS,
  topic: 'Geometry',
  sourceTopic: "Pythagorean Theorem",
  summary: 'Resize a right triangle and measure the area built on each side.',
  description: 'For a right triangle, the area of the square on the hypotenuse equals the sum of the other two square areas.',
  model: 'The diagram rescales to keep all three squares visible. Side lengths use the same unit.',
  question: 'If both legs double, what happens to the three areas?',
  book: 'algebra',
  controls: [rangeControl('a','Horizontal leg',1,12,3),rangeControl('b','Vertical leg',1,12,4)],
  paint: (ctx,s)=>{
    plate(ctx,'Right triangle area study');const a=s.a,b=s.b;
    // Triangle (0,0), (a,0), (0,-b); construct each square outwards.
    const k=Math.min(570/(a+2*b),258/(2*a+b));
    const xy=arr=>arr.map(([x,y])=>[360+(x-a/2)*k,237+(y+b/2)*k]);
    const shapes=[[[[0,0],[a,0],[a,a],[0,a]],teal,a*a],[[[0,0],[0,-b],[-b,-b],[-b,0]],gold,b*b],[[[0,-b],[a,0],[a+b,-a],[b,-b-a]],coral,a*a+b*b]];
    for(const [coords,c,n] of shapes){
      const v=xy(coords),cx=v.reduce((a,p)=>a+p[0],0)/4,cy=v.reduce((a,p)=>a+p[1],0)/4;
      poly(ctx,v,c+'66',c);
      const shift=Math.sqrt(n)*k<48?(c===gold?-58:58):0;
      if(shift)line(ctx,cx,cy,cx+shift/2,cy,c,1.5);
      labText(ctx,n+' u²',cx+shift,cy,15,pale,'center');
    }
    poly(ctx,xy([[0,0],[a,0],[0,-b]]),'#47606c',pale);
    return [['Leg squares',a*a+' + '+b*b+' u²'],['Hypotenuse square',a*a+b*b+' u²'],['Hypotenuse',fmt(Math.hypot(a,b))+' u']];}
});

const dilationTriangle = [[-2,-1],[2,-1],[0,2]];
registerStemLab({
  describe(s) {
    return dilationTriangle.map(([x,y])=>'('+x+', '+y+') maps to ('+fmt(s.cx+s.k*(x-s.cx))+', '+fmt(s.cy+s.k*(y-s.cy))+')').join('. ');
  },
  id: 'scale-print',
  name: 'Coordinate print studio',
  subject: MATHEMATICS,
  topic: 'Transformations',
  sourceTopic: "Dilations",
  summary: 'Scale a triangle about a movable centre and track its vertices.',
  description: 'For each point, multiply its displacement from the centre by the scale factor. Length scales by |k| and area by k².',
  model: 'A negative factor places each image point on the opposite side of the centre.',
  question: 'What does a negative scale factor do to the area?',
  book: 'algebra',
  controls: [rangeControl('k','Scale factor',-2,2,1.5,.25),rangeControl('cx','Centre x',-2,2,0),rangeControl('cy','Centre y',-2,2,0)],
  paint: (ctx,s)=>{
    plate(ctx,'Dilation about a point');const g=coordinateAxes(ctx,12);
    const shape=dilationTriangle,image=shape.map(([x,y])=>[s.cx+s.k*(x-s.cx),s.cy+s.k*(y-s.cy)]);
    for(const [i,list] of [shape,image].entries()){const pts=list.map(([x,y])=>[g.x(x),g.y(y)]);poly(ctx,pts,i?'#f3bc713f':'#81d5ca44',i?gold:teal);}
    const [x,y]=image[2];line(ctx,g.x(s.cx),g.y(s.cy),g.x(x),g.y(y),pale,1);circle(ctx,g.x(s.cx),g.y(s.cy),5,pale);
    return [['Image of (0, 2)','('+fmt(x)+', '+fmt(y)+')'],['Length factor',fmt(Math.abs(s.k))],['Area factor',fmt(s.k*s.k)]];}
});

registerStemLab({
  id: 'parabola-bench',
  name: 'Parabola bench',
  subject: MATHEMATICS,
  topic: 'Functions',
  sourceTopic: "Quadratics in Polynomial Form",
  summary: 'Tune the coefficients of a quadratic and locate its turning point.',
  description: 'For y=ax²+bx+c, c sets the vertical intercept. When a is nonzero, the turning point lies at x=−b/(2a).',
  model: 'At a=0 the model becomes linear or constant. Only the displayed coordinate window is drawn.',
  question: 'Can the turning point move while the vertical intercept stays fixed?',
  book: 'algebra',
  controls: [rangeControl('a','Coefficient a',-3,3,1,.25),rangeControl('b','Coefficient b',-6,6,-2,.5),rangeControl('c','Constant c',-6,6,-2,.5)],
  paint: (ctx,s)=>{
    plate(ctx,'Quadratic coefficients','y = ax² + bx + c');const g=axes(ctx,-6,6,-10,10);const f=x=>s.a*x*x+s.b*x+s.c;
    graphCurve(ctx,g,f,teal);circle(ctx,g.x(0),g.y(s.c),5,gold);
    const v=-s.b/(2*s.a);if(s.a&&Math.abs(v)<=6&&Math.abs(f(v))<=10)circle(ctx,g.x(v),g.y(f(v)),6,coral);
    return [['Vertical intercept',fmt(s.c)],['Turning point',s.a?'('+fmt(v)+', '+fmt(f(v))+')':'—'],['Shape',s.a>0?'Opens up':s.a<0?'Opens down':s.b?'Line':'Constant']];}
});
registerStemLab({
  describe(s) {
    const fn=[Math.abs,x=>x*x,Math.sin][s.family];
    return 'Original and transformed heights at the same x. '+[-1,0,1].map(d=>{
      const x=s.h+d;
      return 'At x = '+x+', original '+fmt(fn(x))+', transformed '+fmt(s.a*fn(s.b*d)+s.k);
    }).join('. ');
  },
  id: 'function-translator',
  name: 'Function overlay',
  subject: MATHEMATICS,
  topic: 'Functions',
  sourceTopic: "Translating and Scaling Functions",
  summary: 'Overlay an original graph with a shifted and scaled copy.',
  description: 'For y=A f(B(x−h))+k, h and k move the graph. A scales vertical distances and B changes the horizontal scale.',
  model: 'Angles are radians for the sine function. The pale curve is the original.',
  question: 'Which controls move the graph without changing its shape?',
  book: 'algebra',
  controls: [choiceControl('family','Base function',['Absolute value','Square','Sine']),rangeControl('a','Vertical multiplier A',-2,2,1,.5),rangeControl('b','Input multiplier B',.5,2,1,.5),rangeControl('h','Horizontal shift h',-3,3,1,.5),rangeControl('k','Vertical shift k',-3,3,1,.5)],
  paint: (ctx,s)=>{
    plate(ctx,'Original and transformed functions','Pale · original     Gold · transformed');const g=axes(ctx,-6,6,-8,8);
    const fn=[Math.abs,x=>x*x,Math.sin][s.family];graphCurve(ctx,g,fn,'#9eb9c3');graphCurve(ctx,g,x=>s.a*fn(s.b*(x-s.h))+s.k,gold);
    return [['Horizontal scale',fmt(1/s.b)+'×'],['Vertical multiplier',fmt(s.a)],['Image of (0, 0)','('+fmt(s.h)+', '+fmt(s.k)+')']];}
});
registerStemLab({
  id: 'ellipse-string',
  name: 'Two-pin string ellipse',
  subject: MATHEMATICS,
  topic: 'Coordinate geometry',
  sourceTopic: "Ellipses",
  summary: 'Move a pencil around an ellipse and measure the string to two fixed pins.',
  description: 'An ellipse has a constant sum of distances to the foci. The focal distance from the centre is √(a²−b²).',
  model: 'The major axis is horizontal. The parameter θ locates the pencil at (a cos θ, b sin θ). The line from the centre to the pencil generally makes a different angle.',
  question: 'Does the total string length change as the pencil moves?',
  book: 'algebra',
  controls: [rangeControl('a','Major radius a',2,8,6,.5),rangeControl('r','Minor-to-major ratio',.2,1,.65,.05),rangeControl('angle','Parameter θ',0,360,65,1,'°')],
  paint: (ctx,s)=>{
    const a=s.a,b=a*s.r,c=Math.sqrt(a*a-b*b),t=s.angle*Math.PI/180,x=a*Math.cos(t),y=b*Math.sin(t),scale=16.5;
    plate(ctx,'String and pins','Lengths are measured in model units.');
    oval(ctx,360,234,a*scale,b*scale,0,'#35535b',teal,2);
    const px=360+x*scale,py=234-y*scale;
    for(const f of [-c,c]){line(ctx,360+scale*f,234,px,py,gold,2);circle(ctx,360+scale*f,234,6,coral);}
    circle(ctx,px,py,7,pale);
    const d1=Math.hypot(x+c,y),d2=Math.hypot(x-c,y);
    return [['Pin A to pencil',fmt(d1)],['Pin B to pencil',fmt(d2)],['Sum',fmt(d1+d2)],['Pin separation',fmt(2*c)]];}
});

function collectSample(s) {
  const pop=surveyPopulation(s.bias),sample=[];for(let i=0;i<s.n;i++)sample.push(pop[Math.floor(Math.random()*pop.length)]);
  s.sample=sample;
}
function surveyPopulation(shape){return Array.from({length:120},(_,i)=>shape?Math.round(1+19*(i/119)**3):1+i%20);}
registerStemLab({
  describe(s) {
    const bins=values=>[0,1,2,3,4].map(i=>values.filter(v=>Math.floor((v-1)/4)===i).length);
    return 'Counts for 1–4, 5–8, 9–12, 13–16 and 17–20. '+
      (s.sample.length?'Sample, '+bins(s.sample).join(', ')+'. ':'No sample yet. ')+
      (s.show?'Census, '+bins(surveyPopulation(s.bias)).join(', ')+'.':'Census hidden.');
  },
  id: 'sampling-transect',
  name: 'Sampling transect',
  subject: MATHEMATICS,
  topic: 'Statistics',
  sourceTopic: "Populations and Samples",
  summary: 'Sample a population and compare its distribution with your estimate.',
  description: 'Random sampling gives each individual an equal chance of selection. Compare the sample histogram and mean with a census.',
  model: 'This finite model population is sampled with replacement. Each bin spans four units.',
  question: 'Does a larger random sample always give a closer mean?',
  book: 'stats',
  controls: [choiceControl('bias','Population shape',['Evenly distributed','Many small values']),rangeControl('n','Sample size',5,100,15,5),choiceControl('show','Census',['Hidden','Reveal'])],
  paint: (ctx,s)=>{
    const pop=surveyPopulation(s.bias);
    plate(ctx,'Sample and census','Gold · sample proportion     Teal · census proportion');
    for(let j=0;j<5;j++){const count=a=>a.filter(v=>Math.floor((v-1)/4)===j).length;
      const sh=s.sample.length?180*count(s.sample)/s.sample.length:0,ph=180*count(pop)/pop.length,x=64+j*125;
      if(sh)ctx.fillStyle=gold,ctx.fillRect(x,307-sh,38,sh);
      if(s.show)ctx.fillStyle=teal,ctx.fillRect(x+41,307-ph,38,ph);
      labText(ctx,(1+j*4)+'–'+(4+j*4),x+38,333,15,pale,'center');}
    const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
    return [['Sample n',String(s.sample.length)],['Sample mean',s.sample.length?fmt(avg(s.sample)):'—'],['Population mean',s.show?fmt(avg(pop)):'Hidden']];},
  initial:()=>({sample:[]}),
  changed:(s,k)=>{if(k!=='show')s.sample=[];},
  actions:[['Draw random sample',collectSample]]
});
