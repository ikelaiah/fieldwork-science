# Fieldwork Science maintenance plan

Fieldwork Science offers 100 free virtual labs. Teachers can pick one to demonstrate a concept, share a link or run it offline. The purpose of maintenance is to help a teacher judge whether a particular lab is accurate, suitable and reliable for their class. Choosing a different resource is a valid outcome.

## Project commitments

- Keep the resource free and open source.
- Keep all labs accessible without sign-in. Do not offer student accounts.
- Include no advertising or analytics.
- Keep no persistent student records. Settings and observations stay in the open page.
- Preserve offline functionality. The downloaded `index.html` must run all 100 simulations without a network connection.

**Permanent exclusions** apply to every future change. The collection is complete at 34 NSW science labs and 66 independent STEM explorations. Never add more simulations, student registration, teacher dashboards, AI tutoring, cloud storage or gamification. Corrections and improvements to existing labs remain in scope.

## What might make an NSW teacher hesitate?

17 December 2026 · [Maintenance checklist](todo.md#teacher-confidence-checklist)

The review at `d9388cb` checked the source, catalogue searches, reference calculations and generated files. All 69 automated tests passed. The questions below are plausible concerns based on that review. No teachers were interviewed, no school network was tested and the staff-only Software Hub listing is unknown.

### 1. Can I trust what the model shows?

A plausible animation can teach a misconception if its labels, readings and explanation disagree. Start with the [lesson review](lesson-review.md) and the [NSW accuracy review](nsw-2027-accuracy-review.md). When a model changes, verify a known result and a boundary case independently, then compare both with the visual, readouts and any worked solution. State which real effects are omitted.

For example, in [Forces and motion](../src/js/nsw/forces-and-motion.js), start from rest with 6 N right and 2 N left for two seconds. The net force stays at 4 N right. Doubling the mass from 2 kg to 4 kg reduces the displacement from 4 m to 2 m. Equal pushes should preserve an existing velocity. The ideal track omits friction and the animation compresses distances. A teacher should be able to see those limits before relying on the picture.

Check illustrations against the science they communicate, especially anatomy and apparatus. Keep AI-generated illustrations identified in the credits. Make clear when a learner is looking at an illustration, an actual photograph or a modelled result.

### 2. Who maintains this resource and how can I report a mistake?

Provide a short About note accessible from the catalogue and a direct lab link. Explain the project purpose, identify the maintainer using public information, link the source and licences, and give a working route for reporting errors. Describe which checks were performed and when. Claim independent review or classroom validation only where documented.

### 3. Can my school use it and what happens to student data?

Make the [privacy and school IT notes](../README.md#privacy-and-school-it) easy to find. Explain that Share lab opens a fresh lab, captures disappear when the session ends, and the offline file runs locally. Identify external links and the public host. [GitHub Pages logs visitor IP addresses](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages). Distinguish host logging from what the simulations do.

For NSW public schools, the [school operations procedures](https://education.nsw.gov.au/policy-library/policies/pd-2024-0481-01) cover web-based learning applications. Point staff to the Software Hub to check approval, conditions and applicable consent requirements. Student access is a separate [web filtering check](https://education.nsw.gov.au/policy-library/policies/pd-2020-0471-01). Avoid implying that free access, projection or a local download establishes permission. Catholic and independent schools follow their own processes.

### 4. Does this fit the syllabus I teach?

**Search defect corrected on 17 December 2026.** The old search matched the word “stage” and a year number independently. The [catalogue](../src/js/app/nsw-library.js) now matches stages separately and indexes both senior syllabus editions. The [regression tests](../tests/nsw-accuracy.test.mjs) cover the following cases.

| Search | Before correction | Verified result |
| --- | --- | --- |
| Stage 4 | Two Year 4 primary labs | Eight Stage 4 labs across Years 7–8 |
| Stage 5 | Two Year 5 primary labs | Nine Stage 5 labs across Years 9–10 |
| Stage 4 forces | No matches | Forces and motion |
| SC4-FOR-01 | Forces and motion | Forces and motion |
| 2025 | Two Year 11 labs | Two Year 11 labs and two Year 12 labs with alternate 2025 links |

Treat stage as a distinct field. Retain suggested years and make the relevant stage, outcome and syllabus edition easy to check. Describe the particular part of an outcome supported by a lab. Keep independent STEM explorations clearly labelled.

[NSW guidance](https://education.nsw.gov.au/teaching-and-learning/curriculum/science/planning-programming-and-assessing-science-7-10) recommends staggered implementation reaching Years 8 and 10 in 2027. [K–6 implementation](https://curriculum.nsw.edu.au/learning-areas/science/science-and-technology-k-6-2024/overview) starts in 2027. For senior science, retain the existing cohort notes and surface them before opening the lab. [Year 11 Biology and Physics change in 2027, Chemistry and Earth and Environmental Science in 2028](https://education.nsw.gov.au/teaching-and-learning/curriculum/science/planning-programming-and-assessing-science-11-12). A syllabus publication year alone does not tell a teacher which HSC cohort to select.

### 5. Can my students understand and operate it?

Keep the investigation question easy to find before optional calculations. For example, a student comparing the two quarter Moons can reason about illumination without evaluating a cosine. Both readings show 50%, so a text alternative needs to describe which side appears bright in each modelled view. Check that keyboard and screen-reader users can answer the same question as a student looking at the canvas.

[NESA includes simulations among practical investigations](https://curriculum.nsw.edu.au/learning-areas/science/science-7-10-2023/overview/course). Explain what each activity models and what still needs physical practice. For example, the virtual microscope supports comparing cell features in photographs. It gives no practice preparing a slide.

### 6. Will it work in front of a class?

The standalone file was 8.25 MB before transfer compression at review time. Check a cold start, a projected view, a smaller laptop screen, touch controls and operation without WebGL. Verify a direct link opens the intended lab and a saved copy works with the network disabled. Document any device or browser limitations observed. Leave school-specific performance unverified until tested.

Close each maintenance task when its scientific, curriculum, privacy or usability check passes. Leave teachers free to decide how often, if ever, to use the resource.

---

## Project history

The sections below preserve release decisions, reference trials and technical notes. Earlier proposals to build labs describe work already delivered. Only the [maintenance checklist](todo.md#teacher-confidence-checklist) defines current work.

### From 90 to 100 classroom labs

All ten investigations in this release are available in the STEM catalogue. The standalone site now contains 34 NSW lessons and 66 STEM explorations. Friction, erosion, pollination, relative dating and double-slit interference include optional spatial views. The reference trials and original priority order are recorded below.

## Review of the 90-lab catalogue

The December 2026 baseline has 34 NSW lessons (six primary and 28 secondary) and 56 STEM explorations, including mathematics and data investigations. This is a content review of the registered lessons and their investigation questions. The priority order reflects likely classroom reach, a gap in what students can investigate, and the quality of the evidence students can collect in a lesson.

- **Primary.** Seed flight, seedling growth, dissolving and the circuit tester already offer fair comparisons. Friction, soil erosion and flower reproduction would give teachers three more observable systems to investigate using familiar materials.
- **Years 7–10.** Forces and motion starts with applied forces. Catchment after rain budgets water. Where did the mass go? weighs a reaction vessel. Each has a natural follow-up in which students measure friction, collect sediment or account for individual atoms. The rock cycle and earthquake cross-sections offer a starting point for reasoning about geological time.
- **Years 11–12.** Pea crosses predict offspring, reaction rates follows gas production, and the lens and prism benches use ray optics. The collection has room for chromosome segregation, reversible reactions and interference. The new labs should let students use evidence to decide between explanations.

The year ranges below are suggested teaching windows. For primary, the plan uses the fair-testing and data outcomes in the K–6 syllabus starting in 2027. For Years 7–10, the 2023 syllabus starts in 2026. For senior courses, check the cohort when tagging a lesson. Year 11 Biology and Physics change in 2027, and Year 11 Chemistry changes in 2028. [K–6 outcomes](https://curriculum.nsw.edu.au/learning-areas/science/science-and-technology-k-6-2024/outcomes) · [Science 7–10 focus areas](https://curriculum.nsw.edu.au/learning-areas/science/science-7-10-2023/overview) · [Biology course structure](https://curriculum.nsw.edu.au/learning-areas/science/biology-11-12-2025/overview/course) · [NSW senior science implementation](https://education.nsw.gov.au/teaching-and-learning/curriculum/science/planning-programming-and-assessing-science-11-12)

## Ten proposed investigations, in priority order

| Rank and teaching window | Investigation and evidence to collect | Rendering choice and first acceptance check |
| --- | --- | --- |
| 1. Which surface takes the most pull? · Years 4–8 | Pull the same loaded sled horizontally across three surfaces. Primary students rank the steady pulls. Older students identify the breakaway peak and steady force on a newton-meter trace and explain how the sled can move at constant speed. | **Three.js + PBR** on the workshop sled, surface samples and meter. Keep the trace and scale face-on. In a reference run with a 10 N normal force and model coefficients of 0.4 static and 0.3 kinetic, the peak is 4 N and the steady pull is 3 N. |
| 2. How much soil leaves a slope? · Years 4–8 | Give bare and mulched trays the same slope, soil and simulated rain. Measure runoff volume and dry sediment mass separately. Ask which measurement supports a claim about soil loss. Extends Catchment after rain to erosion. | **Three.js + PBR** for soil cover, channels and settling jars. Keep a 2D side section and balance. Taring an empty filter and subtracting its mass from the dry filter plus sediment must agree with the collected sediment mass. Replaying a storm on reset trays gives a fair comparison. |
| 3. Where did every atom go? · Years 7–10 | Rearrange labelled molecule tiles to balance a reaction. Link particles to formulas and a before/after atom ledger, then ask students to balance an unfamiliar reaction with the counts hidden. Bridges Inside the first 18 elements and Limiting reagent bench. | **2D** symbol-labelled tiles. With magnesium oxide formation, two Mg atoms and one O₂ molecule make two MgO units. Both element totals must reconcile and chemical subscripts stay fixed. |
| 4. From flower visit to fruit · Years 4–8 | Model a self-incompatible flowering plant. Compare equal groups of bagged flowers, flowers receiving self pollen and flowers receiving compatible pollen. Track pollen arrival and later fruit set separately. This adds the part of the life cycle before the seedling trials. | **Three.js cutaway**, matte surfaces and a fixed labelled section. Follow pollen from anther to stigma and show the subsequent path to an ovule. A visit with no compatible pollen can leave a visible pollen deposit without setting fruit. |
| 5. Map a hidden magnet · Years 5–9 | Place a compass at chosen grid points, draw field directions and predict the orientation of a concealed bar magnet. Reveal it after recording a prediction, then reverse its poles and retest two points. Leads into the existing generator. | **2D overhead plotting grid** with a labelled compass and keyboard coordinates. In the ideal single-magnet model with background field off, reversing the poles reverses the needle at each sampled point with a nonzero field. |
| 6. How quickly does starch disappear? · Years 8–11 | Compare simulated starch readings with and without a digestive enzyme. Use the same starting starch level, estimate an initial rate from timed samples, then test a second temperature. Links digestion to rate analysis. | **2D** timed samples, calibrated readings and a concentration graph. The model control holds its starting value. A decline from 10 to 8 model units in the first two minutes gives a mean disappearance rate of 1 unit/min over that interval. |
| 7. Which geological event came first? · Years 7–11 | Inspect two faces of a model outcrop, correlate beds, then place deposition, an intrusion and a fault in order. Require students to point to the contact supporting each claim. Extends Rock cycle explorer from processes to reconstruction. | **Three.js + restrained PBR** for bed texture and exposed rock faces. Pair each with a labelled, patterned section. A fault cutting a dyke must be younger than the dyke. Accept multiple orders where the contacts leave the sequence unresolved. |
| 8. How can one parent make different gametes? · Years 9–12 | Follow two homologous chromosome pairs through meiosis. Change their orientation in the first division and pool gametes from repeated divisions. Connect the resulting combinations to the existing inheritance labs. | **2D** chromosome strips with allele letters, patterns and a step control. With unlinked A/a and B/b and crossing over disabled, one division produces two complementary gamete types. Across orientations, all four types are possible. |
| 9. Is a reaction still happening at equilibrium? · Year 12 Chemistry | Track forward and reverse events in a reversible A ⇌ B model. Once concentrations settle, add A at fixed volume and temperature and predict both the immediate rate change and the final ratio. | **2D** paired rate and concentration graphs. For the ideal first-order model with forward rate constant twice the reverse, the equilibrium B:A ratio is 2:1. Both event rates are equal and nonzero. Adding A temporarily changes the ratio, then it returns to 2:1. [NSW Chemistry Stage 6](https://www.nsw.gov.au/education-and-training/nesa/curriculum/science/chemistry-stage-6-2017) |
| 10. Measure light with two slits · Year 12 Physics | Span five fringe intervals with two screen cursors, divide to estimate the mean spacing, then infer wavelength from the slit separation and screen distance. Repeat at another screen distance as an independent check. Extends the optics rail to wave interference. | **Three.js** for rail geometry, with optional **PBR** on the mounts. Keep the calculated intensity pattern and ruler in a face-on 2D view. At 600 nm, 0.25 mm slit separation and a 1.00 m screen distance, five near-centre intervals span about 12 mm under the small-angle approximation. [NSW Physics teaching resources](https://education.nsw.gov.au/teaching-and-learning/curriculum/science/science-curriculum-resources-k-12/science-11-12-curriculum-resources/physics-year-11-and-12) |

## Classroom pilot and delivery

1. **Pilot labs 1–3.** Use friction for a Year 4 paired fair test and a Year 8 force-trace lesson. In erosion, ask students to defend their choice of measurement. In atom accounting, give a second equation before revealing the ledger. Each pilot should produce a prediction, two recorded states and a claim with evidence in 15–20 minutes.
2. **Build labs 4–7.** Check the diagrams and terminology with a science teacher. Ask a student to trace the pollen path, predict a withheld compass reading, calculate a rate and identify a geological contact from another viewpoint.
3. **Build labs 8–10.** Check pooled gamete counts, the equilibrium ratio and fringe spacing against the reference cases above. Give students an unseen setup and have them use their measurements to predict the result before revealing it.

Use the existing investigation steps, A/B captures and reset in each lab. Spatial labs should offer a limited orbit with a reset view and a keyboard-operable 2D mode that supports the same measurements. Use the University Workshop for indoor physics apparatus and field settings for outdoor samples. Check all ten from the standalone catalogue offline, at phone and projector widths, with no account required.

## Previous release · 80 to 90 labs

All ten investigations below are now in the STEM catalogue. The standalone library contains 90 lessons. The review and rankings describe the 80-lesson baseline used to select this release.

## Catalogue review

The current library has 80 routes. The NSW catalogue contains six primary and 28 secondary lessons. The STEM collection has 16 entries in the mathematics file, eight in field science, seven in physical science and 15 in the investigation files. This is a review of lesson content and controls, with the ten additions from the last release included in the baseline.

The catalogue already gives teachers several ways to teach circuits, motion, inheritance, mixtures and data handling. The largest opportunities are to have students **obtain a quantity that an existing lab supplies**, **explain a mechanism behind a familiar observation**, or **choose a sampling method and defend its result**. For example, Float or sink supplies the block density. School shade survey supplies the Sun angle. Sampling transect draws random numerical samples for the student. The proposed investigations give students the balance and cylinder, the tilted Earth, and the field sampling frame respectively.

The priority order favours activities useful across multiple classes, a clear gap from existing lessons, and evidence a pair of students can collect and explain in one lesson. Years are suggested teaching bands. The NSW Science 7–10 syllabus places working scientifically across its focus areas, and the Department’s curriculum guidance describes a progression from classifying matter to balancing equations. These informed the shortlist. [NESA course overview](https://curriculum.nsw.edu.au/learning-areas/science/science-7-10-2023/overview) · [NSW Department of Education guidance](https://education.nsw.gov.au/teaching-and-learning/curriculum/science/professional-learning-science-k-12/science-7-10-professional-learning-catalogue/engaging-with-the-new-science-7-10-syllabus)

## Ranked investigations and first acceptance checks

| Priority and suggested years | Student investigation and gap filled | Visual treatment | Reference case for the first working lesson |
| --- | --- | --- | --- |
| **1. Identify an unknown by density** · 7–9 | Tare a balance, weigh an irregular sinking solid, and subtract the initial cylinder reading from the final one. Use the density and instrument resolution to narrow the candidate materials. This supplies the missing practical before Float or sink. | **Three.js + PBR.** Use the school chemistry room, brushed balance pan and glass cylinder. Offer an eye-level meniscus view, readable graduations and a fixed diagram. | A 54.0 g object raises water from 40.0 to 60.0 mL. The student obtains 2.70 g/cm³. A differently sized piece of the same homogeneous material gives the same density within rounding. |
| **2. Where did the mass go?** · 7–10 | Predict what a balance will show during the same gas-forming reaction in open and closed systems. Then count atoms in a particle view and explain which material crossed the weighing boundary. Extends Reaction rates from speed and yield to conservation. | **Three.js + PBR.** Put the entire vessel and gas collector on the balance in the chemistry room. Outline the weighing boundary in both views. | With 150.0 g initially on the balance, a sealed trial ends at 150.0 g. An open trial releasing 0.8 g of gas ends at 149.2 g. Atom totals balance when the escaped gas is included. Use ideal readings with air-buoyancy effects omitted. |
| **3. When does a leaf produce net oxygen?** · 7–11 | Vary light around an aquatic shoot, keep temperature and shoot size fixed, and fit slopes to oxygen concentration over equal short intervals. Locate the light level where photosynthesis balances respiration. Extends the growth and habitat oxygen labs to a rate measured on one specimen. | **2D graph and chamber schematic.** A shared scale for dark and light traces matters most. Label the dissolved-oxygen probe and show its readings in a table. | In an ideal dark trial oxygen falls. At the compensation point the slope is zero despite continuing respiration. A rise from 6.0 to 6.6 mg/L in 10 min gives a net rate of 0.06 mg/L/min. |
| **4. Why is December summer in Sydney?** · 5–9 | Mark Sydney and a location at the opposite latitude. Compare June and December noon Sun angles and daylight hours, then remove axial tilt on a circular orbit. Connects School shade survey to the cause of seasonal change. | **Three.js with directional sunlight.** Keep the axis visible and fixed in space. Link the orbit view to a local horizon and daylight chart. A matte globe keeps the day–night boundary legible. | At 34° S with 23.4° tilt, the ideal noon altitudes are about 79.4° in December and 32.6° in June. With zero tilt, both solstices give 56° and 12 hours of geometric daylight. [NASA’s Earth facts](https://science.nasa.gov/earth/facts/) |
| **5. Build a key to freshwater invertebrates** · 5–9 | Inspect six illustrated specimens from an Australian freshwater survey. Build paired questions about observable traits, then ask a partner to identify a held-out specimen from a represented group. Extends Virtual microscope from observing structures to using evidence for classification. | **2D specimen plates.** Use credited close-ups, consistent scale bars and keyboard zoom. Pair each relevant feature with a text description. | A completed key resolves each of six reference groups once. A second specimen from one group follows the same path. If a required feature is obscured, the student can record insufficient evidence. |
| **6. Which wall keeps heat in?** · 7–10 | Choose a wall material and thickness for a model classroom. Hold area and inside and outside temperatures fixed. Compare steady heater power in watts and energy over one hour. Extends the cooling and mixing labs to a design decision. | **2D wall section and meters.** Show layer thickness to scale and label heat-flow arrows. The temperature profile and wattmeter carry the evidence. | With area 1 m², a 10 K temperature difference, conductivity 0.04 W/(m·K) and thickness 0.02 m, the ideal wall loses 20 W. Doubling thickness gives 10 W. State that the model omits drafts and surface resistance. |
| **7. Quadrat survey of a school oval** · 7–11 | Place equal-area quadrats by a path, then use random coordinates on the same patchy oval. Estimate daisy density and total abundance before revealing the census. Extends Sampling transect from a numerical sample to a decision about where to sample. | **2D overhead field map.** Keep frame area fixed, define how to count plants on an edge and provide keyboard cell selection. | Four 1 m² quadrats containing 12 plants give 3 plants/m² and an estimate of 300 on a 100 m² oval. Repeated trials on the same map reveal the effect of path-side placement. |
| **8. Read a plate boundary from earthquake depths** · 8–11 | Plot a supplied, labelled-as-synthetic earthquake catalogue. Draw a transect and classify an unknown margin using its depth–distance section and plate-motion arrows. Extends Seismic waves through Earth from tracing waves to interpreting event locations. | **Three.js cutaway with a linked 2D section.** Rotate the subsurface point cloud to see a dipping band. Encode depth by position, colour and numerical labels. | A synthetic band deepening by 100 km over 200 km horizontally dips about 27°. A contrasting shallow ridge dataset lacks that dipping band. Require both motion and depth evidence for classification. |
| **9. Focus a real image on a screen** · 8–11 | Move an illuminated arrow, a converging lens and a screen on a rail. Locate a sharp image, measure distances and compare image size and orientation. The prism lab covers dispersion, while this bench teaches image formation. | **Three.js + PBR.** Reuse the University Workshop rail, glass and metal mounts. Draw the screen image and rays from the thin-lens calculation and keep a fixed side-on ruler. | With focal length 10 cm and object distance 30 cm, the sharp image is inverted, 15 cm beyond the lens, at half the object's height. Moving the object inside the focal length gives no sharp image on the screen. |
| **10. What happens to trapped air when its volume halves?** · 9–11 | Change the volume of a fixed air sample at constant temperature. Read absolute pressure, graph pressure against volume and test whether the product stays constant. Extends the particle model from phase changes to a measurable gas law. | **Three.js + PBR.** A graduated transparent syringe, piston face and gauge make the volume reference and units visible. Keep the pressure–volume graph flat and the scale readable at every angle. | In the ideal model, 100 mL at 100 kPa absolute becomes 50 mL at 200 kPa absolute. Returning to 100 mL restores the first reading. Label the fixed temperature and amount of gas. |

## Delivery order

1. **Pilot density and mass conservation.** Each gets a complete investigation, instrument readings, an A/B capture and a numerical reference case. Reuse the chemistry room and limited orbit. Check that two students can read the same meniscus or balance display in both views.
2. **Build photosynthesis, seasons and classification.** Check the units on the oxygen slope, the opposite-hemisphere comparison, and whether the specimen key works on an unfamiliar example. Source the specimen plates and inspect their diagnostic features before building the key.
3. **Build insulation, quadrats and plate boundaries.** Keep the indoor and outdoor temperatures fixed during insulation comparisons, the underlying oval fixed between sampling schemes, and the same earthquake events selected in both projections.
4. **Build the lens rail and trapped-air bench.** Reuse the workshop and instrument components. Verify the out-of-focus and virtual-image cases and the distinction between gauge and absolute pressure.

Each lab can ship independently through the existing STEM registration and observation flow. Use the existing investigation files, spatial gallery and standalone builder. A new scene is justified where there is an apparatus to inspect or a spatial relationship to explain. For every spatial lab, provide the same controls, units and evidence in its diagram view. At each checkpoint, run the model reference cases, the standalone build check and an offline classroom trial at phone and projector widths. Keep student input in page memory and require no sign-in.

## Earlier scenery rollout

### Workshop and field settings for the previous 3D labs

For the subsequent review of all 70 lessons and ten proposed additions, see the [classroom revision plan](catalogue-revision-plan.md).

## Scope

The source audit found 22 Three.js lab routes. Fourteen use a solid background or a simple studio gradient, including three that create their renderer outside the gallery. Five already use photographic panoramas. The seedling, eclipse and tsunami scenes already have greenhouse, star-field or coastal scenery. Pond watch uses a 2D canvas.

## First release — Separate a mixture

Use the bundled University Workshop panorama as the backdrop and reflection source. Give both beakers and the funnel a narrow highlight along the rim and spout. Use brushed steel for the stand, clamp and support ring. Keep the paper diffuse so students can see grains collect on it. At the bright and dark ends of the orbit, check the liquid surface, funnel stem, falling drops and recovered crystals against the room.

Start the full-apparatus view close to its current angle. Try a horizontal orbit of ±22° and an elevation of 15–32° above the bench. Provide drag, keyboard-accessible sliders and Reset camera. Keep the Filter paper and Receiving beaker close-ups, with the latter following the receiver when it moves aside. Register vessel taps on release, with a small movement threshold in screen pixels. A drag starting on glass should turn the view without adding water, filtering or evaporating.

Verify a full pour at both rotation limits. The waterline stays level in the tilted source, the stream reaches the funnel and the drops enter the receiver. At the end, the paper holds 8 g of sand and evaporation recovers 4 g of salt. Orbiting or changing camera presets during any step preserves the volumes, progress and readings.

## Rollout after filtration

| Order | Lab | Setting and material treatment | Camera and acceptance check |
| --- | --- | --- | --- |
| 2 | Ice, liquid and vapour | Chemistry bench, reflective beaker rim and hot plate | Orbit the beaker. Keep graduations, phases and the particle panel visible at the extremes. |
| 3 | Acid–base titration | Chemistry bench, glass burette and flask, metal clamp | Orbit the full apparatus. Eye-level mode stays square to the lower meniscus. A stopcock tap dispenses exactly one drop. |
| 4 | Fused circuit workbench | Reuse the circuits workshop and brass finish on terminals and fuse contacts | Retain the ±35° rotation and probe close-ups. Turning the bench preserves switch, fuse and meter state. |
| 5 | Trolley collisions | Physics bench, brushed rails and wheel hubs | Orbit in Angled view. Fixed side and replay still show the contact instant accurately. |
| 6 | Motion graphs track | Same physics bench, subdued behind the narrow track strip | Keep the calibrated orthographic side view as default. In the inspection view project the scale and cart marker consistently. Reversal and graph readings agree at a given time. |
| 7 | Helmet liner drop test | Materials-testing workshop, reflective headform and guides, matte foam | Separate camera drag from tap-to-release. Orbiting during replay preserves the compression and force readings. |
| 8 | AC generator lab | Electrical workshop, copper windings and steel axle | Use its existing camera range. Turning the view at a fixed coil angle preserves the EMF and flux graph. |
| 9 | Optical prism table | Dim optical bench with restrained reflections on the prism and dial | Feed the room texture into the custom prism shader. Keep prism and screen drags distinct from camera motion. Check the spectrum against the dial and screen. |
| 10 | Ripple tank | Physics lab, subtle water and tank-edge reflections | Update the water shader, add limited horizontal orbit to the 3D view and retain its elevation control. Keep wavelength measurement in the calibrated overhead view. |
| 11 | Block projection workshop | Model-making bench with matte blocks and a low-sheen grid | Keep the existing orbit and exact top, front and side views. An orbit drag must never place a block. |
| 12 | Rock cycle explorer | Use the bundled hillside behind the cutaway. Give rock surfaces diffuse daylight | Retain landscape rotation. Verify the tracked parcel, layer boundaries and hand-lens panel at both limits. |
| 13 | Breathing and blood flow | Softly lit anatomy teaching space for the chest model, softly shaded tissue and a quiet backdrop at air-sac scale | Allow a small orbit in the chest view. Preserve magnification and the close-up alignment of gas paths and labels. |
| 14 | Seismic waves through Earth | Dark, low-contrast space backdrop around the globe | Use the existing globe rotation as the main inspection control. Keep a face-on cutaway preset for reading the P and S paths and shadow zones. |

## Implementation and verification

- Build filtration first in `src/js/spatial/chemistry-bench.js`. Reuse `labBeaker`, `setBenchEnvironment` and `benchOrbit`. Add movable camera targets or adjustable limits only as needed for the presets. Only experiment actions update the simulation model.
- For the generator, ripple tank and seismic globe, reuse the panorama-loading portion of the gallery helper independently of its worktop and gallery controls. Update shaders that sample a room explicitly. Reuse bundled imagery and credit any new, locally embedded assets.
- After filtration, after the bench labs, and after the contextual scenes, rebuild with `node scripts/build.mjs`, verify with `node scripts/build.mjs --check`, and run `node --test`. Inspect each changed scene at its default and limits, including glass viewed against a bright window.
- Exercise desktop mouse, touch and keyboard controls, reset, reduced motion, observation captures, and diagram fallback with WebGL disabled. Compare readings before and after camera movements. Open the standalone HTML with networking blocked and revisit scenes to check image loading and texture disposal.

## Horizontal drag in Three.js labs

Use the apparatus as the reference for a drag. Starting from a front view, dragging right should carry a visible mark on the near face to the right and reveal the object's left side. The camera orbits left around its target. Dragging left reverses this. This is the default horizontal convention in [Three.js r160 OrbitControls](https://github.com/mrdoob/three.js/blob/r160/examples/jsm/controls/OrbitControls.js).

1. Use a shared `benchOrbit` scene as the browser reference. In `src/js/spatial/gallery.js`, rightward motion already decreases camera yaw. Check each independent camera-drag handler against the same visible landmark test, starting away from an orbit limit. A globe rotating on its own axis uses a different transform and can produce the same screen motion with the opposite sign.
2. Align confirmed exceptions at the camera handlers. The circuit and service benches use `electricBench` in `src/js/spatial/electricity.js`. The seedling light trial uses `nurseryRig` in `src/js/spatial/primary.js`. Both handlers currently increase camera yaw on a rightward drag. Preserve their sensitivity, angle limits, framing, slider directions and apparatus interactions.
3. Verify with a mouse and a one-finger drag in the shared reference and each corrected lab, including close-up views. Reverse each drag to return to the starting angle, exercise both stops, and confirm circuit contacts and switches still work. Check that a camera drag alone preserves the scientific readings. Record the direction in a focused regression check, rebuild the standalone HTML, run the build check and test suite, and repeat the gesture in the offline file.

The v1.2.0 scope also covers background dragging in the buoyancy tank, ripple tank, generator, shadow alignment and coastal shelf. Use their existing camera sliders where available. Keep fixed measurement presets locked, let coil and Moon drags operate the apparatus, and distinguish a gauge tap from a shelf drag.

## Realistic planetary views in Three.js

Start with the Sydney seasons view in the reference screenshot. The orbital view needs a recognisable sunlit Earth at classroom scale. The close-up should show land, ocean and cloud detail. Apply the same visual treatment to Eclipse alignment and the exterior of Seismic waves through Earth. Moon phases and Orbit release use 2D canvas, so they fall outside this Three.js pass.

### 1. Frame and light the Sydney seasons scene

**Scope** Small. Start in `src/js/spatial/season-and-boundary.js`. This is the first task.

- [x] Capture the current orbit and globe close-up in desktop and phone layouts. Reproduce the December solstice at 22.9° tilt and maximum camera elevation from the screenshot.
- [x] Bring Earth closer in the orbit composition, fit the whole orbit across camera limits and keep the north marker and both sites legible. Reduce the weight of the orbit line. Use the bundled solar image for a luminous disc with subtle falloff and correct occlusion.
- [x] Check all four seasons and both sites. Sunlight must come from the Sun as the camera moves. The axis must retain its direction through the year. At the reference setting, Sydney should read 78.9° and 14.2 hours, with 9.8 hours at the northern site.

### 2. Refine Earth's surface and atmosphere

**Scope** Medium. Build on task 1 in the seasons scene, a shared planetary material helper and the build script. Handle any new source maps and credits as a separate asset step.

- [x] Compare the existing 1024 × 512 Earth map at both viewing distances. If it limits the close-up, trial a compressed 2048 × 1024 cloud-free map with aligned ocean mask and separate clouds. Check redistribution terms and record attribution in `src/index.template.html`. The current Earth map already includes clouds.
- [x] Use the ocean mask to confine sunlight glints to water. Keep land matte and cloud detail subtle. Add a thin, sunlit atmospheric edge and a gradual transition into night. Attach layers to the globe so geography stays registered with the site markers. Keep lighting local to planetary scenes.
- [x] Check the poles, longitude seam, site positions and day/night boundary in close-up. Compare the same camera poses before and after, record the standalone file size and check drag responsiveness. Retain extra maps only where they make a visible difference.

**Checkpoint** Review both Sydney views side by side with the baseline. Confirm that zero tilt gives 12 hours of daylight at both sites and that moving the camera leaves all readings stable.

### 3. Apply the treatment to Eclipse alignment

**Scope** Small. Depends on task 2. Work in `src/js/spatial/field-instruments.js` and the shared helper.

- [x] Reuse Earth shading and the solar disc while preserving the existing eclipse shadow shader. Ensure clouds darken beneath the Moon's shadow. Give the Moon a dry, matte surface with grazing-light relief where a suitable elevation map is available.
- [x] Check partial, total, annular and clear solar alignments and a lunar shadow crossing against the observer panel. Keep the exaggerated scale explicit and preserve the optional cone, Moon dragging and sky orbit.
- [x] Run `node --test tests/eclipse-alignment.test.mjs`. Compare measurements and captures before and after a camera drag.

### 4. Refine the seismic globe and cutaway

**Scope** Small. Depends on task 2. Work in `src/js/nsw/seismic-waves.js` and the shared helper.

- [x] Apply the Earth finish to the two exterior hemispheres. Preserve the existing longitude mapping across the join. Clip clouds and atmosphere to the visible shell when the globe opens.
- [x] Inspect the whole globe and rotating cutaway face-on and from either side. Check the exposed layers, station marker and P and S paths at 60°, 120° and 155° against the original cross-section.

### 5. Verify the standalone release

**Scope** Small. Depends on tasks 1–4. Rebuild `index.html` and refresh affected catalogue stills if they depict the superseded views.

- [x] Run `node scripts/build.mjs`, `node scripts/build.mjs --check` and `node --test`. Compare desktop and phone screenshots for each view with matching inputs.
- [x] Exercise drag, touch, camera limits, reset, Capture A/B and repeated lab switching. Check texture cleanup, shader errors and image loading from a cold start. Verify the saved HTML offline with WebGL enabled and the measurement diagrams with WebGL disabled.

### Verification on 12 December 2026

- Compared offline Chrome captures at 1440 px and a 390 px emulated phone width. At the December solstice with 22.9° tilt and maximum elevation, Sydney read 78.9° and 14.2 hours. The northern site read 33.1° and 9.8 hours. Both gave 12.0 hours at zero tilt.
- The 2048 × 1024 surface uses a water mask derived from its blue channel relative to land. A separate 1024 × 512 cloud opacity map and lunar elevation map fit in the standalone page. Its size changed from 7,531,183 to 7,818,669 bytes including catalogue stills.
- Checked both sites in all four seasons, solar and lunar alignments, Moon drag, guide visibility, the 60°, 120° and 155° stations and both sides of the cutaway. Camera drags changed the captures while preserving the readings in all three labs.
- Verified mouse and emulated touch input, the camera limits and reset, the offline measurement views with WebGL disabled, and stable Three.js texture and geometry counts after repeated lab changes. The build check and all 40 automated tests passed.

## LinkedIn readiness and realistic circuit connections

Review of `29a6240` on 13 December 2026. The live homepage matched the local build and all 40 tests passed. The catalogue contains 100 distinct activities with model notes and investigation steps. All 34 NSW lessons include a syllabus reference. The other 66 are independent STEM investigations. These checks establish coverage, not independent validation of every teaching claim. See the [prior NSW review](nsw-2027-accuracy-review.md) for its scope and limitations.

**Original recommendation** Correct the circuit representations before showcasing them. Reserve claims about curriculum coverage for specific activities and outcomes that have been checked. The [Stage 5 Energy content](https://curriculum.nsw.edu.au/learning-areas/science/science-7-10-2023/content/stage-5/fab404b99e) includes constructing circuits, drawing them and comparing measurements. [SC5-EGY-01](https://curriculum.nsw.edu.au/learning-areas/science/science-7-10-2023/outcomes) also involves evaluating energy choices. Retain the lamp lesson's school lighting discussion.

### 1. Make circuit diagrams agree with the lesson

Medium, independent. Review `src/js/labs/physical-science.js`, `src/js/spatial/electricity.js`, `src/js/nsw/circuits.js` and `tests/circuit-bench.test.mjs`.

- [x] In the fused workbench's parallel measurement diagram, remove the far-right wire joining the two supply rails around both loads. Keep the series return. Show the fuse and its open state on the 3D schematic strip and mark the actual fuse contacts when measured. Hide probe highlights in modes without attached probes.
- [x] Add numerical checks using the guide settings below. Trace both diagrams from source to return with each switch and fuse state. Verify the drawn connections as well as the numbers. The existing bench test checks tabletop clearance only.

| Lesson trial | Expected result |
| --- | --- |
| 5 V, two fixed 12 Ω lamps, switch closed | Series gives 0.21 A total, 2.5 V and 0.52 W per lamp. Parallel gives 0.83 A total, 5 V and 2.08 W per lamp. |
| 6 V, 6 Ω and 12 Ω loads, 1 A fuse | Series gives 0.33 A and drops of 2 V and 4 V. Parallel would draw 1.5 A. The idealised fuse opens immediately, leaving 0 A and 6 V across it with the switch closed. |

**Checkpoint** A learner can trace the same current paths in the 3D bench, schematic and measurement diagram. Compare with [OpenStax on resistor networks](https://openstax.org/books/college-physics-2e/pages/21-1-resistors-in-series-and-parallel).

### 2. Give each probe one contact state

Medium, follows step 1. Work in the two circuit views, `src/js/spatial/gallery.js` and `src/js/app/observations.js`.

- [x] In `circuits-lab`, reconcile terminal taps, red and black selectors, lamp and battery presets and the 2D view. Show “Custom” for a pair that matches no preset. Test reversed polarity, both tips on one terminal, reselecting a preset and switching views. Keep the signed voltage and Capture A/B settings consistent.
- [x] In `circuit-service`, reuse the same target selection for A, B and the fuse. Park both probes for supply current and total resistance. Preserve the existing meter rules. Keep switch and fuse actions independent of repeated animation redraws.
- [x] Distinguish picking a probe from orbiting the bench. A tap on a handle or its cable can select that lead, then a terminal tap moves it. Retain alternating terminal taps and keyboard selectors. Mark the next probe by name as well as colour.

**Checkpoint** With no motion enabled, changing a connection through any supported control yields matching tips, schematic, controls, meter and saved observation.

### 3. Animate one probe, then both

Medium, follows step 2. Start with the red lead on `circuits-lab` in `src/js/spatial/electricity.js`. Reuse the gallery animation clock and extend `tests/circuit-bench.test.mjs`.

- [x] Replace the one-frame move with a short lift clear of the contact, a curved move above nearby components and a controlled descent. Trial 300–550 ms depending on distance. Keep the probe rigid and its cable attached at the handle. Keep the meter end fixed. Bend the slack gradually and let it settle without bouncing the contact.
- [x] Sample intermediate positions for clearance over the lamps, meter, switch, fuse and bench. Reuse cable buffers during movement. Check near and far moves in both inspection cameras and at the orbit limits. Follow a moving tip smoothly in close-up.
- [x] Bring the black probe and paired presets into the same animation, staggering only when needed to avoid crossing. Display a dash while contact is broken, never a false zero or a premature reading. Hold Capture A/B until both tips settle. Keep genuine circuit quantities updating independently.
- [x] On another selection, start from the current pose. Cancel cleanly on reset, view change or exit. Respect reduced motion with immediate placement. Keep the camera responsive and avoid restarting on a redraw.

**Checkpoint** On both benches, a rapid A → B → A sequence ends with the correct reading, no detached cable, no duplicate animation and no stale capture.

### 4. Finish the other wiring transitions

Small, follows step 3. Use `src/js/spatial/electricity.js` and the bench tests.

- [x] Pivot the switch about its hinge and apply electrical changes at contact or separation. For a series/parallel change, show the old jumper disconnect and the replacement lead or leads seat. Distinguish the temporary rewiring state from a measured trial. Never simulate a transient short or trip the fuse from an intermediate visual pose.
- [x] Test rapid toggles, fuse replacement, keyboard and touch, both cameras, reduced motion, 2D fallback and offline capture. Run `node --test tests/circuit-bench.test.mjs`, `node --test`, `node scripts/build.mjs` and `node scripts/build.mjs --check`.

Scope covers the two Three.js circuit benches. The separate 2D circuit construction board and the material tester use different interaction models.

### 5. Prepare the public link and review remaining lessons

Independent of the animation. Small for the link card, ongoing for subject review.

- [x] Follow [LinkedIn's sharing guidance](https://www.linkedin.com/help/linkedin/answer/a521928). Add a title, description, canonical share URL and a public image URL using Open Graph tags in `src/index.template.html`. Use a dedicated landscape image from the Blue Mountains cover and an actual lab. Keep offline operation intact.
- [x] Reconcile the eclipse lesson's initial vertical miss of 0.12 with its 0.05 slider increment. Confirm a reset and a manual return to the same setting give identical readings.
- [x] For each advertised lesson, record the learning aim, syllabus edition where applicable, a worked trial, a limiting case and what the model omits. Review by subject in small batches, starting with the labs in the post. Check the [K–6 rollout](https://curriculum.nsw.edu.au/learning-areas/science/science-and-technology-k-6-2024/overview) and [senior course dates](https://education.nsw.gov.au/teaching-and-learning/curriculum/science/planning-programming-and-assessing-science-11-12) when naming cohorts. See the [lesson review](lesson-review.md) for the results.

### Release checks

The original dawn illustration was replaced with Jamenpercy’s photograph of sunrise in Blue Mountains National Park. The cover, preview image, source credits and licence are documented in the [README](../README.md).

The release uses the real photograph on the homepage and in the share image. Verify the public HTML and JPEG after deployment. LinkedIn’s [Post Inspector](https://www.linkedin.com/post-inspector/) can refresh the platform cache. Independent teacher feedback is still needed before describing the collection as classroom validated.

## Google indexing for Fieldwork Science

15 December 2026 · [Implementation checklist](todo.md#google-indexing-for-fieldwork-science)

First establish whether Google has discovered and indexed the [homepage](https://ikelaiah.github.io/fieldwork-science/). Then make the catalogue readable in the initial HTML. Individual lessons can get their own search results later, without changing the links teachers already use.

### What the public checks establish

| Check | Finding |
| --- | --- |
| Live homepage | HTTP 200. The response matched the checked-in `index.html` byte for byte at `d0256ec`. It has a title, description and Open Graph URL. There is no `noindex`, `X-Robots-Tag` or canonical link. |
| Discovery | The README links to the site. Repository history starts on 10 December. This gives no date for Google's first visit. The [host robots file](https://ikelaiah.github.io/robots.txt) returned 404, which [Google treats as unrestricted](https://developers.google.com/crawling/docs/robots-txt/robots-txt-spec). The project sitemap also returned 404. |
| Content | The uncompressed HTML is 7,970,826 bytes. The heading and introduction appear early, but the two card containers start empty. [Googlebot reads the first 2 MB](https://developers.google.com/search/docs/crawling-indexing/googlebot). That cut falls inside the embedded WebP data. The lesson catalogue begins around byte 7,204,196, so Googlebot cannot run the script that fills the cards from this response. |
| Lessons | The router uses fragments such as `#moon-phases`. These work as classroom shortcuts. [Google advises against fragments for loading distinct pages](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics). |

The cutoff explains missing lesson content. It does not establish why the homepage is absent from a search. The Google Search Console report is still unknown.

### 1. Check the homepage first

Use the [Search Console](https://search.google.com/search-console/) URL-prefix property `https://ikelaiah.github.io/fieldwork-science/`. If needed, [verify ownership](https://support.google.com/webmasters/answer/9008080?hl=en) with Google's HTML file in the project root. Keep it available across builds. Inspect the exact URL with its trailing slash using [URL Inspection](https://support.google.com/webmasters/answer/9012289?hl=en). Record the indexing reason, last crawl and Google-selected canonical where available. Run **Test live URL** and look for actual lesson questions in the rendered HTML.

| Inspection result | Next action |
| --- | --- |
| Indexed under the intended URL | Confirm that direct links still open the intended labs. |
| Unknown or discovered but waiting for crawl | Check that the live fetch works. Request indexing once if the URL is unknown and eligible. Check for a later crawl before diagnosing a rendering failure. |
| Crawled but excluded | Compare the crawled HTML with the live result. Prioritise the catalogue change below if lesson text is absent. |
| Alternate canonical, blocked or failed fetch | Inspect the selected URL or the reported failure first. Correct conflicting links or access problems and repeat the live test. |

### 2. Make the catalogue readable on first load

Keep the single-file download and existing router for the first release. Generate a visible, compact section for teachers before the large scripts in `src/index.template.html`. Explain the 34 NSW lessons, 66 independent investigations, worked examples and offline use. Include a selection of named activities with their investigation questions from both collections. Link directly to the matching simulations. Keep this section useful with JavaScript enabled and independent of the filterable card lists.

Reuse the source definitions as [the lesson tests](../tests/lesson-review.test.mjs) do. Escape text when generating markup. Set one absolute homepage canonical in the head. Check that the complete section is within the first 1 MB of the generated file, leaving room for future growth. This is a project test budget. Google can read the teaching material even if the interactive script remains truncated.

**Checkpoint** — Rebuild with `node scripts/build.mjs`, then run `node scripts/build.mjs --check` and `node --test`. Inspect the HTML before scripts run. Check the downloaded file offline, both collections, a shared link and a worksheet. After deployment compare the live inspection with the baseline.

### 3. Pilot two searchable lesson guides

If lesson-level discovery is a goal, generate lightweight HTML at `/fieldwork-science/labs/moon-phases/` and `/fieldwork-science/labs/double-slit/`. Each directory should contain its own `index.html` so a fresh visit works on GitHub Pages. Link the guides from the homepage using descriptive HTML anchors. Keep **Open simulation** pointing to the existing homepage fragment. Use absolute public guide links labelled as online resources in the offline file.

Give each guide its own title, heading, description, canonical URL, investigation steps, worked observation and model limitation. Use the [lesson review](lesson-review.md) for the comparison between first quarter and new Moon, and the two-slit wavelength example. Preserve the distinction between NSW lessons and independent STEM activities. Publish further guides in reviewed batches only when they offer similarly distinct material.

Generate [a sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) at `/fieldwork-science/sitemap.xml` from the published page list. Include the homepage and canonical guide URLs only. Exclude fragments, duplicate filenames and download copies. Extend the build check to cover the generated guides and sitemap.

**Checkpoint** — Verify all three URLs return 200 directly, their canonicals match the sitemap and each guide opens the correct lab. Submit the sitemap in Search Console. Check the homepage and one guide after the next crawl, then check for indexing errors. [Crawling can take days to weeks](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl). Repeated submissions do not speed it up and inclusion is never guaranteed.

### Optional follow-up for the full interactive catalogue

If the hosted app also needs to render fully for Googlebot, generate a lighter web build with separate image files and separate vendor and application scripts. Keep each required resource comfortably below the [per-resource limit](https://developers.google.com/search/blog/2026/03/crawler-blog-post). The application code after the image table is about 0.79 MB today. Keep a self-contained download and update `setupSiteControls` in `src/js/app/router.js`, which currently downloads the current page. Verify offline use and update the README and release workflow before switching builds.
