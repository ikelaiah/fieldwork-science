# Workshop and field settings for the remaining 3D labs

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
