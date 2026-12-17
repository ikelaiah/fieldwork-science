# Fieldwork Science maintenance checklist

Keep these virtual labs free and open source, with no student accounts, no advertising or analytics, no persistent student records and full offline functionality.

**Never implement** more simulations, student registration, teacher dashboards, AI tutoring, cloud storage or gamification. Maintain the existing 100 labs. See the [project commitments](plan.md#project-commitments).

## Teacher confidence checklist

Use the [teacher hesitation review](plan.md#what-might-make-an-nsw-teacher-hesitate) to prioritise fixes. Check the resource itself. Teachers decide whether it suits their class.

The [scientific accuracy audit](lesson-review.md#scientific-accuracy-audit--17-december-2026) covers selected reference cases in all 100 labs. All 100 also received an offline launch check. See the [classroom checks and limitations](lesson-review.md#teacher-confidence-checks--17-december-2026) for the browser, touch and screen-reader tests.

### Scientific accuracy and credibility

- [x] **Verify model behaviour.** For each lab under review, reproduce a reference trial and a limiting case. Compare the visual, labels, units, readings and worked solution. Record corrections and assumptions in the [lesson review](lesson-review.md). Start with the trolley displacement and balanced-force checks in the plan.
- [x] **Review illustrations.** Check anatomy, apparatus and labels against reliable references. Keep credits clear about photographs, AI-generated illustrations and simulated results. Correct any depiction that could mislead a student.
- [x] **Make authorship and corrections easy to find.** Add a short About note with the project purpose, maintainer, source, licences, scope of review and an error-reporting route. Check it from the catalogue and a direct lab link. Test the links without submitting a report.

### School access and privacy

- [x] **Expose school IT information.** Link the [privacy notes](../README.md#privacy-and-school-it) from the site. Explain host logging, external links, session-only observations, offline use and the separate approval and filtering checks. Make no unverified claims of endorsement, consent exemptions or school access.
- [x] **Verify data handling.** In a fresh browser session inspect network activity and storage while changing controls, capturing A/B and sharing a lab. Verify that the app sends no observations, creates no persistent records and adds no tracking. Reopen the shared URL and confirm it starts a fresh lab.

### Curriculum fit

- [x] **Fix NSW stage search.** In `src/js/app/nsw-library.js`, match the actual stage. Add regression cases in `tests/nsw-accuracy.test.mjs` for all five searches in the plan. Confirm Stage 4 returns eight labs, Stage 5 returns nine and Stage 4 forces returns Forces and motion. Check year filters and clearing search.
- [x] **Check syllabus references.** Verify stage, outcome, edition and cohort links against NESA. Keep Years 7–10 placements clearly suggested. Check both Year 12 Biology and Physics links across the transition. Describe partial coverage accurately and keep STEM explorations separate.

### Accessibility and classroom reliability

- [x] **Check classroom use across all 100 labs.** Verify the investigation steps, capture and retry, narrow and projected layouts and all 95 printable worksheets. See the [classroom review and limits](lesson-review.md#classroom-usability-and-reliability--17-december-2026). The labs supplement teacher instruction, required textbooks and practical work.

- [x] **Put the question within reach.** Check Moon phases with keyboard, screen reader and 200% zoom. Make the two half-lit views distinguishable without relying on the image. Keep worked calculations available after the investigation prompt.
- [x] **Explain the practical limits.** Check that the virtual microscope distinguishes digital zoom from optical magnification and identifies the supplied photographs. State which hands-on skills the activity leaves to the teacher.
- [x] **Test classroom displays and controls.** Check projected readings, small screens, touch, keyboard and WebGL fallback. Record the configurations tested and any unresolved limitations.
- [x] **Protect offline use.** Open the downloaded `index.html` with networking disabled. Verify both catalogues, all 100 lab launches, representative A/B captures, reset and a printable worksheet. Label external resources that need a connection.

For source changes, regenerate outputs with `node scripts/build.mjs`, check them with `node scripts/build.mjs --check` and run `node --test`. Close tasks on verified results.

---

## Project history

Earlier releases and technical checks are retained for reference. The catalogue is complete.

## LinkedIn readiness and realistic circuit connections

See the [review and implementation plan](plan.md#linkedin-readiness-and-realistic-circuit-connections).

- [x] Correct the fused circuit diagram and schematic strip. Test the worked examples.
- [x] Synchronise manual probe placement, presets, both views, readings and captures.
- [x] Animate one probe, then paired moves, with flexible cables and contact-aware readings.
- [x] Animate the switch and wiring changes. Check interruption, touch, reduced motion, offline use and fallback diagrams.
- [x] Prepare the LinkedIn preview card and align the eclipse slider with its starting value.
- [x] Record [subject-by-subject lesson checks](lesson-review.md) and reproduce the SILO rainfall totals.

## Realistic planetary views in Three.js

Follow the [planetary rendering plan](plan.md#realistic-planetary-views-in-threejs) and its reference checks.

- [x] Capture the Sydney seasons baseline, improve framing and render the textured Sun.
- [x] Refine Earth lighting, ocean reflections, clouds and atmosphere. Check close-up detail and offline size.
- [x] Verify all four seasonal positions, the reference December readings and zero tilt.
- [x] Apply shared materials to Eclipse alignment and test the observer view and shadow controls.
- [x] Update the seismic globe exterior and check the cutaway, stations and wave paths.
- [x] Verify all three labs on desktop and mobile, offline, in captures and in fallback mode. Rebuild and test.

## Completed additions after the 90-lab review

Use the teaching windows, rendering decisions and reference trials in the [90-to-100 plan](plan.md#ten-proposed-investigations-in-priority-order).

- [x] 1. Compare breakaway and steady pulls with a force meter.
- [x] 2. Compare sediment loss under equal rainfall.
- [x] 3. Reconcile the atom ledger for two chemical equations.
- [x] 4. Track pollen transfer and later fruit set.
- [x] 5. Locate a hidden magnet from compass observations.
- [x] 6. Calculate starch disappearance rates from timed samples.
- [x] 7. Infer the sequence of events recorded in a rock outcrop.
- [x] 8. Trace two chromosome pairs from meiosis to gametes.
- [x] 9. Compare forward and reverse rates through an equilibrium shift.
- [x] 10. Measure a wavelength from double-slit fringe spacing.

## Completed investigations from the 80-lab review

Use the ranked proposals and reference cases in [the classroom plan](plan.md#ranked-investigations-and-first-acceptance-checks).

- [x] 1. Identify an unknown by density.
- [x] 2. Compare open and closed systems on a balance.
- [x] 3. Measure net oxygen production by a leaf.
- [x] 4. Compare seasons at opposite latitudes.
- [x] 5. Build and test a freshwater invertebrate key.
- [x] 6. Compare heat loss through classroom walls.
- [x] 7. Estimate a plant population with quadrats.
- [x] 8. Infer a plate boundary from earthquake depths.
- [x] 9. Focus a real image on an optical rail.
- [x] 10. Measure pressure and volume of trapped air.

## Classroom investigations

- [x] Add guided A/B investigations to Reaction rates and Two strips, one whole.
- [x] Revise the other 33 NSW lessons and 35 STEM explorations using the [catalogue revision plan](catalogue-revision-plan.md).
- [x] Add the ten proposed STEM investigations, seven orbitable apparatus views and numerical reference checks.

## Completed scenery rollout

- [x] Deliver Separate a mixture first. Verify the full apparatus, both close-ups, drag-versus-tap behaviour and the 8 g sand / 4 g salt recovery.
- [x] Checkpoint the offline build, tests, screenshots at orbit limits, touch and keyboard input, and WebGL fallback.
- [x] Upgrade Ice, liquid and vapour and Acid–base titration. Verify phase boundaries, graduations and eye-level meniscus readings.
- [x] Upgrade Fused circuit workbench and preserve probe placement and fuse state.
- [x] Upgrade Trolley collisions, Motion graphs track and Helmet liner drop test. Compare fixed measurement views and replay readings.
- [x] Upgrade AC generator lab, Optical prism table and Ripple tank. Check the EMF graph, prism spectrum and overhead wavelength measurement.
- [x] Upgrade Block projection workshop and check orbit, block editing and orthographic projections.
- [x] Checkpoint the bench labs against the route-specific acceptance checks in [the plan](plan.md#rollout-after-filtration).
- [x] Apply the hillside, anatomy and space settings to Rock cycle explorer, Breathing and blood flow, and Seismic waves through Earth.
- [x] Verify all 14 routes offline on desktop and phone layouts, including captures, reset, repeated navigation and fallback. Rebuild and check the standalone HTML.

## Horizontal drag in Three.js labs

- [x] Compare horizontal camera drags with a shared bench using the [near-face landmark test](plan.md#horizontal-drag-in-threejs-labs).
- [x] Align the circuit bench, service bench and seedling light trial. Enable background dragging in the five remaining 3D scenes with slider-only or fixed cameras.
- [x] Check mouse and touch direction in 41 offline WebGL scenes and six probe and plant close-ups. Verify slider limits, locked views, instrument controls, automated regressions and the standalone build.

## Google indexing for Fieldwork Science

See the [audit and decision table](plan.md#google-indexing-for-fieldwork-science). The Search Console checks below remain unverified and are optional diagnostics for missing search results.

- **1. Optional baseline check.** In Search Console, compare the indexed homepage with the live HTML. Check the reason, crawl date and selected canonical when available.
- [x] **2. Make the lesson examples readable.** Both questions and links appear before byte 625,000 in the initial HTML. The homepage declares one canonical URL.
- [x] **Offline checkpoint.** Verify the downloaded HTML works without network access. Check both catalogues, sample trials and a worksheet.
- [x] **3. Pilot two guides.** Generate Moon phases and double-slit guides from lesson data. Test direct visits without JavaScript under the project path, unique metadata, worked examples and both simulation launches.
- [x] **4. Generate the sitemap.** Include three canonical URLs. Check the four build outputs with `node scripts/build.mjs --check` and run `node --test`.
- **Optional sitemap check.** Verify the deployed files, sitemap processing, crawl dates and exclusions if a page is missing.
