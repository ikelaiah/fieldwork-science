# Fieldwork Science

Fieldwork Science has 100 free, open-source virtual labs. Teachers can project a lab for a demonstration or share a direct link so students can run their own trials. All labs work in a browser without an account. [Open Fieldwork Science](https://ikelaiah.github.io/fieldwork-science/)

## Start learning

- **NSW science** has 34 lessons for Years 4–12. Filter by year, syllabus focus area or senior course. Each lab links to the relevant syllabus. Years 7–10 show suggested placements within Stages 4 and 5. [Browse NSW science](https://ikelaiah.github.io/fieldwork-science/#library)
- **STEM explorations** has 66 independent maths and science investigations. Filter by subject or search for a topic such as friction, linear regression or double-slit interference. [Browse STEM explorations](https://ikelaiah.github.io/fieldwork-science/#stem-library)
- **Online lesson guides.** Compare the two half-lit views in [Moon phases](https://ikelaiah.github.io/fieldwork-science/labs/moon-phases/) or calculate a wavelength in [Double-slit interference](https://ikelaiah.github.io/fieldwork-science/labs/double-slit/). Each guide includes a diagram, an investigation and a worked example. Select **Open simulation** to try it.
- **Turn a 3D view.** Drag across the apparatus or its background. The near side follows your mouse or finger. In labs with movable parts, drag the part itself to operate it. Use the camera sliders for precise angles.
- **Check and print the maths.** Search either catalogue for **worksheet** to find [77 science labs with worked calculations and 18 maths explorations with fully worked solutions](tasks/calculation-worksheets.md). Adjust the controls, take any required measurements and check the working below the readings. Select **Print worksheet** to print the current trial or save it as a PDF.
- **Compare trials.** Follow the investigation steps, adjust a control and select **Capture A**. Change one variable and select **Capture B** to compare the readings side by side.
- **Share a lab.** Select **Share lab** next to its introduction to open your device’s share menu or copy a direct link. The link opens a fresh lab. Your control settings and captured observations stay in your session.
- **Use it offline.** Select **Download HTML** in the catalogue footer and open the saved `index.html` in your browser. It contains both collections, including images and 3D models. From a saved copy, **Share lab** gives you the public link to that lab.

## Teaching notes

The [lesson review](tasks/lesson-review.md) includes a reference example and limitations for each lab. NSW outcomes identify relevant curriculum links. The independent STEM investigations are additional practice.

## Privacy and school IT

- **Student privacy.** Fieldwork Science collects and stores zero personal information. It has no student accounts, profile fields, or uploads. Search terms, control settings, and trial results are handled inside the open page. The app does not save or send them.
- **A single file.** The simulation code, styles, images, and datasets are embedded in `index.html`. School IT can inspect the same file students use. The app does not use analytics, tracking scripts, cookies, persistent browser storage, or a database. It does not request access to the camera, microphone, or location.
- **Hosting and resource links.** The public site host handles the request for the file. GitHub Pages logs visitor IP addresses for security. Resource links open separate sites subject to their own privacy practices. Opening the saved file locally allows the simulations to run without contacting the host. [GitHub Pages documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)

## Maintain the site

Use Node.js 22 or later to rebuild the site. The build uses Node’s standard library.

```sh
node scripts/build.mjs
node scripts/build.mjs --check
node --test
```

Open the generated `index.html` in a browser to preview your changes. The build also generates the online guides under `labs/<id>/index.html` and the [sitemap](https://ikelaiah.github.io/fieldwork-science/sitemap.xml). Commit the generated files with their sources. The `--check` command verifies all four outputs. Only the root `index.html` is needed to run the labs offline.

For a GitHub release, put the version heading in the release title. Start the body directly with the changes and attach the verified `index.html`.

| To edit | Go to |
| --- | --- |
| Page layout and styles | [`src/index.template.html`](./src/index.template.html) and [`src/styles.css`](./src/styles.css) |
| Online guides and sitemap | [Guide selection, examples and page generation](./scripts/lesson-guides.mjs) and [diagrams and styles](./src/guides/) |
| NSW Years 7–12 lesson text and models | [NSW catalogue](./src/js/nsw/catalogue.js) and the corresponding file under [`src/js/nsw/`](./src/js/nsw/) |
| Primary and STEM lessons, models and investigation steps | [`src/js/labs/`](./src/js/labs/) and [`src/js/labs/investigations/`](./src/js/labs/investigations/) |
| Worked calculations and printable worksheets | [Worksheet definitions and display](./src/js/working/) |
| 3D instruments and rendering | [`src/js/spatial/`](./src/js/spatial/) |
| Navigation, filters, previews and observations | [`src/js/app/`](./src/js/app/) |
| Images and catalogue previews | [`src/images/`](./src/images/) |

The build embeds the WebP files and combines the JavaScript source files into a single script. Add new JavaScript files to the ordered list in [`scripts/build.mjs`](./scripts/build.mjs). Keep each lesson’s `id` stable because it is used in its URL and to look up its preview image.

## Licence and credits

The software is available under the MIT License. Original explanations and diagrams are licensed under CC BY 4.0. Third-party images and datasets have their own licences, listed under **Credits and licences** in the app. [MIT License](https://opensource.org/license/mit) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

The [landing page cover](src/artwork/wentworth-falls.jpg) uses [Majestic Wentworth Falls](https://commons.wikimedia.org/wiki/File:Majestic_Wentworth_Falls.jpg) by Pillar to Moon (2020). The page shades and crops Wikimedia Commons’ 1920-pixel version to fit the screen.

The [social preview](src/artwork/fieldwork-science.jpg) uses [Hues of Blue](https://commons.wikimedia.org/wiki/File:Hues_of_Blue.jpg) by Jamenpercy with typography, shading and phases drawn using the [NASA/GSFC/Arizona State University CGI Moon Kit](https://svs.gsfc.nasa.gov/4720/). Both photographs and their adaptations use [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Keep these credits with reused artwork.
