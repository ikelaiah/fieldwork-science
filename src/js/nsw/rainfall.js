const rainfallData = [[1995,1166.0],[1996,1110.8],[1997,1075.7],[1998,1604.4],[1999,1463.5],[2000,817.4],[2001,1296.9],[2002,833.9],[2003,1205.7],[2004,986.3],[2005,809.0],[2006,971.4],[2007,1489.2],[2008,1069.1],[2009,942.5],[2010,1137.9],[2011,1358.0],[2012,1214.8],[2013,1359.1],[2014,891.0],[2015,1343.0],[2016,1384.4],[2017,1065.0],[2018,983.1],[2019,901.7],[2020,1489.4],[2021,1259.9],[2022,2419.4],[2023,1022.2],[2024,1422.6],[2025,1616.5]];
const rainfallPlace = 'Sydney grid cell';

function drawRainfall(ctx, first, last, zeroStart, showTrend) {
  const points = rainfallData.filter(([year]) => year >= first && year <= last);
  const values = points.map(([, value]) => value);
  const floor = zeroStart ? 0 : Math.floor((Math.min(...values) - 15) / 50) * 50;
  const ceiling = Math.ceil((Math.max(...values) + 15) / 50) * 50;
  const {slope, predict} = linearFit(points);
  scenePanel(ctx, '#deebec', '#75979730');
  roundBox(ctx, 19, 18, 682, 383, 13, '#fffcf6', '#aabbb8');
  textAt(ctx, 'Annual rainfall', 39, 47, '#2a4650', 23);
  const {toX, toY} = seniorPlot(ctx, {x: 94, y: 96, width: 568, height: 218},
    first, last, floor, ceiling, 'Year', 'Rainfall (mm)');
  tracePoints(ctx, points, toX, toY, '#467887', 2.3);
  for (const [year, value] of points) circle(ctx, toX(year), toY(value), points.length > 35 ? 2 : 3, '#508798');
  if (showTrend) {
    ctx.setLineDash([7, 5]);
    tracePoints(ctx, [[first, predict(first)], [last, predict(last)]], toX, toY, '#a15244', 3);
    ctx.setLineDash([]);
  }
  textAt(ctx, showTrend ? `Trend: ${formatSigned(slope * 10, 1)} mm per decade` : 'Trend line hidden',
    39, 378, '#6e493f', 15);
  textAt(ctx, rainfallPlace, 679, 378, '#4c6070', 14, 'right');
}

function setupRainfall() {
  const ctx = sceneContext();
  const earliest = rainfallData[0][0];
  const latest = rainfallData.at(-1)[0];
  const minYears = 5;
  simulationControls(`
    <div class="control"><label for="rain-first">First year <output id="rain-first-value"></output></label>
      <input id="rain-first" type="range" min="${earliest}" max="${latest - minYears}" value="${earliest}"></div>
    <div class="control"><label for="rain-last">Last year <output id="rain-last-value"></output></label>
      <input id="rain-last" type="range" min="${earliest + minYears}" max="${latest}" value="${latest}"></div>
    <div class="control"><label for="rain-scale">Vertical scale</label>
      <select id="rain-scale"><option value="zero">Start at zero</option><option value="tight">Focus on selected data</option></select></div>
    <div class="control"><label class="check-label" for="rain-trend"><input type="checkbox" id="rain-trend" checked> Show trend line</label></div>
    <div class="control-rows"><button class="button" type="button" id="rain-reset">Reset to full record</button></div>
    <p class="hint">Test the claim that rainfall increased. Change the years and compare the slopes. The fitted slope is independent of the vertical scale.</p>`);
  const first = $('#rain-first');
  const last = $('#rain-last');
  const scale = $('#rain-scale');
  const trend = $('#rain-trend');
  function render() {
    const start = +first.value;
    const end = +last.value;
    first.max = end - minYears;
    last.min = start + minYears;
    $('#rain-first-value').textContent = start;
    $('#rain-last-value').textContent = end;
    const points = rainfallData.filter(([year]) => year >= start && year <= end);
    const {slope} = linearFit(points);
    const mean = points.reduce((total, [, value]) => total + value, 0) / points.length;
    writeMeasures([
      ['Selected years', `${start}–${end}`], ['Annual average', `${mean.toFixed(0)} mm`],
      ['Fitted trend', `${formatSigned(slope * 10, 1)} mm/decade`], ['Annual readings', String(points.length)]
    ], {points}, 'Annual rainfall in mm. ' + points.map(([year,mm]) => year + ', ' + mm.toFixed(1)).join('. '));
    drawRainfall(ctx, start, end, scale.value === 'zero', trend.checked);
  }
  for (const slider of [first, last]) slider.addEventListener('input', render);
  let brushStart=null,brushDomain;
  sceneGesture([94,96,568,218],'Drag across the rainfall record to select a range of years. Reset to full record restores the complete dataset.',(x,y,startGesture)=>{
    if(startGesture){brushDomain=[+first.value,+last.value];brushStart=brushDomain[0]+unitInterval((x-94)/568)*(brushDomain[1]-brushDomain[0]);return;}
    const year=brushDomain[0]+unitInterval((x-94)/568)*(brushDomain[1]-brushDomain[0]);
    if(Math.abs(year-brushStart)<minYears)return;
    first.max=latest-minYears;last.min=earliest+minYears;
    first.value=Math.round(Math.min(year,brushStart));last.value=Math.round(Math.max(year,brushStart));render();
  });
  scale.addEventListener('change', render);
  trend.addEventListener('change', render);
  $('#rain-reset').addEventListener('click', () => {
    first.max=latest-minYears;last.min=earliest+minYears;first.value=earliest;last.value=latest;
    scale.value = 'zero';
    trend.checked = true;
    render();
  });
  render();
}
