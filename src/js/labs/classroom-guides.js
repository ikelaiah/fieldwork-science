// Guided A/B investigations for catalogue entries whose simulations have separate setup functions.
const classroomGuides = {
  'seedling-light-trial': [
    "On growing day 8 compare the test plant at full light with the reference. Capture A.",
    "Keep day 8 and give the test plant 25% light. Capture B and subtract its leaf area from the reference area in cm².",
    "Which growing conditions would you need to match in a real trial?"
  ],
  'water-phase-window': [
    "Set energy to 10 kJ and capture the temperature and liquid mass during melting.",
    "Increase to 25 kJ and capture again. How much more water has melted while the thermometer stayed at 0 °C?",
    "Locate the end of the plateau. What changes after the last ice melts?"
  ],
  'seed-flight': [
    "Choose a seed and finish its drop from 2 m in a 1.5 m/s wind. Record its time aloft and distance.",
    "Repeat with another shape at the same height and wind. Which seed travels farther?",
    "Use time aloft to explain the difference. How might a gust change the outcome?"
  ],
  'dissolving-bench': [
    "Put 25 g of salt in 50 mL of water. Record the dissolved mass and the residue.",
    "Keep the water volume fixed and increase the salt to 40 g. Account for every gram in each trial.",
    "Which reading shows the solution has reached its model capacity?"
  ],
  'material-circuit-tester': [
    "Close the switch and test a metal. Compare its lamp with the result for an insulating sample.",
    "Restore the metal but open the switch. Record the lamp state again.",
    "What extra check distinguishes a break in the circuit from an insulating test sample?"
  ],
  'pulse-recovery': [
    "Choose jogging for 3 min. Record pulse and breathing at time zero and then at the end of exercise.",
    "Keep the activity fixed. Inspect both curves two minutes into recovery and compare each with its own resting reading.",
    "Describe recovery in beats/min and breaths/min. How might two people doing the same exercise differ?"
  ],
  'moon-phases': [
    "Move the Moon to first quarter. Capture the view from Earth and record the lit fraction.",
    "Repeat at last quarter. Sketch where the bright half appears in each view.",
    "Why can the same illuminated fraction correspond to two phases?"
  ],
  'forces-and-motion': [
    "Start at rest with 6 N right, 2 N left and a 2 kg trolley. Run the two-second trial and capture A.",
    "Repeat with 4 kg. Capture B at the same time. Compare both acceleration and rightward displacement.",
    "What force would you expect to affect a real trolley that the ideal track omits?"
  ],
  'virtual-microscope': [
    "Hide labels, focus the plant specimen and sketch a cell boundary. Reveal the labels to check your sketch.",
    "Inspect cheek cells at the same zoom. Compare their boundaries and identify a second visible feature that supports your identification.",
    "What detail limits identification at this magnification?"
  ],
  'separate-a-mixture': [
    "Predict where the 8 g of sand and 4 g of salt will be after filtration. Filter the supplied mixture of sand and salt water.",
    "Capture the residue and filtrate. Evaporate the water and capture again. Account for the mass of each solid.",
    "Which solid travelled through the paper? Where could material be lost in a real separation?"
  ],
  'pendulum-data-lab': [
    "At 0.50 m, time five swings at least three times. Capture the mean and range of the period.",
    "Repeat at 1.00 m with the same timing procedure. Compare the change in mean period with the spread of repeated trials.",
    "Which variation comes from timing and which comes from changing the length?"
  ],
  'breathing-and-blood-flow': [
    "At rest, step through the lungs-to-heart pathway and record where oxygen enters the blood. In the airway view, use Inspect air sac to see the exchange surface.",
    "Follow the blood to the tissues. Trace carbon dioxide back towards the air sac and capture that exchange.",
    "Use the different gas concentrations to explain the direction of each transfer."
  ],
  'first-18-elements': [
    "Select carbon-12 and record its proton and neutron counts. Choose carbon-13 and capture the same readings.",
    "Move to the next element and compare the proton count and symbol.",
    "Which count defines an element? Which sum gives its isotope mass number?"
  ],
  'rock-cycle': [
    "Start from sedimentary rock and use heat and pressure. Record the resulting material and your path.",
    "Reset and reach metamorphic rock through an igneous intermediate. Record the processes in order.",
    "Which state or process would a single rock-to-rock arrow leave out?"
  ],
  'circuits-lab': [
    "At 5 V, close the switch with the lamps in series. Measure across lamp A and capture the supply current and lamp voltage.",
    "Change only the wiring to parallel. Measure across lamp A again and capture B.",
    "Use both readings to explain the change in power for one equal-resistance lamp.",
    "For a school lighting decision, calculate the energy the two lamps use in one hour in each arrangement. What evidence about adequate light, cost and environmental impact would you need before recommending one?"
  ],
  'circuit-builder': [
    "Load two parallel branches. Identify the battery and trace each closed path.",
    "Read both branch currents, add them and compare with the battery current. Record the units and allow for rounding.",
    "Inspect the 12 Ω branch resistor and use Remove part to open that branch. Which branch still carries current? Use Undo to restore the resistor."
  ],
  'immune-memory': [
    "Select first exposure and record the antibody level at one day on the rising portion of its curve.",
    "Switch to repeat exposure at the same day. Compare the two relative levels and the timing of each rise.",
    "How does this model represent immune memory? What can a relative reading tell you?"
  ],
  'materials-test-bench': [
    "Predict how copper, plastic and table salt will respond to a conductivity test. Record the dry results.",
    "Keep the same samples and apply a second available test. Record two observations for one sample.",
    "Which pair of properties supports your classification? Could one test alone distinguish every sample?"
  ],
  'greenhouse-effect': [
    "Set infrared absorption to 0%. Record surface temperature and the energy leaving for space.",
    "Increase absorption to 77% with incoming sunlight fixed. Compare temperature and the final incoming and outgoing energy.",
    "How can the surface be warmer while the planet is still in energy balance?"
  ],
  'rainfall-evidence': [
    "Capture the trend over the full selected year range. Switch the vertical scale and read the trend again.",
    "Keep that scale and shorten the year range. Capture the new trend with its units.",
    "Which choice changes the calculated trend and which changes the visual impression?"
  ],
  'reaction-rates': [
    "At 20 °C predict whether crushing changes the early rate, eventual gas volume or both. Run a whole tablet to 60 s and capture A.",
    "Keep 20 °C, run the crushed tablet to 60 s and capture B. Compare the early slopes and the 60.4 and 64.8 mL readings.",
    "Both curves approach 65 mL. Explain why a measurement at 60 s and eventual yield answer different questions."
  ],
  'ripple-tank': [
    "Choose the overhead measuring view at 2.4 cm/s and 1 Hz. Measure crest spacing and capture A.",
    "Keep speed fixed and repeat at 2 Hz. Compare each measurement with wave speed divided by frequency.",
    "What uncertainty does choosing the centre of a crest introduce?"
  ],
  'natural-selection': [
    "Use pale bark and record the starting proportions of pale and dark moths. Advance several generations and capture the proportions.",
    "Restart from the same population on dark bark and advance the same number of generations. Compare the changes.",
    "Explain the trend in terms of survival and reproduction across generations."
  ],
  'osmosis': [
    "Start with equal internal and external concentrations. Predict net water flow, apply the solution and record cell volume.",
    "Reset, increase outside concentration and repeat. Compare the direction of net water movement with the change in volume.",
    "Why can individual water molecules still move when net flow is zero?"
  ],
  'trolley-collisions': [
    "Record the starting masses and velocities. Run an elastic collision and capture total momentum and kinetic energy.",
    "Keep those initial conditions, make the carts stick and capture the final totals.",
    "Which quantity is conserved in both trials? Where does kinetic energy go in the sticking collision?"
  ],
  'limiting-reagent': [
    "Use 40 mL calcium solution and 60 mL carbonate solution. Each is 0.10 mol/L. Predict the limiting ion in mmol.",
    "Mix and record the solid yield. Repeat with 80 mL carbonate and the same calcium volume.",
    "Explain why supplying more of the excess ion does or does not change the yield."
  ],
  'seismic-waves': [
    "Choose a station with a direct arrival. Record P and S arrivals separately.",
    "Move the station into a shadow region. Compare which signals still arrive.",
    "Use the model layers and the paths of both wave types to explain a missing arrival."
  ],
  'cooling-models': [
    "Inspect the two models fitted to the first five readings. Choose a later time and write down both predictions before revealing its measurement.",
    "Reveal the withheld reading and calculate each absolute error in °C.",
    "Would the smaller error at one time establish which model works at all later times?"
  ],
  'pea-inheritance': [
    "Cross Rr with Rr and predict the fraction of round offspring. Draw a sample of 20 seeds and capture the observed fraction.",
    "Repeat with 100 seeds and the same cross. Compare each result with the expected fraction.",
    "Repeat once more. Why can even a larger sample miss the expected ratio?"
  ],
  'ac-generator': [
    "At 2 rotations per second, compare flux and emf at 0° and 90°. Record which quantity peaks at each angle.",
    "Keep turns and field fixed. Double the rotation rate and compare frequency and peak emf.",
    "Explain the emf peak in terms of how quickly the flux is changing."
  ],
  'acid-base-titration': [
    "Keep the initial acid concentration fixed. Predict the equivalence volume and note the starting burette reading.",
    "Add base, then use small increments near the colour change. Capture the lower-meniscus reading at the first persistent endpoint.",
    "Subtract the predicted equivalence volume from your delivered volume. How does the dispensing increment affect your result?"
  ],
  'tsunami-shoaling': [
    "Choose one offshore depth and record wave speed, wavelength and period.",
    "Move into shallower water with the same period. Capture B and compare speed and wavelength separately.",
    "Divide wavelength in kilometres by speed in km/h, then multiply by 60. Does this recover the period in minutes at both depths?"
  ],
  'fair-trial': [
    "Use zero treatment effect, random allocation and blinding. Record the apparent difference between groups.",
    "Keep the same participants and change only allocation. Then restore allocation and change only blinding.",
    "Which design choice could explain each apparent difference without a treatment effect?"
  ],
  'confidence-intervals': [
    "Hold confidence at 95% and run a batch with samples of 5. Record interval width and the fraction covering the population mean.",
    "Repeat at sample size 40. Compare the widths and observed coverage separately.",
    "Run another batch. Why is the observed fraction different from a guarantee for one interval?"
  ],
  'fraction-bench': [
    "Set strip A to 1 shaded part out of 2 and strip B to 2 out of 4. Capture the strips and compare the endpoints.",
    "Keep the same whole and make half again using 6 parts. How many must you shade? Capture your result.",
    "Would counting shaded pieces alone tell you which fraction was larger?"
  ],
  'depot-exchange': [
    "Start with 302 items and an order for 47. Record the hundreds, tens and ones.",
    "Unpack one hundred and then one ten. Show that the new bundles still total 302 before dispatching.",
    "Dispatch the order and check the remaining stock by adding 47 back."
  ],
  'range-planner': [
    "Choose the Coast route with 18 L and consumption of 8 L/100 km. Calculate litres used from the route distance.",
    "Keep the starting fuel and consumption and repeat on the Ridge route. Compare the remaining fuel.",
    "Which real driving conditions could change the consumption rate along a route?"
  ],
  'projection-workshop': [
    "Build a short stack and capture its front, top and side views. Note the block count.",
    "Add a block directly behind an occupied front column without raising its silhouette. Capture B.",
    "Which second projection shows the hidden change? Can a front view alone determine the block count?"
  ],
  'expression-press': [
    "Set 3 groups with 2 extra units each. Choose a proposed expression that matches at x = 0.",
    "Keep both expressions and try x = 2. If the values now differ, adjust the coefficient and test again.",
    "Expand 3(x + 2). Which two coefficients must match for agreement at every input?"
  ],
  'portion-counter': [
    "Set four pieces per whole and start with 11 pieces. Record the whole trays and remaining pieces.",
    "Keep the tray size fixed and add one piece. Compare the new quotient and remainder.",
    "Explain why the remainder returns to zero as the number of whole trays increases."
  ],
  'dotplot-bench': [
    "Identify the largest observation. Record the median, range and interquartile range.",
    "Move only that extreme value farther from the centre, keeping it the largest. Capture the new summaries.",
    "Which measures changed? Use the ordered positions to explain why the middle can stay fixed."
  ],
  'spinner-trials': [
    "Choose 3 gold sectors out of 8. Predict success on one wheel and spin a batch of 100.",
    "Keep the sectors fixed and switch to both wheels landing on gold. Predict the new probability and run another batch.",
    "Compare theoretical probabilities with observed fractions across repeats. Why do the fractions vary?"
  ],
  'factor-frame': [
    "Select the challenge x² + 5x + 6 and choose two extensions whose product is 6.",
    "Record their sum and expand the two factors. Check the middle coefficient separately from the constant.",
    "Try another pair with the same product. Why does the product alone fail to identify the factors?"
  ],
  'gradient-survey': [
    "Place A at (0,0) and B at (4,4). Record rise, run and gradient.",
    "Move B to (1,4) and then (0,4), keeping its height fixed. Compare the two gradients.",
    "Why does zero horizontal run prevent a numerical gradient?"
  ],
  'square-surfaces': [
    "Set the legs to 3 and 4. Record the hypotenuse length and the area of its square.",
    "Double both legs to 6 and 8 and capture the new length and area.",
    "Compare the two scale factors and explain the difference using the dimensions of a square."
  ],
  'scale-print': [
    "Use a scale factor of +1.5 and record where a chosen vertex lands relative to the centre.",
    "Keep the centre fixed and use −1.5. Compare that vertex and the image area.",
    "Which part of the scale factor controls area, and which part reverses the direction from the centre?"
  ],
  'parabola-bench': [
    "Use a = 1, b = 0 and c = 2. Record the vertical intercept and the vertex.",
    "Change only b to 4. Capture the new graph and compare the same two points.",
    "Substitute x = 0 to explain which point is fixed."
  ],
  'function-translator': [
    "Choose the absolute-value graph with both multipliers at 1. Move the horizontal shift by one unit and follow the corner.",
    "Keep the shift fixed and double the vertical multiplier. Track the corner and a second point on the right branch.",
    "Which observation distinguishes a translation from a stretch?"
  ],
  'ellipse-string': [
    "Keep the major radius and axis ratio fixed. Record the two pin-to-pencil distances at 0° and 90°.",
    "Add each pair of distances and compare the sums. Now change the minor-to-major ratio while keeping the major radius fixed.",
    "How does pin separation change the shape you can draw with the same string length?"
  ],
  'sampling-transect': [
    "Hide the census. Draw three samples of size 15 from the same population and record their means.",
    "Reveal the census mean. Calculate the absolute error for each sample. Repeat with a larger sample.",
    "Does increasing sample size guarantee that every individual estimate gets closer?"
  ],
  'unit-crossing': [
    "Choose speed and convert 36 km/h forward. Write the factors for metres per kilometre and seconds per hour.",
    "Use 10 as the starting value in the reverse direction. Capture the recovered speed with units.",
    "Explain which units cancel in each direction."
  ],
  'pond-watch': [
    "Keep nutrient load and temperature fixed. Log dissolved oxygen at 4 h and capture the sample time and mg/L.",
    "Repeat at 14 h. Compare the readings and use the oxygen curve to find the daily low.",
    "Why could two samples from the same pond support different conclusions if their times were missing?"
  ],
  'shadow-alignment': [
    "Choose a solar eclipse and centre both offsets. Set the relative Moon size below 1 and capture the observer view.",
    "Keep alignment centred and increase Moon size above 1. Compare coverage and the visible solar rim.",
    "Which view would an observer call annular, and why does centring alone not decide it?"
  ],
  'reserve-network': [
    "Leave restoration off. Advance five seasons without relocation and record vegetation and grazer populations.",
    "Reset, change only grazer relocation and advance the same five seasons, recording changes one season at a time.",
    "Use two named seasons to explain whether a change in one population preceded a change in another."
  ],
  'orbit-release': [
    "Choose Earth, note its circular speed and set a lower launch speed. Capture the path.",
    "Set the nearest circular-speed value, then increase speed while staying below escape speed. Compare the three trajectories.",
    "What does the model assume about air resistance at its fixed release altitude?"
  ],
  'quake-headstart': [
    "Set town distance to 100 km and processing delay to 3 s. Put the detector 20 km away and record warning time.",
    "Keep the town and delay fixed and move the detector to 60 km. Compare alert arrival with shaking arrival.",
    "Account separately for wave travel to the detector and the time spent processing the alert."
  ],
  'padding-drop': [
    "Set 4 kg, 3 m/s and 15 mm compression. Record stopping distance and average force.",
    "Change only compression to 30 mm and capture the new average force. Compare the ratio with the distance ratio.",
    "Why does an average force leave the peak force during the stop uncertain?"
  ],
  'habitat-gases': [
    "Keep plant units, animal units and light fixed. Advance hour by hour through daylight and note one change in oxygen.",
    "Repeat for an hour at night. Then advance through a complete day and compare the ending oxygen with the starting value.",
    "Use units to distinguish an hourly rate from the accumulated daily change."
  ],
  'stellar-fingerprint': [
    "Select hydrogen and set radial velocity to zero. Record one line wavelength and the continuum peak.",
    "Change temperature. Then restore temperature and change receding velocity. Record the effect of each on the spectrum.",
    "Which observation supports an inference about motion, and which supports an inference about temperature?"
  ],
  'seedling-window': [
    "Choose one parent cross, grow a tray for a week and record expected colour proportions and plant height.",
    "Keep the cross and growing day fixed and change the light index. Compare expected colour proportions and height.",
    "Which result reflects inheritance and which also depends on the environment?"
  ],
  'parent-detective': [
    "For one unknown parent, grow five offspring. Record your inference and the evidence so far.",
    "Keep the same parent and grow three more batches of five. Record whether your inference changes.",
    "What would one recessive offspring establish? Why do all dominant offspring leave more uncertainty?"
  ],
  'coastal-carbon': [
    "Set alkalinity to 2.3 mmol eq/L and atmospheric CO₂ to 420 ppm. Record carbonate concentration and saturation.",
    "Keep alkalinity fixed and double CO₂ to 840 ppm. Capture both readings again.",
    "Which reading is a concentration and which is a ratio? Use both in your explanation."
  ],
  'circuit-service': [
    "Use a 6 V supply, loads of 6 Ω and 12 Ω, and a 1 A fuse. Predict the series current, close the switch and record the result.",
    "Open the switch, change to parallel and close it again. Measure voltage across the fuse and record its state.",
    "If the current is zero, which observation distinguishes an open switch from a blown fuse?"
  ],
  'trait-plots': [
    "Choose insect resistance and record both plots at zero insect pressure.",
    "Keep other field settings fixed and raise insect pressure. Compare the paired yield difference with the first trial.",
    "Under what field conditions does the difference appear? What else would need controlling in real plots?"
  ],
  'prism-table': [
    "Select the single 550 nm wavelength. Keep prism angle and glass index fixed while changing incidence.",
    "Record the second-face result and look for an emerging ray at two incidence angles. In the optical bench view, also move the screen without changing the prism.",
    "How do you distinguish a transmitted ray that misses the screen from total internal reflection?"
  ]
};
