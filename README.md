# Fieldwork Science

Fieldwork Science is a free, open-source library of interactive simulations for NSW science classes in Years 4–12, with a separate STEM collection. Teachers can use it for demonstrations, and students can explore a model, change a variable, and see the result.

**Anyone can use it for free, with no payment, account, or registration required.**

## Start learning

- **Online.** Open the site link from your teacher. Browse by year, topic, or senior course, then open a simulation. Each simulation includes a short explanation and links to further resources.
- **Offline.** Use **Download HTML** on the site, or download [index.html](./index.html) from this repository. Open the saved file in your browser. The simulations, images, and readings work offline.
- **STEM explorations.** Try motion graphs, buoyancy, solar panel tilt, line fitting, and pH dilution. Follow **Investigation steps** in a lab and use **Capture A** and **Capture B** to compare two sets of readings.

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

Open the generated `index.html` in a browser to preview your changes. Commit it with the source changes so the hosted page and offline download include the same updates. The `--check` command verifies that the checked-in HTML matches the source.

| To edit | Go to |
| --- | --- |
| Page layout and styles | [`src/index.template.html`](./src/index.template.html) and [`src/styles.css`](./src/styles.css) |
| NSW Years 7–12 lesson text and models | [NSW catalogue](./src/js/nsw/catalogue.js) and the corresponding file under [`src/js/nsw/`](./src/js/nsw/) |
| Primary and STEM lessons | [`src/js/labs/`](./src/js/labs/) and [`src/js/labs/investigations/`](./src/js/labs/investigations/) |
| 3D instruments and rendering | [`src/js/spatial/`](./src/js/spatial/) |
| Navigation, filters, previews and observations | [`src/js/app/`](./src/js/app/) |
| Images and catalogue previews | [`src/images/`](./src/images/) |

The build embeds the WebP files and combines the JavaScript source files into a single script. Add new JavaScript files to the ordered list in [`scripts/build.mjs`](./scripts/build.mjs). Keep each lesson’s `id` stable because it is used in its URL and to look up its preview image.

## Licence and credits

The software is available under the MIT License. Original explanations and diagrams are licensed under CC BY 4.0. Third-party images and datasets have their own licences, listed under **Credits and licences** in the app. [MIT License](https://opensource.org/license/mit) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
