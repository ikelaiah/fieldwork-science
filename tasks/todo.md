# Classroom science roadmap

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

Use the ranked proposals and reference cases in [the classroom plan](plan.md).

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
- [x] Checkpoint the bench labs against the route-specific acceptance checks in [the plan](plan.md).
- [x] Apply the hillside, anatomy and space settings to Rock cycle explorer, Breathing and blood flow, and Seismic waves through Earth.
- [x] Verify all 14 routes offline on desktop and phone layouts, including captures, reset, repeated navigation and fallback. Rebuild and check the standalone HTML.

## Horizontal drag in Three.js labs

- [x] Compare horizontal camera drags with a shared bench using the [near-face landmark test](plan.md#horizontal-drag-in-threejs-labs).
- [x] Align the circuit bench, service bench and seedling light trial. Enable background dragging in the five remaining 3D scenes with slider-only or fixed cameras.
- [x] Check mouse and touch direction in 41 offline WebGL scenes and six probe and plant close-ups. Verify slider limits, locked views, instrument controls, automated regressions and the standalone build.

## Google indexing for Fieldwork Science

See the [audit and decision table](plan.md#google-indexing-for-fieldwork-science). Keep the existing classroom links and single-file offline workflow.

- [ ] **1. Record the baseline** (small, independent). In Search Console, inspect the homepage and compare the indexed report with the live HTML. Record the reason, crawl date and selected canonical when available. Resolve any access error first.
- [x] **2. Make the lesson examples readable.** Both questions and links appear before byte 625,000 in the initial HTML. The homepage declares one canonical URL.
- [x] **Offline checkpoint.** Verify the downloaded HTML works without network access. Check both catalogues, sample trials and a worksheet.
- [x] **3. Pilot two guides.** Generate Moon phases and double-slit guides from lesson data. Test direct visits without JavaScript under the project path, unique metadata, worked examples and both simulation launches.
- [x] **4. Generate the sitemap.** Include three canonical URLs. Check the four build outputs with `node scripts/build.mjs --check` and run `node --test`.
- [ ] **Search Console checkpoint.** After verifying the deployed files, submit the sitemap, confirm processing and inspect the homepage and a guide. Review crawl dates, exclusions and impressions after two to four weeks before expanding coverage.
