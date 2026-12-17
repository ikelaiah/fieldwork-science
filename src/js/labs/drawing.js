const teal='#79e4cc',gold='#ffd18a',coral='#ff9b8e',pale='#e4f2f6',blue='#99c5ff';
const fmt=(n,d=2)=>Number(n.toFixed(d)).toLocaleString('en-AU',{maximumFractionDigits:d});
function labText(ctx,str,x,y,size=17,colour=pale,align='left') {
  textAt(ctx,String(str),x,y,colour,size,align,550);
}
function plate(ctx,title,sub='') {
  const g=ctx.createLinearGradient(0,0,720,420);
  g.addColorStop(0,'#162c38');g.addColorStop(1,'#233c45');
  ctx.fillStyle=g;ctx.fillRect(0,0,720,420);
  labText(ctx,title,24,32,23);
  if(sub)labText(ctx,sub,24,62,15,'#bfd5d8');
}
// Keep the fallback caption inside the area replaced by the optional 3D apparatus.
function apparatusPlate(ctx,title,caption) {
  plate(ctx,title);
  const words=caption.split(' ');
  let row='',y=55;
  for(const word of words){
    const next=row?row+' '+word:word;
    ctx.font='550 14px system-ui, sans-serif';
    if(row && ctx.measureText(next).width>285){
      labText(ctx,row,24,y,14,'#bfd5d8');row=word;y+=17;
    }else row=next;
  }
  labText(ctx,row,24,y,14,'#bfd5d8');
}
function poly(ctx,points,fill,stroke,width=2) {
  ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke();}
}
function axes(ctx,xmin,xmax,ymin,ymax,xLabel='x',yLabel='y',bounds=[72,95,605,251]) {
  const [left,top,width,height]=bounds, bottom=top+height, right=left+width;
  const x=v=>left+(v-xmin)/(xmax-xmin)*width, y=v=>bottom-(v-ymin)/(ymax-ymin)*height;
  for(let i=0;i<=4;i++){
    const xv=xmin+(xmax-xmin)*i/4,yv=ymin+(ymax-ymin)*i/4;
    line(ctx,x(xv),top,x(xv),bottom,'#bed6dd30');line(ctx,left,y(yv),right,y(yv),'#bed6dd30');
    labText(ctx,fmt(xv,1),x(xv),bottom+20,13,pale,'center');labText(ctx,fmt(yv,1),left-10,y(yv),13,pale,'right');
  }
  if(xmin<=0&&xmax>=0)line(ctx,x(0),top,x(0),bottom,'#d5ece7a6');
  if(ymin<=0&&ymax>=0)line(ctx,left,y(0),right,y(0),'#d5ece7a6');
  labText(ctx,xLabel,right+10,bottom+38,14,pale,'right');labText(ctx,yLabel,left+12,top-16,13,pale);
  return {x,y,xmin,xmax,ymin,ymax};
}
const coordinateGrid=[208,62,304,304];
function coordinateAxes(ctx,limit){
  return axes(ctx,-limit,limit,-limit,limit,'x','y',coordinateGrid);
}
function graphCurve(ctx,g,fn,colour) {
  ctx.save();ctx.beginPath();ctx.rect(72,94,605,253);ctx.clip();ctx.beginPath();
  for(let i=0;i<=220;i++){const v=g.xmin+(g.xmax-g.xmin)*i/220;
    if(i)ctx.lineTo(g.x(v),g.y(fn(v)));else ctx.moveTo(g.x(v),g.y(fn(v)));}
  ctx.strokeStyle=colour;ctx.lineWidth=3;ctx.stroke();ctx.restore();
}
function stemBar(ctx,x,y,w,h,frac,c,label) {
  roundBox(ctx,x,y,w,h,5,'#384d58');
  if(frac>0)roundBox(ctx,x,y,w*Math.min(1,frac),h,Math.min(5,w*frac/2),c);
  if(label)labText(ctx,label,x,y-15,16);
}
