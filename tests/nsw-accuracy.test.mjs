import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {createContext, runInContext} from 'node:vm';

const model = createContext();
for (const file of ['lunar-cycle', 'atoms']) {
  runInContext(readFileSync(new URL(`../src/js/nsw/${file}.js`, import.meta.url), 'utf8'), model);
}

test('quarter Moons have distinct descriptions in the Earth view', () => {
  for (const [day, side] of [[0,'No lit face'],[7.4,'Left side'],[14.8,'Whole disc'],[22.1,'Right side']]) {
    assert.equal(model.moonBrightSide(model.moonPhaseIndex(day)), side);
  }
});

function catalogueFixture() {
  const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
  const ctx = createContext({$: () => ({}), worksheetSearch: () => ''});
  const definitions = read('src/js/nsw/catalogue.js');
  for (const [,name] of definitions.matchAll(/setup:\s*(\w+)/g)) ctx[name] = () => {};
  runInContext(definitions, ctx);
  for (const [,file] of read('scripts/build.mjs').matchAll(/'(labs\/[\w/-]+\.js)'/g)) {
    runInContext(read('src/js/' + file), ctx);
  }
  runInContext(read('src/js/app/nsw-library.js'), ctx);
  runInContext(read('src/js/app/simulation-view.js'), ctx);
  const labs = Array.from(runInContext('[...primaryLabs,...year7Experiments,...year8To10Experiments,...year10And11Experiments,...year12Experiments]', ctx));
  return {ctx, labs};
}

test('stage queries match actual NSW stages independently of years and other digits', () => {
  const {ctx, labs} = catalogueFixture();
  const find = query => labs.filter(ctx.catalogueQuery(query));
  for (const [stage, count] of [[2,2],[3,4],[4,8],[5,9],[6,11]]) {
    const matches = find('Stage ' + stage);
    assert.equal(matches.length, count);
    assert.ok(matches.every(lab => Math.ceil(lab.year / 2) === stage));
  }
  for (const query of ['Stage 4 forces','forces STAGE4','sTaGe   4 FoRcEs','SC4-FOR-01']) {
    assert.deepEqual(find(query).map(lab => lab.id), ['forces-and-motion']);
  }
  assert.equal(find('stage 5 forces').length, 0);
  assert.equal(find('').length, 34);
  assert.deepEqual(find('2024'), labs.filter(l => l.year <= 6));
  assert.deepEqual(find('2023'), labs.filter(l => l.year >= 7 && l.year <= 10));
  assert.deepEqual(find('2025').map(lab => lab.id), ['osmosis','trolley-collisions','pea-inheritance','ac-generator']);
});

test('syllabus links distinguish stages, course editions and HSC cohorts', () => {
  const {ctx,labs} = catalogueFixture();
  for (const lab of labs) {
    const links = ctx.simulationResources(lab);
    assert.ok(links.includes(lab.code));
    if (lab.year <= 10) {
      assert.ok(links.includes('/content/stage-' + Math.ceil(lab.year / 2) + '/'));
      assert.ok(links.includes(lab.year <= 6 ? 'science-and-technology-k-6-2024' : 'science-7-10-2023'));
      assert.match(ctx.simulationTopic(lab), /^Suggested Year/);
      assert.ok(ctx.simulationTopic(lab).includes(lab.year <= 6 ? '(2024)' : '(2023)'));
    } else {
      assert.ok(lab.syllabusUrl.includes(String(lab.edition)));
    }
  }
  for (const [id, oldCode, newCode] of [['pea-inheritance','BIO12-12','BI-12-01'],['ac-generator','PH12-13','PY-12-02']]) {
    const lab = labs.find(l => l.id === id);
    const links = ctx.simulationResources(lab);
    assert.ok(links.includes('HSC 2027 syllabus · ' + oldCode));
    assert.ok(links.includes('HSC 2028 syllabus · ' + newCode));
    assert.ok(links.includes(lab.course.toLowerCase() + '-11-12-2025/content/year-12/'));
    assert.ok(links.includes('Term 4, 2027'));
  }
});

test('the alignment review covers the live catalogue once and agrees with the NSW links', () => {
  const {ctx, labs} = catalogueFixture();
  const independent = Array.from(runInContext('stemLabs', ctx));
  const review = readFileSync(new URL('../tasks/lesson-review.md', import.meta.url), 'utf8')
    .split('## NSW syllabus alignment')[1].split(/\n## /)[0];
  const rows = review.split('\n').filter(row => row.startsWith('| ['));
  assert.equal(rows.length, 100);
  assert.equal(independent.length, 66);
  for (const lab of [...labs, ...independent]) {
    const matches = rows.filter(row => row.includes('/#' + lab.id + ')'));
    assert.equal(matches.length, 1, lab.id);
    const [row] = matches;
    assert.ok(row.includes('[' + lab.name + ']'), lab.id);
    assert.match(row, /\]\(https:\/\/curriculum\.nsw\.edu\.au\/|\]\(https:\/\/www\.nsw\.gov\.au\//);
    if (lab.stem) {
      assert.match(row, /\| (Content|Context|Extension) · /);
      assert.equal(lab.code, undefined);
    } else {
      assert.ok(lab.syllabusFocus?.trim(), lab.id);
      const links = ctx.simulationResources(lab);
      for (const code of [lab.code, lab.alternate?.code].filter(Boolean)) {
        const url = row.split('[' + code + '](')[1]?.split(')')[0];
        assert.ok(url && links.includes('href="' + url + '"'), lab.id + ' ' + code);
      }
    }
  }
});

test('quarter, full and new Moon each occupy one slider tick per cycle', () => {
  const classify = runInContext('day => phaseNames[moonPhaseIndex(day)]', model);
  const eventDays = [];
  for (let tick = 0; tick < 295; tick++) {
    const day = tick / 10;
    if (!/crescent|gibbous/.test(classify(day))) eventDays.push(day);
  }
  assert.deepEqual(eventDays, [0, 7.4, 14.8, 22.1]);
  for (const [day, name] of [
    [6, 'Waxing crescent'], [7.375, 'First quarter'], [7.5, 'Waxing gibbous'],
    [14.7, 'Waxing gibbous'], [14.75, 'Full Moon'], [14.9, 'Waning gibbous'],
    [22, 'Waning gibbous'], [22.125, 'Last quarter'], [22.2, 'Waning crescent'],
    [29.4, 'Waning crescent'], [29.5, 'New Moon']
  ]) assert.equal(classify(day), name, `Day ${day}`);
});

test('the first 18 elements each have two distinct isotopes with the same neutral electron count', () => {
  const elements = runInContext('elements', model);
  const shellCounts = runInContext('shellCounts', model);
  assert.equal(elements.length, 18);
  for (const [index, [symbol, , masses]] of elements.entries()) {
    const protons = index + 1;
    assert.equal(masses.length, 2, symbol);
    assert.equal(new Set(masses).size, 2, symbol);
    assert.ok(masses.every(mass => Number.isInteger(mass) && mass >= protons), symbol);
    assert.equal(shellCounts(protons).reduce((total, electrons) => total + electrons), protons, symbol);
  }
  const heliumMasses = Array.from(elements[1][2]);
  assert.deepEqual(heliumMasses, [4, 3]);
  const unstable = runInContext('radioactiveExamples', model);
  assert.ok(heliumMasses.every(mass => !unstable.has(`He-${mass}`)));
  assert.deepEqual(elements.flatMap(([symbol, , masses]) =>
    Array.from(masses, mass => `${symbol}-${mass}`).filter(isotope => unstable.has(isotope))
  ).join(','), 'Be-10,F-18,Na-22,Al-26,P-32');
});

test('both collections are searchable by title, guide terms and hyphenated identifiers', () => {
  const {ctx, labs} = catalogueFixture();
  const all = [...labs, ...runInContext('stemLabs', ctx)];
  assert.equal(all.length, 100);
  runInContext("guideTitles.set('double-slit', 'Double-slit interference')", ctx);
  const find = query => all.filter(ctx.catalogueQuery(query)).map(lab => lab.id);
  for (const lab of all) assert.ok(find(lab.name).includes(lab.id), lab.name);
  for (const query of ['double slit', 'Double-slit interference', 'double‑slit', 'interference', 'two slits']) {
    assert.ok(find(query).includes('double-slit'), query);
  }
  assert.equal(find('stage 6').length, 11);
  assert.deepEqual(find('SC4-FOR-01'), ['forces-and-motion']);
});

test('Moon descriptions distinguish the geometry of all eight positions', () => {
  const positions = ['between', 'below and to the left', 'below Earth', 'below and to the right',
    'opposite the Sun', 'above and to the right', 'above Earth', 'above and to the left'];
  positions.forEach((position, index) => {
    const description = model.moonGeometry(index * 29.5 / 8);
    assert.ok(description.includes(position));
    assert.match(description, /sunlight travels from left to right/);
  });
  assert.equal(model.moonGeometry(29.5), model.moonGeometry(0));
});

test('Moon worksheet separates the fraction of a cycle from the lit fraction', () => {
  assert.match(model.moonCycleExplanation(7.4), /one quarter.*50%/);
  assert.match(model.moonCycleExplanation(14.75), /halfway.*100%/);
  assert.match(model.moonCycleExplanation(22.1), /three quarters.*50%/);
  assert.match(model.moonCycleExplanation(29.5), /full cycle.*0%/);
});
