const elements = [
  ['H', 'Hydrogen', [1, 2], 'Used as a fuel in some fuel cells.'],
  ['He', 'Helium', [4, 3], 'Its low density is useful in weather balloons.'],
  ['Li', 'Lithium', [7, 6], 'Lithium compounds are used in rechargeable batteries.'],
  ['Be', 'Beryllium', [9, 10], 'Its low-density alloys are used in some aerospace parts.'],
  ['B', 'Boron', [11, 10], 'Boron compounds help make heat-resistant glass.'],
  ['C', 'Carbon', [12, 13], 'Graphite is a form of carbon used in pencil cores.', 'graphite', 'Graphite'],
  ['N', 'Nitrogen', [14, 15], 'Nitrogen makes up most of the air.'],
  ['O', 'Oxygen', [16, 18], 'Oxygen supports cellular respiration.'],
  ['F', 'Fluorine', [19, 18], 'Fluorine compounds are used in non-stick coatings.'],
  ['Ne', 'Neon', [20, 22], 'Neon gas can glow red-orange in an illuminated sign.'],
  ['Na', 'Sodium', [23, 22], 'Sodium is one of the elements in table salt.'],
  ['Mg', 'Magnesium', [24, 26], 'Magnesium alloys can make lightweight parts.'],
  ['Al', 'Aluminium', [27, 26], 'Its low density and protective oxide layer make it useful in cans.'],
  ['Si', 'Silicon', [28, 30], 'Silicon is used in solar cells and computer chips.', 'silicon', 'Polycrystalline silicon'],
  ['P', 'Phosphorus', [31, 32], 'Phosphates supply a plant nutrient in fertilisers.'],
  ['S', 'Sulfur', [32, 34], 'Sulfur is used to make sulfuric acid for industry.', 'sulfur', 'Elemental sulfur'],
  ['Cl', 'Chlorine', [35, 37], 'Chlorine compounds are used to disinfect swimming pools.'],
  ['Ar', 'Argon', [40, 36], 'Argon provides a protective atmosphere for some welding.']
];

const radioactiveExamples = new Set(['Be-10', 'F-18', 'Na-22', 'Al-26', 'P-32']);

function shellCounts(number) {
  return [Math.min(number, 2), Math.min(Math.max(number - 2, 0), 8), Math.max(number - 10, 0)].filter(Boolean);
}

function drawAtom(ctx, number, mass = elements[number - 1][2][0]) {
  const [, name, , , imageKey, sample] = elements[number - 1];
  const shells = shellCounts(number);
  scenePanel(ctx, '#232035', '#ac99c32c');
  textAt(ctx, 'Neutral atom', 25, 32, '#f0e9f4', 20);
  roundBox(ctx, 474, 38, 215, 339, 15, '#332b45', '#9382a174');
  const cx = 250;
  const cy = 220;
  const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 143);
  glow.addColorStop(0, '#9576ae83');
  glow.addColorStop(1, '#67578800');
  circle(ctx, cx, cy, 143, glow);
  const radii = [62, 105, 147];

  shells.forEach((electronCount, index) => {
    const radius = radii[index];
    circle(ctx, cx, cy, radius, null, '#cfb8e4aa', 1.3);

    for (let i = 0; i < electronCount; i++) {
      const tilt = i * 2 * Math.PI / electronCount - Math.PI / 2 + index * .24;
      const x = cx + Math.cos(tilt) * radius;
      const y = cy + Math.sin(tilt) * radius;
      circle(ctx, x, y, 7.1, '#f7caa8', '#fff1e2', 1.45);
      line(ctx, x - 2.5, y, x + 2.5, y, '#5e435b', 1.2);
    }
  });
  circle(ctx, cx, cy, 33, '#eac3d7', '#f6dde9', 2);
  textAt(ctx, elements[number - 1][0], cx, cy - 1, '#402a46', 25, 'center', 800);
  textAt(ctx, 'Electron shells', cx, 395, '#f1dded', 16, 'center', 600);
  textAt(ctx, name, 493, 68, '#fff0ee', 23);
  textAt(ctx, `Isotope: ${name}-${mass}`, 493, 97, '#e7cde7', 15);
  if (imageKey) {
    roundBox(ctx, 493, 121, 177, 156, 8, '#eee8ea');
    fitImage(ctx, expansionAssets[imageKey], 493, 121, 177, 156);
    textAt(ctx, sample, 493, 299, '#fff0ee', 15);
  } else {
    textAt(ctx, 'Nucleus', 493, 158, '#f5cee5', 16);
    textAt(ctx, `${number} proton${number === 1 ? '' : 's'}`, 493, 190, '#f3edf5', 19);
    textAt(ctx, `${mass - number} neutron${mass - number === 1 ? '' : 's'}`, 493, 216, '#f3edf5', 19);
    textAt(ctx, 'Electron arrangement', 493, 266, '#f5cee5', 15);
    textAt(ctx, shells.join(' · '), 493, 296, '#fff1f0', 24, 'left', 760);
  }
  textAt(ctx, `Atomic number ${number}`, 493, 346, '#dbcbe4', 14);
}

function setupAtoms() {
  const ctx = sceneContext();
  simulationControls(`
    <fieldset class="control">
      <legend>Choose an element</legend>
      <div class="periodic-picker">${elements.map(([symbol, name], index) => {
        const helium = index === 1 ? ' class="helium"' : '';
        return `<button type="button"${helium} data-element="${index + 1}" aria-pressed="false"><span>${index + 1}</span>${symbol}<span class="sr-only">, ${name}</span></button>`;
      }).join('')}</div>
    </fieldset>
    <div class="control"><label for="isotope-mass">Isotope</label><select id="isotope-mass"><option value="0"></option><option value="1"></option></select></div>
    <div class="control-rows"><button type="button" class="button" id="element-prev">Previous</button>
      <button type="button" class="button" id="element-next">Next</button></div>
    <p class="feedback" id="element-use" role="status"></p>`);
  let element = 1;
  const previous = $('#element-prev');
  const next = $('#element-next');
  const picker = $('.periodic-picker');
  const isotope = $('#isotope-mass');
  isotope.addEventListener('change', render);

  function render() {
    const [symbol, name, masses, use] = elements[element - 1];
    const mass = masses[isotope.selectedIndex];
    for (const [index, option] of Array.from(isotope.options).entries()) {
      const stability = radioactiveExamples.has(symbol + '-' + masses[index]) ? 'radioactive' : 'stable';
      option.textContent = name + '-' + masses[index] + ' · ' + stability;
    }
    previous.disabled = element === 1;
    next.disabled = element === elements.length;
    for (const button of picker.children) button.setAttribute('aria-pressed', String(+button.dataset.element === element));
    writeMeasures([
      ['Isotope', `${name}-${mass}`], ['Protons', String(element)],
      ['Neutrons', String(mass - element)], ['Electron shells', shellCounts(element).join(' · ')]
    ], {element, mass});
    $('#element-use').textContent = 'Element use: ' + use;
    drawAtom(ctx, element, mass);
  }
  picker.addEventListener('click', event => {
    const button = event.target.closest('button[data-element]');
    if (!button) return;
    element = +button.dataset.element;
    render();
  });
  previous.addEventListener('click', () => { element--; render(); });
  next.addEventListener('click', () => { element++; render(); });
  const removeArt = watchExpansionArt(['graphite', 'silicon', 'sulfur'], render);
  render();
  return removeArt;
}
