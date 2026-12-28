const experiments = [
  ...primaryLabs,
  ...year7Experiments,
  ...year8To10Experiments,
  ...year10And11Experiments,
  ...year12Experiments
];

setupSiteControls();
setUpCatalogue();
setupGuideReturn();
observeCards(cardBox);

watchImages([
  ...Object.values(expansionAssets), ...Object.values(seniorAssets), ...Object.values(year12Assets),
  ...Object.values(stemPhotos), ...Object.values(galleryStills), ...Object.values(instrumentCards),
  cellImages.plant, labImage, trolleyImage, solarPhoto, photo
], queueCardArt);

const suspendLandingPreview = setupLandingPreview();
route();
