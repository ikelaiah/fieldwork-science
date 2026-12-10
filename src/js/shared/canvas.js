function textAt(ctx, text, x, y, color = '#fff', size = 16, align = 'left', weight = 650) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = align;
  ctx.fillText(text, x, y);
}

function line(ctx, x1, y1, x2, y2, color, width = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function circle(ctx, x, y, radius, fill, stroke, width = 1) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
}

function roundBox(ctx, x, y, width, height, radius, fill, stroke, lineWidth = 1) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
}

function arrow(ctx, x1, y1, x2, y2, color, width = 3, head = 8) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  line(ctx, x1, y1, x2, y2, color, width);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - head * Math.cos(angle - .52), y2 - head * Math.sin(angle - .52));
  ctx.lineTo(x2 - head * Math.cos(angle + .52), y2 - head * Math.sin(angle + .52));
  ctx.closePath();
  ctx.fill();
}

function dotGrid(ctx, width, height, step, color) {
  for (let x = step / 2; x < width; x += step) {
    for (let y = step / 2; y < height; y += step) circle(ctx, x, y, .85, color);
  }
}

function stars(ctx, width, height, count) {
  for (let index = 0; index < count; index++) {
    const x = ((index * 151 + index * index * 13 + 25) % 997) / 997 * width;
    const y = ((index * 97 + index * index * 7 + 19) % 509) / 509 * height;
    circle(ctx, x, y, index % 9 ? .7 : 1.25, index % 4 ? '#d7c7ef46' : '#f1ddfa97');
  }
}


function oval(ctx, x, y, rx, ry, rotation, fill, stroke, width = 1) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
}

function fitImage(ctx, image, x, y, width, height, fit = 'cover') {
  if (!hasImage(image)) return;
  const scale = (fit === 'cover' ? Math.max : Math.min)(width / image.naturalWidth, height / image.naturalHeight);
  const drawWidth = image.naturalWidth * scale;
  const drawHeight = image.naturalHeight * scale;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, width, height);
  ctx.clip();
  ctx.drawImage(image, x + (width - drawWidth) / 2, y + (height - drawHeight) / 2, drawWidth, drawHeight);
  ctx.restore();
}

function scenePanel(ctx, color, dots) {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 720, 420);
  if (dots) dotGrid(ctx, 720, 420, 22, dots);
}

function ruledPlot(ctx, box, xMax, yMax, xStep, yStep, xLabel, yLabel) {
  const {x, y, width, height} = box;
  const bottom = y + height;
  const toX = value => x + value / xMax * width;
  const toY = value => bottom - value / yMax * height;
  for (let value = 0; value <= yMax + .00001; value += yStep) {
    line(ctx, x, toY(value), x + width, toY(value), '#bcb1c47a');
    textAt(ctx, String(Number(value.toFixed(2))), x - 8, toY(value), '#504456', 13, 'right', 530);
  }
  for (let value = 0; value <= xMax + .00001; value += xStep) {
    textAt(ctx, String(Number(value.toFixed(2))), toX(value), bottom + 16, '#504456', 13, 'center', 530);
  }
  line(ctx, x, bottom, x + width, bottom, '#74657e', 1.2);
  line(ctx, x, y, x, bottom, '#74657e', 1.2);
  textAt(ctx, xLabel, x + width / 2, bottom + 36, '#3b3048', 14, 'center');
  textAt(ctx, yLabel, x, y - 20, '#3b3048', 14);
  return {toX, toY};
}

function plotCurve(ctx, f, xMax, toX, toY, color, width = 2.5) {
  ctx.beginPath();
  for (let i = 0; i <= 120; i++) {
    const value = i / 120 * xMax;
    ctx.lineTo(toX(value), toY(f(value)));
  }
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.stroke();
}



function tracePoints(ctx, points, x, y, colour, width = 2.5) {
  ctx.beginPath();
  points.forEach(([a, b], index) => {
    if (index) ctx.lineTo(x(a), y(b));
    else ctx.moveTo(x(a), y(b));
  });
  ctx.lineWidth = width;
  ctx.strokeStyle = colour;
  ctx.stroke();
}

function formatSigned(value, digits = 2) {
  const fixed = Math.abs(value) < .5 * 10 ** -digits ? (0).toFixed(digits) : value.toFixed(digits);
  return fixed.replace('-', '−');
}

function linearFit(points) {
  const n = points.length;
  const xMean = points.reduce((sum, [x]) => sum + x, 0) / n;
  const yMean = points.reduce((sum, [, y]) => sum + y, 0) / n;
  let covariance = 0;
  let variance = 0;
  for (const [x, y] of points) {
    covariance += (x - xMean) * (y - yMean);
    variance += (x - xMean) ** 2;
  }
  const slope = covariance / variance;
  return {slope, predict: x => yMean + slope * (x - xMean)};
}


function seniorPlot(ctx, box, xMin, xMax, yMin, yMax, xLabel, yLabel, config = {}) {
  const {x, y, width, height} = box;
  const bottom = y + height;
  const toX = value => x + (value - xMin) / (xMax - xMin) * width;
  const toY = value => bottom - (value - yMin) / (yMax - yMin) * height;
  const formatX = config.formatX || (n => String(Math.round(n)));
  const formatY = config.formatY || (n => String(Math.round(n)));
  for (let index = 0; index <= 4; index++) {
    const yy = yMin + index * (yMax - yMin) / 4;
    const xx = xMin + index * (xMax - xMin) / 4;
    line(ctx, x, toY(yy), x + width, toY(yy), '#b5a7bc79');
    textAt(ctx, formatY(yy), x - 8, toY(yy), '#564958', 14, 'right', 530);
    textAt(ctx, formatX(xx), toX(xx), bottom + 16, '#564958', 13, 'center', 530);
  }
  line(ctx, x, y, x, bottom, '#796b81', 1.2);
  line(ctx, x, bottom, x + width, bottom, '#796b81', 1.2);
  textAt(ctx, yLabel, x, y - 21, '#423447', 16);
  textAt(ctx, xLabel, x + width / 2, bottom + 40, '#423447', 15, 'center');
  return {toX, toY};
}
