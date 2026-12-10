const experiments = [
  ...primaryLabs,
  ...year7Experiments,
  ...year8To10Experiments,
  ...year10And11Experiments,
  ...year12Experiments
];

setupSiteControls();
setUpCatalogue();

watchImages([
  ...Object.values(expansionAssets), ...Object.values(seniorAssets), ...Object.values(year12Assets),
  ...Object.values(galleryStills), ...Object.values(instrumentCards), cellImages.plant, labImage, trolleyImage
], queueCardArt);

$('#hero-day').addEventListener('input', drawHero);
$('#hero-open').addEventListener('click', () => { transferMoonDay = +$('#hero-day').value; });
photo.addEventListener('load', () => { drawHero(); queueCardArt(); });
drawHero();
drawCardArt();
route();
