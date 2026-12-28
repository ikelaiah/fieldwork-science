import {createContext, runInContext} from 'node:vm';

export const homepage = 'https://ikelaiah.github.io/fieldwork-science/';

// Evaluate the same catalogue definitions as the app, without setting up any simulations.
export function readLessons(sources) {
  const model = createContext({});
  const catalogue = sources.get('nsw/catalogue.js');
  for (const [, name] of catalogue.matchAll(/setup:\s*(\w+)/g)) model[name] = () => {};
  runInContext(catalogue, model, {filename: 'nsw/catalogue.js'});
  for (const [filename, code] of sources) {
    if (filename.startsWith('labs/')) runInContext(code, model, {filename});
  }
  const collections = runInContext(`({
    nsw: [...primaryLabs, ...year7Experiments, ...year8To10Experiments, ...year10And11Experiments, ...year12Experiments],
    stem: stemLabs, guides: classroomGuides
  })`, model);
  return collections;
}

const examples = [
  {
    id: 'moon-phases',
    title: 'Moon phases',
    subtitle: 'NSW Science · Stage 4',
    outcome: 'https://curriculum.nsw.edu.au/learning-areas/science/science-7-10-2023/content/stage-4/',
    caption: 'The Moon as seen from Earth in the model’s Southern Hemisphere view.',
    observation: 'Choose New Moon under “Jump to a phase”. The lit portion reads 0%. At first quarter (day 7.4), it reads 50%. At last quarter (day 22.1), it reads 50% again, with the opposite side lit.',
    explanation: 'At first quarter the lit area is growing. At last quarter it is shrinking. The word “quarter” tells you how far through the cycle the Moon has travelled. Earth’s shadow only falls on the Moon during a lunar eclipse.'
  },
  {
    id: 'double-slit',
    title: 'Double-slit interference',
    subtitle: 'Independent STEM · Wave optics',
    caption: 'Five intervals between six bright bands of orange light. The scale shows distance from the central maximum.',
    observation: 'With a screen distance of 1 m, the span from A to B is 12 mm. Divide by five intervals to get a mean spacing of 2.4 mm. Convert the screen distance to 1,000 mm before calculating the wavelength.',
    calculation: '2.4 mm × 0.25 mm ÷ 1,000 mm = 0.0006 mm = 600 nm',
    explanation: 'Move the screen to 1.5 m. The same five intervals now span 18 mm. Move B to the new peak and repeat the calculation. The spacing and the screen distance both grow by half, so the wavelength stays at 600 nm.'
  }
];

function escape(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

export function lessonGuides({nsw, stem, guides}) {
  return examples.map(example => {
    const lab = [...nsw, ...stem].find(item => item.id === example.id);
    if (!lab) throw new Error(`Unknown lesson guide: ${example.id}`);
    const steps = lab.investigation || guides[lab.id];
    const path = `labs/${lab.id}/`;
    return {...example, lab, steps, path, url: homepage + path};
  });
}

export function guideLinks(pages, {nsw, stem}) {
  return `    <section class="guides" aria-labelledby="guide-heading">
      <div>
        <h2 id="guide-heading">Prediction guides</h2>
        <p>Explore worked examples from our ${nsw.length} NSW science lessons and ${stem.length} independent STEM explorations. Download the collection to run all ${nsw.length + stem.length} labs offline.</p>
      </div>
${pages.map(({lab, title, subtitle, url}) => `      <article data-guide="${lab.id}">
        <p class="exhibit-subject">Prediction guide · ${escape(subtitle)}</p>
        <h3><a href="${url}">${escape(title)} <svg aria-hidden="true" width="1em" height="1em" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 13 13 3M3 3h10v10"/></svg></a></h3>
        <p>${escape(lab.question)}</p>
        <a class="try-lab" href="#${lab.id}">Open simulation<span class="sr-only"> for ${escape(lab.name)}</span> <span aria-hidden="true">→</span></a>
      </article>`).join('\n')}
    </section>\n`;
}

export function sitemap(pages) {
  const urls = [homepage, ...pages.map(page => page.url)];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => `  <url><loc>${escape(url)}</loc></url>`).join('\n')}
</urlset>
`;
}

export function guideContent(guide, diagram) {
  const {lab, title, subtitle, steps, outcome, calculation} = guide;
  const [resource, resourceUrl] = lab.resource;
  const prediction = lab.id === 'moon-phases'
    ? 'In our Southern Hemisphere view, the left half looks bright at first quarter. Which side do you expect to be bright at last quarter?'
    : 'If you move the screen further from the slits, what will happen to the spacing between the bright bands?';
  return `<main>
  <section class="intro" aria-labelledby="title">
    <div>
      <p class="subject">Prediction guide · ${escape(subtitle)}</p>
      <h1 id="title">${escape(title)}</h1>
      <p class="question">${escape(lab.question)}</p>
    </div>
    <div class="prediction">
      <h2>Make a prediction</h2>
      <p>${prediction}</p>
      <p>Write your prediction on paper before checking the diagram.</p>
      <details>
        <summary>Check the diagram</summary>
        <figure>${diagram}<figcaption>${escape(guide.caption)}</figcaption></figure>
      </details>
      <a class="launch" href="../../#${lab.id}">Open simulation <svg aria-hidden="true" width="1em" height="1em" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 13 13 3M3 3h10v10"/></svg></a>
    </div>
  </section>
  <div class="lesson">
    <section>
      <h2>Investigation</h2>
      <p>${escape(lab.description)}</p>
      <ol>
${steps.map(step => '        <li>' + escape(step) + '</li>').join('\n')}
      </ol>
    </section>
    <section>
      <h2>Worked example</h2>
      <details>
        <summary>Reveal the working and explanation</summary>
        <p>${escape(guide.observation)}</p>
        ${calculation ? `<p class="calculation">${escape(calculation)}</p>` : ''}
        <p>${escape(guide.explanation)}</p>
      </details>
    </section>
  </div>
  <section class="notes">
    <h2>About the model</h2>
    <p>${escape(lab.model)}</p>
    ${outcome ? `<p>Suggested for Year ${lab.year} within Stage 4 (Years 7–8). <a href="${outcome}${escape(lab.syllabus)}">NSW syllabus · ${escape(lab.code)}</a></p>` : ''}
    <p>Further reading · <a href="${escape(resourceUrl)}">${escape(resource)}</a></p>
  </section>
</main>`.replace(/^ +\n/gm, '');
}

export function guidePage(guide, styles, diagram) {
  const {lab, title, subtitle, url} = guide;
  const library = lab.stem ? 'stem-library' : 'nsw-labs';
  return `<!doctype html>
<!-- Generated by node scripts/build.mjs. Edit scripts/lesson-guides.mjs and src/guides/. -->
<html lang="en-AU">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)} — ${escape(subtitle)} | Fieldwork Science</title>
<meta name="description" content="${escape(lab.summary)} Try the free simulation and follow a worked example.">
<link rel="canonical" href="${url}">
<link rel="icon" href="../../favicon.svg" type="image/svg+xml">
<style>
${styles}</style>
</head>
<body>
<header><nav aria-label="Main navigation">
  <a class="brand" href="../../">Fieldwork Science</a>
  <a href="../../#${library}">${lab.stem ? 'STEM labs' : 'NSW labs'} <span aria-hidden="true">→</span></a>
</nav></header>
${guideContent(guide, diagram)}
</body>
</html>
`.replace(/^ +\n/gm, '');
}
