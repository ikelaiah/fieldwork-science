import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';

const read = path => readFileSync(new URL('../' + path, import.meta.url));
const base = 'https://ikelaiah.github.io/fieldwork-science/';
const home = read('index.html');
const guides = [
  {id: 'moon-phases', question: 'Which two positions show a half-lit Moon from Earth?', example: 'day 22.1'},
  {id: 'double-slit', question: 'Does changing the screen distance change your wavelength estimate?', example: '600 nm'}
];

function checkCanonical(html, url) {
  const links = [...html.matchAll(/<link rel="canonical" href="([^"]+)">/g)];
  assert.deepEqual(links.map(match => match[1]), [url]);
  assert.doesNotMatch(html, /<meta[^>]+noindex/i);
}

test('both guides are discoverable in the first MB without running the app', () => {
  const initial = home.subarray(0, 1_000_000).toString().split('<script>')[0];
  checkCanonical(initial, base);
  for (const {id, question} of guides) {
    assert.ok(initial.includes(question));
    assert.ok(initial.includes(`href="${base}labs/${id}/"`));
    assert.ok(initial.includes(`href="#${id}"`));
  }
  assert.match(initial, /34 NSW science lessons and 66 independent STEM explorations/);
  assert.ok(initial.includes('href="./offline.html" download="index.html"'));
  assert.doesNotMatch(read("offline.html").toString(), /<(?:script|img)\b[^>]*\bsrc="(?!data:)|<link rel="stylesheet"/i);
});

test('static guides have unique metadata and launch the existing classroom links', () => {
  const titles = new Set();
  const descriptions = new Set();
  for (const {id, question, example} of guides) {
    const path = `labs/${id}/`;
    const page = read(path + 'index.html').toString();
    checkCanonical(page, base + path);
    assert.doesNotMatch(page, /<script\b/);
    titles.add(page.match(/<title>([^<]+)<\/title>/)[1]);
    descriptions.add(page.match(/<meta name="description" content="([^"]+)"/)[1]);
    assert.equal(page.match(/<h1\b/g).length, 1);
    assert.ok(page.includes(question) && page.includes(example));
    assert.match(page, /<ol>[\s\S]+<li>[\s\S]+<\/ol>/);
    assert.match(page, /<h2>About the model<\/h2>/);
    const href = page.match(/<a class="launch" href="([^"]+)"/)[1];
    assert.equal(new URL(href, base + path).href, base + '#' + id);
  }
  assert.equal(titles.size, guides.length);
  assert.equal(descriptions.size, guides.length);
});

test('the sitemap contains only the homepage and canonical guide URLs', () => {
  const xml = read('sitemap.xml').toString();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
  assert.deepEqual(urls.sort(), [base, ...guides.map(({id}) => base + 'labs/' + id + '/')].sort());
});

test('guides opened with saved work contain the same lesson as the standalone page', () => {
  const document = home.toString();
  for (const {id} of guides) {
    const page = read('labs/' + id + '/index.html').toString();
    const main = page.match(/<main>[\s\S]+?<\/main>/)[0];
    assert.ok(document.includes(`<template id="guide-${id}">${main}</template>`), id);
  }
});

test('students see the prediction before checking the diagram or launching the lab', () => {
  for (const {id} of guides) {
    const page = read('labs/' + id + '/index.html').toString();
    const prompt = page.indexOf('Write your prediction on paper');
    const diagram = page.indexOf('<summary>Check the diagram');
    const launch = page.indexOf('<a class="launch"');
    assert.ok(prompt >= 0 && prompt < diagram && diagram < launch, id);
  }
});

test('the lightweight web page and standalone download use identical artwork', () => {
  const web = home.toString();
  const offline = read('offline.html').toString();
  const manifest = html => JSON.parse(html.match(/^const imageSources = (\{[\s\S]*?^\});$/m)[1]);
  const paths = manifest(web);
  const embedded = manifest(offline);
  assert.ok(home.length < 2_000_000, 'Keep the initial document under 2 MB');
  assert.ok(!/data:image\/(webp|jpeg);base64,/.test(web));
  assert.deepEqual(Object.keys(paths), Object.keys(embedded));
  assert.ok(Object.keys(paths).length >= 130);
  for (const [name, path] of Object.entries(paths)) {
    assert.equal(path, 'src/images/' + name);
    assert.ok(embedded[name] === 'data:image/webp;base64,' + read(path).toString('base64'), name);
  }
  const cover = 'src/artwork/wentworth-falls.jpg';
  assert.ok(web.includes('data-src="' + cover + '"'));
  assert.ok(offline.includes('src="data:image/jpeg;base64,' + read(cover).toString('base64') + '"'));
});
