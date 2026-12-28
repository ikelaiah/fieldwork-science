# Fieldwork Science

Fieldwork Science has 100 free, open-source virtual labs. Teachers can project a lab for a demonstration or share a direct link so students can run their own trials. All labs work in a browser without an account. [Open Fieldwork Science](https://ikelaiah.github.io/fieldwork-science/)

These labs supplement teacher instruction, required textbooks and hands-on practical work. Choose a question that fits your lesson, compare two trials and discuss where the model differs from the real system.

## Start learning

Search either collection to find labs across all 100 activities. Choosing a year, topic, course or subject narrows results to that collection.

- **NSW labs** has 34 lessons for Years 4–12. Filter by year, topic or senior course. Each lab links to the relevant syllabus for 2027 teaching. Years 4–10 show suggested placements within Stages 2–5. [Browse NSW labs](https://ikelaiah.github.io/fieldwork-science/#nsw-labs)
- **STEM labs** has 66 independent maths and science investigations. Filter by subject or search for a topic such as friction, linear regression or double-slit interference. [Browse STEM labs](https://ikelaiah.github.io/fieldwork-science/#stem-library)
- **Prediction guides.** Compare the two half-lit views in [Moon phases](https://ikelaiah.github.io/fieldwork-science/labs/moon-phases/) or calculate a wavelength in [Double-slit interference](https://ikelaiah.github.io/fieldwork-science/labs/double-slit/). Each guide includes a diagram, an investigation and a worked example. Select **Open simulation** to try it. With saved observations, the guide opens over the catalogue. Select **Resume simulation** to continue with the saved readings. In Moon phases, use **Enlarge Moon views** to inspect the orbit or Earth view separately. **Scene in words** describes the current geometry and is also available for each capture.
- **Turn a 3D view.** Drag across the apparatus or its background. The near side follows your mouse or finger. In labs with movable parts, drag the part itself to operate it. Use the camera sliders for precise angles.
- **Check and print the maths.** Search either catalogue for **worksheet** to find [77 science labs with worked calculations and 18 maths explorations with fully worked solutions](tasks/calculation-worksheets.md). Adjust the controls, take any required measurements and check the working below the readings. Select **Print worksheet** to print the current trial or save it as a PDF. When both captures are available, the worksheet includes their readings by default. Untick **Include the A and B readings** for the current trial alone.
- **Compare trials.** Follow the investigation steps, adjust a control and select **Capture A**. Change one variable and select **Capture B** to compare the readings side by side. Use **Previous** and **Next step** to revisit instructions. In Moon phases, **Preview previous** and **Preview next** leave the active capture unchanged. Once both quarters are saved, **View saved captures** opens the comparison directly. Choose **Return to current step** to resume. The current step and captures stay in this tab until you reload or close the page.
- **Check a comparison.** Matching settings and readings trigger a reminder. In Moon phases, the guide suggests First quarter for A and Last quarter for B. Selecting the suggested phase changes the model. If you start with a different phase, you can save a second phase for your own pair without editing A. To repeat a phase deliberately, choose **Edit A** and then **Save same phase as B**. The worksheet shows the current phase, day and any matching captures. Choose **Worksheet · Print options for A and B** to review what to print. Moon worksheets include the two saved Moon views with the comparison. Untick **Include extension maths (cosine and modulo)** to print without calculations. Returning to the catalogue shows **Resume simulation** and the number of observations saved in this tab. Choose **Replace A** or **Replace B** to change the saved observation, or keep exploring with the original pair.
- **Retry a trial.** Reset the experiment to restore its starting settings. A new random sample may differ. Captures stay available through a reset. Open **Edit A** or **Edit captures**. Use **Replace A** or **Replace B** to update one observation without changing the other. **Clear pair** removes both without changing the experiment. Use **Undo** to reverse the last clear or replacement before capturing again.
- **Share a lab.** Select **Share lab** next to its introduction to open your device’s share menu or copy a direct link. The link opens a fresh lab. The link excludes your settings and observations.
- **Use it offline.** Select **Download HTML** in the catalogue footer and open the saved `index.html` in your browser. It contains both collections, including images and 3D models. From a saved copy, **Share lab** gives you the public link to that lab.

## Teaching notes

Select **About & privacy** in the catalogue or a lab for project details, school IT notes and licences. To [report an error](https://github.com/ikelaiah/fieldwork-science/issues), include the lab name, settings, observed result and expected result. Issues are public. Omit student information.

The [lesson review](tasks/lesson-review.md) includes a reference example and limitations for each lab. NSW outcomes identify relevant curriculum links. The independent STEM investigations are additional practice.

## Privacy and school IT

- **School access.** NSW public school staff can check [application approval and consent conditions](https://education.nsw.gov.au/policy-library/policies/pd-2024-0481-01) in Software Hub and check [student web filtering](https://education.nsw.gov.au/policy-library/policies/pd-2020-0471-01) separately. The project makes no claim of departmental approval. Other schools follow their own procedures.
- **Student privacy.** The labs require no accounts, names, profile fields or uploads. The app processes settings and observations in the open page. It does not transmit them or create persistent student records. Opening a guide from a result or during a filtered search temporarily saves your search, filters and starting card in this tab to restore your place. Moon phases remembers the current day when you return within the page. Captures stay in this tab while you browse labs. Reloading or closing the page clears them.
- **Sharing and printing.** **Share lab** shares only the lab link and title, or copies the link. It excludes settings and results. Printed worksheets and PDFs include the current trial and any selected comparison. Handle those copies under your school’s usual procedures.
- **A single offline file.** The web page requests artwork as needed. The offline download embeds the simulation code, styles, images and datasets in one file. The app does not use analytics, tracking scripts, cookies, persistent browser storage, or a database. It does not request access to the camera, microphone, or location.
- **Hosting and resource links.** The public site host handles requests for the page and its images. GitHub Pages logs visitor IP addresses for security. Resource links open separate sites subject to their own privacy practices. Opening the saved file locally allows the simulations to run without contacting the host. [GitHub Pages documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)

## Maintain the site

Use Node.js 22 or later to rebuild the site. The build uses Node’s standard library.

```sh
node scripts/build.mjs
node scripts/build.mjs --check
node --test
```

Open the generated `index.html` in a browser to preview your changes. The build also generates the online guides under `labs/<id>/index.html` and the [sitemap](https://ikelaiah.github.io/fieldwork-science/sitemap.xml). Commit the generated files with their sources. The `--check` command verifies all five outputs. Deploy both root HTML files with `src/images/` and `src/artwork/`. The **Download HTML** link saves the self-contained `offline.html` as `index.html`.

For a GitHub release, put the version heading in the release title. Start the body directly with the changes and attach the verified `offline.html` renamed to `index.html`.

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

The build embeds the WebP files in the offline copy and combines the JavaScript source files into a single script. Add new JavaScript files to the ordered list in [`scripts/build.mjs`](./scripts/build.mjs). Keep each lesson’s `id` stable because it is used in its URL and to look up its preview image.

## Licence and credits

The software is available under the MIT License. Original explanations and diagrams are licensed under CC BY 4.0. Third-party images and datasets have their own licences, listed under **Credits and licences** in the app. [MIT License](https://opensource.org/license/mit) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

The [landing page cover](src/artwork/wentworth-falls.jpg) and [social preview](src/artwork/fieldwork-science.jpg) use [Blue Mountains – Wentworth Falls](https://commons.wikimedia.org/wiki/File:Blue_Mountains_-_Wentworth_Falls_%286596121439%29.jpg) by Alex Proimos (2011), via Wikimedia Commons, licensed under [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). Both versions are resized, cropped and shaded. The social preview adds typography. Keep the attribution with reused artwork.
