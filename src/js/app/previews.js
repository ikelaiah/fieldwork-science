// The catalogue moves existing cards between collections during search.
// Observe the cards themselves so hidden and offscreen results cost no painting.
const nearbyCards = new Set();
const cardObserver = new IntersectionObserver(entries => {
  for (const {target, isIntersecting} of entries) {
    if (isIntersecting) nearbyCards.add(target);
    else nearbyCards.delete(target);
  }
  drawCardArt();
}, {rootMargin: '300px'});

function observeCards(grid) {
  for (const card of grid.children) cardObserver.observe(card);
}

const queueCardArt = onNextFrame(drawCardArt);
function drawCardArt() {
  if (catalogue.hidden) return;
  for (const card of nearbyCards) {
    if (card.hidden) continue;
    if (card.classList.contains('stem-entry')) {
      drawStemPreview(card);
      continue;
    }
    if(card.dataset.id==='circuit-builder'){
      const canvas=card.querySelector('canvas'),ctx=canvas.getContext('2d'),parts=patchExample('parallel');
      ctx.save();ctx.setTransform(canvas.width/530,0,0,canvas.height/294,-canvas.width*.293,-canvas.height*.135);
      patchBoard(ctx,parts,patchSolve(parts));ctx.restore();continue;
    }
    const still=galleryStills[card.hash?.slice(1)||card.dataset.id];
    if(still && hasImage(still)){const c=card.querySelector('canvas');c.getContext('2d').save();c.getContext('2d').setTransform(1,0,0,1,0,0);c.getContext('2d').drawImage(still,0,0,c.width,c.height);c.getContext('2d').restore();continue;}
    const theme = card.dataset.theme;
    const ctx = $('canvas', card).getContext('2d');
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, 260, 144);
    if (instrumentCards[theme] && hasImage(instrumentCards[theme])) {
      fitImage(ctx,instrumentCards[theme],0,0,260,144);
      continue;
    }
    if (drawExpansionThumbnail(ctx, theme) || drawSeniorThumbnail(ctx, theme) || drawYear12Thumbnail(ctx, theme)) continue;
    if (theme === 'moon') {
      skyBackground(ctx, 260, 144);
      ctx.save();
      ctx.translate(132, 73);
      ctx.rotate(-.21);
      ctx.setLineDash([2, 3]);
      oval(ctx, 0, 0, 107, 43, 0, null, '#9678a6', 1);
      oval(ctx, 0, 0, 117, 57, 0, null, '#a789b978', 1);
      ctx.restore();
      moonDisc(ctx, 130, 70, 39, Math.PI, '#9b84b1');
      moonDisc(ctx, 62, 79, 17, Math.PI * .55, '#9c85b2');
      moonDisc(ctx, 202, 63, 21, Math.PI * 1.58, '#9c85b2');
      circle(ctx, 229, 37, 2.3, '#9970a7');
      circle(ctx, 33, 95, 2.3, '#9970a7');
    } else if (theme === 'forces') {
      drawLabBackground(ctx, 260, 144);
      drawTrolley(ctx, 130, 93, 104);
      arrow(ctx, 35, 70, 70, 70, '#a45e46', 3.4, 9);
      arrow(ctx, 225, 70, 190, 70, '#785d95', 3.4, 9);
    } else if (theme === 'cells') {
      dotGrid(ctx, 260, 144, 14, '#679b7544');
      circle(ctx, 130, 72, 61, '#35473e', '#557a68', 1.5);
      circle(ctx, 130, 72, 56, '#a9bd9c');
      drawMicrograph(ctx, 'plant', 130, 72, 54, 1, false);

    } else {
      dotGrid(ctx, 260, 144, 14, '#67919e42');
      line(ctx, 26, 117, 234, 117, '#7b9fa8', 1);
      beaker(ctx, 67, 112, 55, 75, {waterLevel: .65, sand: true, dissolved: true});
      beaker(ctx, 149, 112, 46, 59, {waterLevel: .65, dissolved: true});
      beaker(ctx, 211, 112, 34, 40, {salt: true});
      arrow(ctx, 99, 79, 121, 79, '#587e91', 2.1, 6);
      arrow(ctx, 176, 87, 189, 87, '#587e91', 2.1, 6);
    }
  }
}

function drawExpansionThumbnail(ctx, theme) {
  switch (theme) {
    case 'pendulum': {
      const scene = ctx.createLinearGradient(0, 0, 260, 144);
      scene.addColorStop(0, '#e8daca');
      scene.addColorStop(1, '#f8eee0');
      roundBox(ctx, 0, 0, 260, 144, 0, scene);
      dotGrid(ctx, 260, 144, 12, '#a0766f3b');
      roundBox(ctx, 30, 114, 93, 10, 4, '#71606a');
      line(ctx, 43, 28, 43, 115, '#786a72', 4);
      line(ctx, 42, 28, 103, 28, '#786a72', 4);
      line(ctx, 84, 29, 101, 101, '#4b3b4e', 1.8);
      const brass = ctx.createRadialGradient(98, 97, 2, 101, 101, 9);
      brass.addColorStop(0, '#f8d998');
      brass.addColorStop(1, '#7b593d');
      circle(ctx, 101, 101, 9, brass, '#664b42');
      line(ctx, 144, 112, 235, 112, '#806f83');
      line(ctx, 144, 112, 144, 28, '#806f83');
      ctx.beginPath();
      ctx.moveTo(146, 102);
      ctx.quadraticCurveTo(170, 51, 237, 35);
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = '#755888';
      ctx.stroke();
      for (const [x, y] of [[162, 77], [173, 61], [202, 53], [220, 39]]) circle(ctx, x, y, 3.5, '#bc725d');
      return true;
    }
    case 'breathing':
      roundBox(ctx, 0, 0, 260, 144, 0, '#55273c');
      fitImage(ctx, expansionAssets.lungs, 0, 0, 260, 144);
      return true;
    case 'atoms':
      roundBox(ctx, 0, 0, 260, 144, 0, '#e6daee');
      dotGrid(ctx, 260, 144, 13, '#86669b43');
      for (const [index, radius] of [22, 41, 59].entries()) {
        circle(ctx, 130, 72, radius, null, '#9976ae', 1);
        for (const angle of [-1.5 + index * .9, 2.2 + index * .8]) {
          circle(ctx, 130 + radius * Math.cos(angle), 72 + radius * Math.sin(angle), 4, '#b96d79', '#fce4e4');
        }
      }
      circle(ctx, 130, 72, 12, '#694980', '#e0c8ec', 2);
      return true;
    case 'rocks':
      roundBox(ctx, 0, 0, 260, 144, 0, '#ceaa88');
      fitImage(ctx, expansionAssets.sandstone, 0, 0, 260, 144);
      return true;
    case 'circuits':
      ctx.save();
      ctx.scale(260 / 720, 144 / 420);
      drawCircuits(ctx, {mode: 'series', voltage: 6, closed: true, probe: 'a'});
      ctx.restore();
      return true;
    case 'immune':
      roundBox(ctx, 0, 0, 260, 144, 0, '#e7d7e8');
      dotGrid(ctx, 260, 144, 12, '#9f82ab4a');
      for (const [x, y, scale, color] of [[62, 80, .8, '#976588'], [132, 53, .92, '#6e5489'], [195, 93, .7, '#a66a7a']]) {
        drawAntibody(ctx, x, y, scale, color);
      }
      return true;
    case 'materials':
      roundBox(ctx, 0, 0, 260, 144, 0, '#b4bec8');
      fitImage(ctx, expansionAssets.bench, 0, 0, 260, 144);
      oval(ctx, 87, 84, 54, 34, 0, '#e4dce0', '#716677', 1.4);
      drawCopper(ctx, 82, 81, .64);
      beaker(ctx, 189, 117, 51, 72, {waterLevel: .57});
      return true;
    case 'climate': {
      roundBox(ctx, 0, 0, 260, 144, 0, '#26273e');
      stars(ctx, 260, 144, 36);
      const cx = 145, cy = 78;
      circle(ctx, cx, cy, 56, '#5caacf55', '#9bccd75d');
      circle(ctx, cx, cy, 49, '#446d8d');
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, 49, 0, Math.PI * 2);
      ctx.clip();
      fitImage(ctx, expansionAssets.earth, 96, 29, 98, 98);
      ctx.restore();
      arrow(ctx, 28, 43, 80, 55, '#f1c38e', 2.3);
      arrow(ctx, 192, 41, 219, 25, '#f6baa2', 2.3);
      return true;
    }
    default:
      return false;
  }
}

function drawSeniorThumbnail(ctx, theme) {
  switch (theme) {
    case 'rainfall': {
      roundBox(ctx, 0, 0, 260, 144, 0, '#dfeceb');
      dotGrid(ctx, 260, 144, 14, '#7098a04f');
      roundBox(ctx, 28, 21, 205, 106, 8, '#fffbf2', '#b8ccca');
      for (let y = 38; y < 114; y += 23) line(ctx, 44, y, 220, y, '#a9c0bf70');
      tracePoints(ctx, rainfallData,
        year => 45 + (year - rainfallData[0][0]) / (rainfallData.at(-1)[0] - rainfallData[0][0]) * 173,
        value => 109 - (value - 700) / 1800 * 74, '#4e8290', 2);
      line(ctx, 45, 88, 218, 73, '#b8745c', 2.1);
      return true;
    }
    case 'rates':
      roundBox(ctx, 0, 0, 260, 144, 0, '#ecd9c5');
      fitImage(ctx, seniorAssets.reaction, 0, 0, 260, 144);
      for (let i = 0; i < 13; i++) {
        circle(ctx, 105 + i * 11 % 47, 69 + i * 13 % 43, 1.5 + i % 3 * .45, '#fff8edaf', '#797681', .5);
      }
      return true;
    case 'ripples':
      roundBox(ctx, 0, 0, 260, 144, 0, '#234c59');
      fitImage(ctx, seniorAssets.ripple, 0, 0, 260, 144);
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(13, 10, 234, 124, 7);
      ctx.clip();
      for (let r = 12; r < 178; r += 18) circle(ctx, 104, 73, r, null, '#c9efe9a6', 1.25);
      circle(ctx, 104, 73, 4, '#e8eee3');
      ctx.restore();
      return true;
    case 'selection':
      roundBox(ctx, 0, 0, 260, 144, 0, '#aca990');
      fitImage(ctx, seniorAssets.moths, 0, 0, 260, 144);
      return true;
    case 'osmosis':
      roundBox(ctx, 0, 0, 260, 144, 0, '#e7dfe9');
      dotGrid(ctx, 260, 144, 14, '#9778a04a');
      circle(ctx, 91, 72, 50, '#52415d', '#ad91b8', 1.6);
      drawMicrograph(ctx, 'animal', 91, 72, 45, 1.1, false);
      circle(ctx, 191, 72, 28, '#7898a3', '#487076', 2.1);
      arrow(ctx, 226, 88, 195, 82, '#566d89', 2.3);
      arrow(ctx, 165, 41, 182, 60, '#566d89', 2.3);
      return true;
    case 'collisions':
      drawLabBackground(ctx, 260, 144);
      drawTrolley(ctx, 74, 93, 68);
      ctx.save();
      ctx.filter = 'hue-rotate(152deg)';
      drawTrolley(ctx, 185, 93, 68);
      ctx.restore();
      arrow(ctx, 61, 61, 92, 61, '#915230', 2.2);
      arrow(ctx, 198, 61, 165, 61, '#453b59', 2.2);
      return true;
    case 'reagent':
      roundBox(ctx, 0, 0, 260, 144, 0, '#dfe6f0');
      fitImage(ctx, expansionAssets.bench, 0, 0, 260, 144);
      beaker(ctx, 70, 112, 58, 76, {waterLevel: .65});
      beaker(ctx, 184, 112, 75, 87, {waterLevel: .57});
      arrow(ctx, 106, 70, 137, 70, '#f9ddad', 3.1);
      for (let i = 0; i < 18; i++) circle(ctx, 152 + i * 13 % 65, 102 + i * 3 % 7, 1.8, '#fffcf1');
      return true;
    case 'seismic': {
      roundBox(ctx, 0, 0, 260, 144, 0, '#302a43');
      stars(ctx, 260, 144, 32);
      const x = 135, y = 74;
      circle(ctx, x, y, 53, '#8c617d', '#b1dce3', 1.2);
      circle(ctx, x, y, 30, '#d48b70');
      circle(ctx, x, y, 10, '#f9c484');
      ctx.beginPath();
      ctx.moveTo(x - 12, y - 52);
      ctx.quadraticCurveTo(x - 24, y + 24, x + 50, y + 14);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#ffefbe';
      ctx.stroke();
      return true;
    }
    case 'cooling':
      roundBox(ctx, 0, 0, 260, 144, 0, '#dce7ec');
      fitImage(ctx, seniorAssets.cooling, 0, 0, 260, 144);
      return true;
    default:
      return false;
  }
}

function drawYear12Thumbnail(ctx, theme) {
  switch (theme) {
    case 'inheritance':
      roundBox(ctx, 0, 0, 260, 144, 0, '#eadfbe');
      fitImage(ctx, year12Assets.peas, 0, 0, 260, 144);
      return true;
    case 'generator': {
      roundBox(ctx, 0, 0, 260, 144, 0, '#d5e4eb');
      fitImage(ctx, expansionAssets.bench, 0, 0, 260, 144);
      roundBox(ctx, 35, 27, 35, 87, 7, '#ac6464', '#482f47', 1.4);
      roundBox(ctx, 190, 27, 35, 87, 7, '#7197af', '#2e4966', 1.4);
      textAt(ctx, 'N', 52, 71, '#fff3ed', 19, 'center');
      textAt(ctx, 'S', 208, 71, '#f4f7ff', 19, 'center');
      arrow(ctx, 78, 71, 182, 71, '#d9e9e9', 3.2, 10);
      line(ctx, 130, 15, 130, 126, '#e1d3d4', 2);
      for (let i = 0; i < 4; i++) roundBox(ctx, 107 + i * 2, 32 + i * 2, 46 - i * 4, 78 - i * 4, 6, null, '#e8a574', 2.4);
      return true;
    }
    case 'titration':
      roundBox(ctx, 0, 0, 260, 144, 0, '#e0e7ee');
      fitImage(ctx, year12Assets.titration, 0, 0, 260, 144);
      return true;
    case 'shoaling':
      roundBox(ctx, 0, 0, 260, 144, 0, '#d7e6e5');
      fitImage(ctx, year12Assets.tsunami, 0, 0, 260, 144);
      return true;
    case 'trial':
      roundBox(ctx, 0, 0, 260, 144, 0, '#eee1ec');
      dotGrid(ctx, 260, 144, 13, '#8e74a643');
      roundBox(ctx, 31, 20, 199, 108, 8, '#fdf7f5', '#c3a9c0');
      for (const [y, shade] of [[55, '#8f62a3'], [94, '#60869e']]) {
        line(ctx, 49, y, 213, y, '#ae97b4ae');
        for (let i = 0; i < 13; i++) {
          circle(ctx, 58 + (i * 37 % 127) + (y === 55 ? 14 : 0), y + i * 11 % 19 - 9, 3, shade);
        }
      }
      return true;
    case 'confidence':
      roundBox(ctx, 0, 0, 260, 144, 0, '#e1e8f0');
      dotGrid(ctx, 260, 144, 13, '#7387af38');
      roundBox(ctx, 31, 20, 199, 108, 8, '#fcf9f6', '#b0b9cd');
      line(ctx, 136, 33, 136, 115, '#be6f69', 1.65);
      for (const [i, [low, high]] of [[72,155], [102,182], [149,201], [82,171], [105,187]].entries()) {
        const y = 42 + i * 16;
        const colour = low > 136 ? '#a75647' : '#547f98';
        line(ctx, low, y, high, y, colour, 2);
        line(ctx, low, y - 3, low, y + 3, colour, 1.5);
        line(ctx, high, y - 3, high, y + 3, colour, 1.5);
        circle(ctx, (low + high) / 2, y, 3, colour);
      }
      return true;
    default:
      return false;
  }
}
