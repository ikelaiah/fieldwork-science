const $ = (selector, root = document) => root.querySelector(selector);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function onNextFrame(draw){
  let pending=0;
  return ()=>{if(!pending)pending=requestAnimationFrame(()=>{pending=0;draw();});};
}
