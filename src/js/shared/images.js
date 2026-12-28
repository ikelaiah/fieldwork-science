// Keep Image instances stable for canvas and Three.js listeners. Registering a
// redraw handler must not download every texture in the catalogue.
const pendingImages = new WeakMap();
function loadImage(path) {
  const url = imageSources[path];
  if (!url) throw new Error(`Missing image: ${path}`);
  const image = new Image();
  pendingImages.set(image, url);
  return image;
}

function loadImageGroup(group) {
  const prefix = group + '/';
  const paths = Object.keys(imageSources).filter(path => path.startsWith(prefix));
  return Object.fromEntries(paths.map(path => [path.slice(prefix.length, -'.webp'.length), loadImage(path)]));
}

function requestImage(image) {
  const url = pendingImages.get(image);
  if (url) {
    pendingImages.delete(image);
    image.src = url;
  }
  return image;
}

function hasImage(image) {
  requestImage(image);
  return image.complete && Boolean(image.naturalWidth);
}

function watchImages(images, render) {
  for (const image of images) image.addEventListener('load', render);
  return () => {
    for (const image of images) image.removeEventListener('load', render);
  };
}

const labPhotos = loadImageGroup('lab');
const galleryStills = loadImageGroup('previews');
const instrumentCards = {
  ...loadImageGroup('instruments'),
  immune: labPhotos.plasma,
  mixtures: labPhotos.glassware
};
const expansionAssets = loadImageGroup('years-8-10');
const seniorAssets = loadImageGroup('years-10-11');
const year12Assets = loadImageGroup('year-12');
const stemPhotos = loadImageGroup('stem');

const solarPhoto = loadImage('year-7/sun.webp');
const photo = loadImage('year-7/moon.webp');
const cellImages = {
  plant: loadImage('year-7/plant-cells.webp'),
  animal: loadImage('year-7/cheek-cells.webp')
};
const labImage = loadImage('year-7/lab.webp');
const trolleyImage = loadImage('year-7/trolley.webp');

function watchExpansionArt(names, render) {
  return watchImages(names.map(name => expansionAssets[name]), render);
}
