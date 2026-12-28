import {mkdir, readFile, readdir, writeFile} from 'node:fs/promises';
import {join, relative, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Script} from 'node:vm';
import {guideContent, guideLinks, guidePage, lessonGuides, readLessons, sitemap} from './lesson-guides.mjs';

const source = new URL('../src/', import.meta.url);
const root = new URL('../', import.meta.url);
const scripts = [
  'shared/dom.js',
  'shared/images.js',
  'shared/canvas.js',
  'shared/simulation.js',
  'spatial/renderer.js',
  'nsw/catalogue.js',
  'nsw/lunar-cycle.js',
  'nsw/moon-phases.js',
  'nsw/forces-and-motion.js',
  'nsw/microscope.js',
  'nsw/separating-mixtures.js',
  'nsw/pendulum.js',
  'nsw/breathing.js',
  'nsw/atoms.js',
  'nsw/rock-cycle.js',
  'nsw/circuits.js',
  'nsw/circuit-builder.js',
  'nsw/immunity.js',
  'nsw/materials.js',
  'nsw/greenhouse-effect.js',
  'nsw/rainfall.js',
  'nsw/reaction-rates.js',
  'nsw/ripple-tank.js',
  'nsw/natural-selection.js',
  'nsw/osmosis.js',
  'nsw/collisions.js',
  'nsw/limiting-reagent.js',
  'nsw/seismic-waves.js',
  'nsw/cooling.js',
  'nsw/inheritance.js',
  'nsw/generator.js',
  'nsw/titration.js',
  'nsw/shoaling.js',
  'nsw/study-design.js',
  'labs/runtime.js',
  'labs/drawing.js',
  'labs/playback.js',
  'labs/investigations/motion.js',
  'labs/investigations/buoyancy.js',
  'labs/investigations/solar.js',
  'labs/investigations/regression.js',
  'labs/investigations/dilution.js',
  'labs/investigations/chromatography.js',
  'labs/investigations/mechanics.js',
  'labs/investigations/friction.js',
  'labs/investigations/erosion.js',
  'labs/investigations/atom-ledger.js',
  'labs/investigations/flower-visit.js',
  'labs/investigations/hidden-magnet.js',
  'labs/investigations/starch.js',
  'labs/investigations/outcrop.js',
  'labs/investigations/meiosis.js',
  'labs/investigations/equilibrium.js',
  'labs/investigations/double-slit.js',
  'labs/investigations/water-and-shade.js',
  'labs/investigations/networks-and-counts.js',
  'labs/investigations/measurement.js',
  'labs/investigations/energy-and-earth.js',
  'labs/investigations/field-surveys.js',
  'labs/investigations/optical-and-gas.js',
  'labs/mathematics.js',
  'labs/field-science.js',
  'labs/physical-science.js',
  'labs/primary-runtime.js',
  'labs/primary.js',
  'spatial/gallery.js',
  'spatial/measurement-rigs.js',
  'spatial/chemistry-bench.js',
  'spatial/classroom-apparatus.js',
  'spatial/friction-sled.js',
  'spatial/field-investigations.js',
  'spatial/interference-rail.js',
  'spatial/investigation-benches.js',
  'spatial/planetary.js',
  'spatial/season-and-boundary.js',
  'spatial/optics.js',
  'spatial/electricity.js',
  'spatial/field-instruments.js',
  'spatial/earth-and-motion.js',
  'spatial/airway-and-burette.js',
  'spatial/primary.js',
  'app/nsw-library.js',
  'app/stem-library.js',
  'app/previews.js',
  'app/landing-preview.js',
  'app/observations.js',
  'working/nsw.js',
  'working/investigations.js',
  'working/field.js',
  'working/mathematics.js',
  'working/worksheet.js',
  'app/simulation-view.js',
  'labs/classroom-guides.js',
  'app/router.js',
  'app.js'
];

async function readText(file) {
  return (await readFile(file, 'utf8')).replace(/\r\n/g, '\n');
}

async function imageSources() {
  const directory = fileURLToPath(new URL('images/', source));
  const entries = await readdir(directory, {recursive: true, withFileTypes: true});
  const paths = entries
    .filter(entry => entry.isFile() && entry.name.endsWith('.webp'))
    .map(entry => relative(directory, join(entry.parentPath, entry.name)).split(sep).join('/'))
    .sort();
  const images = await Promise.all(paths.map(async path => {
    const bytes = await readFile(join(directory, path));
    return [path, `data:image/webp;base64,${bytes.toString('base64')}`];
  }));
  return {
    web: Object.fromEntries(paths.map(path => [path, 'src/images/' + path])),
    offline: Object.fromEntries(images)
  };
}

async function build() {
  const coverPath = 'artwork/wentworth-falls.jpg';
  const [template, styles, vendor, images, cover, guideStyles, ...sources] = await Promise.all([
    readText(new URL('index.template.html', source)),
    readText(new URL('styles.css', source)),
    readText(new URL('vendor/three-r160.min.js', source)),
    imageSources(),
    readFile(new URL(coverPath, source)),
    readText(new URL('guides/styles.css', source)),
    ...scripts.map(file => readText(new URL(`js/${file}`, source)))
  ]);
  const sections = sources.map((code, index) => `// ${scripts[index]}\n${code}`);
  const lessons = readLessons(new Map(scripts.map((file, index) => [file, sources[index]])));
  const pages = lessonGuides(lessons);
  // Reuse the standalone lesson markup inside the app when navigating away would lose work.
  const documents = new Map();
  let guides = guideLinks(pages, lessons);
  guides += `<template id="guide-styles"><style>${guideStyles}</style></template>\n`;
  for (const page of pages) {
    const diagram = await readText(new URL(`guides/${page.id}.${page.id === 'moon-phases' ? 'html' : 'svg'}`, source));
    documents.set(page.path + 'index.html', guidePage(page, guideStyles, diagram));
    guides += `<template id="guide-${page.id}">${guideContent(page, diagram)}</template>\n`;
  }
  const icon = await readFile(new URL('favicon.svg', root));
  function render(offline) {
    const manifest = offline ? images.offline : images.web;
    const app = ["(() => {\n'use strict';", `const offlineBuild = ${offline};`,
      `const imageSources = ${JSON.stringify(manifest, null, 2)};`, ...sections, '})();\n'].join('\n');
    new Script(app, {filename: 'generated fieldwork script'});
    if (/<\/script[\s/>]/i.test(app) || /<\/script[\s/>]/i.test(vendor)) {
      throw new Error('Embedded JavaScript contains a closing script tag. Escape it before building.');
    }
    const coverSource = offline ? `src="data:image/jpeg;base64,${cover.toString('base64')}"`
      : `data-src="src/${coverPath}"`;
    let html = template.replace(`src="${coverPath}"`, coverSource)
      .replace('href="favicon.svg"', `href="data:image/svg+xml;base64,${icon.toString('base64')}"`);
    for (const [name, content] of Object.entries({styles, guides, vendor, app})) {
      const marker = `<!-- ${name} -->\n`;
      if (html.split(marker).length !== 2) throw new Error(`Expected one ${name} marker in the HTML template.`);
      html = html.replace(marker, () => content);
    }
    return html;
  }
  return new Map([['index.html', render(false)], ['offline.html', render(true)],
    ['sitemap.xml', sitemap(pages)], ...documents]);
}

const check = process.argv.includes('--check');
for (const [path, content] of await build()) {
  const output = new URL(path, root);
  if (!check) {
    await mkdir(new URL('.', output), {recursive: true});
    await writeFile(output, content);
    console.log(`Built ${fileURLToPath(output)}`);
    continue;
  }
  let current;
  try {
    current = await readText(output);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  if (current !== content) {
    console.error(`${path} is out of date. Run node scripts/build.mjs.`);
    process.exitCode = 1;
  } else {
    console.log(`${path} matches the source.`);
  }
}
