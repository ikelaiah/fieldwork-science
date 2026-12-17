// Guided A/B investigations for catalogue entries whose simulations have separate setup functions.
const classroomGuides = {
  'seedling-light-trial': [
    "What could you ask about light and leaf growth? Set Growing day to 0. Check that both plants start with the same leaf area.",
    "Choose Full light and move to day 10. Capture A. Predict which plant will have more leaf area if the test plant gets less light.",
    "Keep day 10 and choose 25% light. Capture B. Which plant grew more? What did you keep the same to make this fair?"
  ],
  'water-phase-window': [
    "Set Energy added to 10 kJ. Read the temperature and how many grams of liquid water there are. Capture A.",
    "Predict what will happen to the thermometer as more ice melts. Move to 25 kJ and capture B. Which reading changed? Which stayed the same?",
    "Move from 0 to 40 kJ and back. Describe how the tiny particles in ice and liquid water are arranged."
  ],
  'seed-flight': [
    "Set the height to 2 m and wind speed to 1.5 m/s. Predict which of the three seeds will stay in the air longest.",
    "Choose Winged seed. Move Drop progress to 100%. Write down the time in air and distance downwind.",
    "Repeat for Tufted seed and Compact seed. Finish each drop without changing the height or wind. Which seed stayed up longest? How might its shape help it spread?",
    "If you were planting native seeds to restore a bare patch, what else would you need to know?"
  ],
  'dissolving-bench': [
    "Pose a question about water volume and dissolving. Name what you will change, measure and keep the same.",
    "Choose Table salt. Add 25 g to 50 mL of water. Capture A. Predict how much salt will stay on the bottom if you double the water.",
    "Keep the salt at 25 g. Set Water volume to 100 mL and capture B. Use both readings to explain what changed. How could you fairly compare salt and sand?"
  ],
  'material-circuit-tester': [
    "Ask a question about which materials let electricity flow. Predict which will light the lamp.",
    "Keep the switch closed. Try each of the four materials and record whether the lamp lights. Which materials let electricity flow?",
    "Put the copper strip back. Open the switch and then close it. Why might the lamp stay off even with a metal strip? How would you check?"
  ],
  'pulse-recovery': [
    "Choose Jogging and set Time exercising to 3 min. Move Time since starting to 0 min. Record both resting rates.",
    "Move to 3 min and capture A. Then move to 5 min, two minutes after exercise ends, and capture B.",
    "Did both rates return to their resting values straight away? Use your three sets of readings in beats/min and breaths/min. How might real people differ?"
  ],
  'moon-phases': [
    "Use Jump to a phase to choose First quarter. Capture A. Record the lit percentage and which side looks bright from Earth.",
    "Predict what Last quarter will look like. Select it and capture B. Sketch or describe one similarity and one difference.",
    "Use the positions of the Sun, Earth and Moon to explain why the same illuminated fraction can correspond to two phases."
  ],
  'forces-and-motion': [
    "Start a 2 kg trolley from rest with 6 N in each direction. Sketch the two force arrows, predict the motion and run for two seconds. Capture A.",
    "Keep the same trolley and starting speed. Reduce the left push to 2 N. Sketch the new arrows and predict the direction of motion before running again. Capture B.",
    "Which forces balance? Explain how the arrows support your prediction. What force might also act on a real trolley?",
    "Extension for Stage 5. Keep the unequal pushes, double the mass and use F = ma to predict the new acceleration."
  ],
  'virtual-microscope': [
    "Choose Plant cells and hide the structure labels. Adjust Fine focus until the photo is sharp. Sketch a cell edge and any small structures you can see inside.",
    "Repeat for Animal cells. Use the structure key to check your observations. Which features support your identification?",
    "Why is the same digital zoom on these two photographs insufficient to compare actual cell sizes?"
  ],
  'separate-a-mixture': [
    "Predict where the 8 g of sand and 4 g of salt will be after filtration. Filter the supplied mixture of sand and salt water.",
    "Capture A after filtering. Which solid stayed on the paper? Which passed through dissolved in the liquid? Evaporate the water and capture B. Account for both solids.",
    "Reset and evaporate before filtering. Which solids remain together? Use solubility and boiling point to explain why the order matters."
  ],
  'pendulum-data-lab': [
    "A period is the time for one complete swing. Set 0.50 m and use Time 5 swings three times. Capture A and record the mean period and range.",
    "Use the curve to predict the period when the length doubles. Set 1.00 m, repeat the three trials and capture B.",
    "Did doubling the length double the mean period? Compare the change in the means with the spread at each length."
  ],
  'breathing-and-blood-flow': [
    "Select At rest. Record breathing rate and heart rate with their units. Capture A.",
    "Use Next step to follow blood from the lungs to a muscle and back. Where does oxygen enter the blood? Where does carbon dioxide leave it?",
    "Select During exercise and capture B. Which rates changed? Explain how the two systems work together to supply oxygen to muscles."
  ],
  'first-18-elements': [
    "Choose neon (Ne). Record its proton count and the electrons in each shell. Predict where one more electron would go.",
    "Choose sodium (Na). Compare the two arrangements. Which shell changed? How does the light given off by neon make it useful in signs?",
    "Extension. Compare carbon-12 and carbon-13. Which count changes and which keeps both atoms carbon?"
  ],
  'rock-cycle': [
    "Start with Sedimentary rock. Apply Heat and pressure. Record the material that forms.",
    "Choose Reset path and start with the same rock. Select Melting. What forms now? Cool the melt and record the new rock type.",
    "How can you turn this rock into the first product without melting it? List the two paths and explain where they differ."
  ],
  'circuits-lab': [
    "Set 5 V and Series. Make sure Close the switch is ticked. Choose Across lamp A and capture A. Record the supply current and lamp voltage.",
    "Change only the wiring to parallel. Measure across lamp A again and capture B.",
    "Compare the voltages across lamp A. How does the change affect power for this fixed resistance?",
    "Extension. Multiply power per lamp by two and by one hour to find energy in Wh. What evidence about light output, cost and environmental impact would you need for a school lighting decision?"
  ],
  'circuit-builder': [
    "Choose Two parallel branches and select Load board. Trace the paths through the lamp and the resistor.",
    "With Inspect, select the lamp between A4 and B4, then the resistor between A5 and B5. Record each Selected branch current. Does their sum match Battery current within rounding?",
    "With the resistor selected, choose Remove part. Record the battery current and check the lamp. Predict what will happen when you add the branch back.",
    "Choose Undo last edit. Compare battery currents with one and two branches. When might switching off an unused branch save energy?"
  ],
  'immune-memory': [
    "Select First exposure. Set Days after exposure to 7 and capture A. Predict the level on the same day after a repeat exposure.",
    "Select Repeat exposure with memory. Capture B at day 7. Use Compare both curves to check which response began to rise earlier.",
    "How might a vaccine prepare the immune system for later exposure? What other evidence would you need to judge how well it prevents disease?"
  ],
  'materials-test-bench': [
    "Predict how copper, plastic and table salt will respond to a conductivity test. Record the dry results.",
    "For each material choose Mix with clean water, then Test the liquid. Which material changes its electrical behaviour when dissolved?",
    "Which properties support your classification? Use the evidence to recommend materials for the core and covering of a wire."
  ],
  'greenhouse-effect': [
    "Set infrared absorption to 0%. Record surface temperature and the energy leaving for space.",
    "Increase absorption to 77% with incoming sunlight fixed. Compare temperature and the final incoming and outgoing energy.",
    "Explain how the surface can warm while the energy budget balances. How could human emissions affect infrared absorption? What real measurements would you need to test that explanation?"
  ],
  'rainfall-evidence': [
    "Set the first year to 1995 and the last to 2025. Capture A. Switch the vertical scale. Did the fitted trend or only its appearance change?",
    "Keep the scale and the first year (1995) fixed. Change only Last year to 2010. Capture B. Compare the two fitted trends in mm per decade.",
    "Assess the claim that rainfall here has increased. Cite both trends, explain the effect of the graph scale and say why one grid cell cannot establish a statewide trend."
  ],
  'reaction-rates': [
    "At 20 °C predict whether crushing changes the early rate, eventual gas volume or both. Run a whole tablet to 60 s and capture A.",
    "Keep 20 °C, run the crushed tablet to 60 s and capture B. Compare the initial rates in mL/s and the amounts of gas in mL.",
    "Compare both 60 s readings with the eventual gas volume. Does the faster reaction necessarily give more gas in the end?",
    "Repeat with a whole tablet at 30 °C. Compare its early slope with the whole tablet at 20 °C. Which factor changed in each comparison?"
  ],
  'ripple-tank': [
    "Use the overhead view. Set 2.4 cm/s and 1 Hz. Tick Measure crests myself. Place markers A and B on neighbouring crest centres. Record their separation.",
    "Predict the spacing at 2 Hz. Keep speed fixed, change frequency and reposition the markers. Compare both spacings with wave speed divided by frequency.",
    "What uncertainty does choosing the centre of a crest introduce?"
  ],
  'natural-selection': [
    "Choose Pale bark at generation 0. Record both moth percentages. Advance five generations and capture A.",
    "Reset, choose Dark bark and check the starting percentages match the first run. Advance five generations and capture B. Which moths increased in each habitat?",
    "Explain the trend in terms of survival and reproduction across generations."
  ],
  'osmosis': [
    "Set the outside solution to 300 mOsm/L, the same as the cell. Predict the net movement of water. Apply the solution and record the final volume as a percentage of the start.",
    "Reset and change only the outside solution to 400 mOsm/L. Predict the direction of flow, apply the solution and compare the final volume with your prediction.",
    "Why can individual water molecules still move when net flow is zero?"
  ],
  'trolley-collisions': [
    "Record the starting masses and velocities. Run an elastic collision and capture total momentum and kinetic energy.",
    "Change only Collision type to Stick together. Run the second collision. Record the totals before and after, including the units.",
    "Which quantity is conserved in both trials? Where does kinetic energy go in the sticking collision?"
  ],
  'limiting-reagent': [
    "Use 40 mL calcium chloride and 20 mL sodium carbonate, each at 0.10 mol/L. Calculate the amount of each reacting ion in mmol and predict which will run out first.",
    "Mix and record the solid yield. Repeat with 40 mL and then 60 mL of carbonate solution. Keep the calcium solution at 40 mL.",
    "At what volume does adding more carbonate stop increasing the yield? Explain using the ion ratio."
  ],
  'seismic-waves': [
    "Set the station angle to 60°. Record P and S arrivals separately.",
    "Move the station to 120°. Record any missing direct signals. Try 155° to check whether a P wave can arrive by another path.",
    "Use the model layers and the paths of both wave types to explain a missing arrival."
  ],
  'cooling-models': [
    "Inspect the two models fitted to the first five readings. Choose a later time and write down both predictions before revealing its measurement.",
    "Reveal the later readings. At your chosen time, find the absolute error for each model by subtracting the measured temperature from the prediction and ignoring the sign.",
    "Repeat at another forecast time. Does the better prediction at one time establish which model works at all later times?"
  ],
  'pea-inheritance': [
    "Set both parents to Rr (one capital) and predict the fraction of round offspring. Draw a sample of 20 seeds and capture the observed fraction.",
    "Repeat with 100 seeds and the same cross. Compare each result with the expected fraction.",
    "Repeat once more. Why can even a larger sample miss the expected ratio?"
  ],
  'ac-generator': [
    "At 2 rotations per second, compare flux and emf at 0° and 90°. Record which quantity peaks at each angle.",
    "Keep turns and field fixed. Double the rotation rate. Compare emf at the same two angles, then compare frequency and peak emf.",
    "Explain the emf peak in terms of how quickly the flux is changing."
  ],
  'acid-base-titration': [
    "Use 25.00 mL of 0.10 mol/L acid and 0.100 mol/L base. Predict the equivalence volume from the mole ratio. Note the starting burette reading.",
    "With the indicator on, move the base slider to 24.90 mL. Add one 0.05 mL drop at a time. Record pH and read the bottom of the meniscus at the last colourless and first pink readings.",
    "Calculate the pH change. Compare the first pink volume with equivalence. Return to 24.90 mL and repeat using 0.10 mL steps. How does step size affect the endpoint you observe?"
  ],
  'tsunami-shoaling': [
    "At the offshore station, capture wave height, speed, wavelength and period.",
    "Move into shallower water with the same period. Capture B and compare height, speed and wavelength separately.",
    "Divide wavelength in kilometres by speed in km/h, then multiply by 60. How close is this to the period in minutes at both depths? Allow for rounded readings.",
    "How could a sudden movement of the seabed during an earthquake start this wave? What other evidence would you need to assess risk at a particular beach?"
  ],
  'fair-trial': [
    "Use zero treatment effect, random allocation and blinding. Record the apparent difference between groups.",
    "Keep the same sample. Choose Higher scorers opt in to put the higher scorers in the treatment group. Record the difference. Restore Random allocation, then choose Drink identity known. What changes?",
    "Does the difference support a claim that the treatment works? Use your comparisons to explain how allocation or blinding could affect the evidence."
  ],
  'confidence-intervals': [
    "Use 95% confidence and sample size 5. Choose Draw 20. Record observed coverage. Find the width of the latest interval by subtracting its lower endpoint from its upper endpoint.",
    "Change sample size to 40, keeping 95% confidence. Start with no samples and draw 20 again. Compare interval widths separately from coverage.",
    "Draw another 20. Why can observed coverage vary? Explain what 95% means over many repetitions and why it cannot guarantee that any one interval contains the mean."
  ],
  'fraction-bench': [
    "Make strip A show 1 of 2 equal parts and strip B show 2 of 4. Capture A. Do the shaded lengths end at the same point?",
    "Keep the wholes the same length. Set Total parts A to 6 and Total parts B to 8. Predict where the shading will end if you shade 3 parts of A and 4 of B. Try it and capture B.",
    "How can different numbers of shaded pieces show the same amount? Use the size of the pieces in your explanation."
  ],
  'depot-exchange': [
    "Start with 302 items and an order for 47. Count the hundreds, tens and ones. Try Unpack 10 first. Why can you not do that yet?",
    "Choose Unpack 100 and then Unpack 10. Count the new bundles. How do you know you still have 302 items?",
    "Choose Dispatch to send 47 items. Add 47 to the stock left. Does this give the number you started with?"
  ],
  'range-planner': [
    "Set fuel at departure to 18 L and consumption to 8 L per 100 km. Check Coast, Valley and Ridge. Which has the shortest distance?",
    "For the shortest route multiply the distance in km by 8 and divide by 100. Compare the fuel needed with 18 L and capture A.",
    "Keep the same route and consumption. Reduce the fuel to 15 L and capture B. What does a negative fuel balance mean for this trip?"
  ],
  'projection-workshop': [
    "Choose Reset. Count the blocks and sketch the three views labelled Top, Front and Side. Capture A.",
    "Set Column to 0 and Row to 0. Predict which views will change when you add one block. Choose Add block once and capture B.",
    "Compare the two block counts. Which view shows the extra block? Explain how two structures can look the same from the front and the side."
  ],
  'expression-press': [
    "Set 3 groups with 2 extra units each. Set the proposed coefficient to 2 and the proposed constant to 6. Compare 3(x + 2) with 2x + 6 at x = 0.",
    "Keep both expressions and change x to 2. What does this tell you about checking just one input?",
    "Expand 3(x + 2). Change the proposed coefficient so the expressions agree for every x. Explain why both the coefficient and constant must match."
  ],
  'portion-counter': [
    "Set four pieces per whole and start with 11 pieces. Record the whole trays and remaining pieces.",
    "Keep four pieces per whole and add one piece. How many full trays do you have now? How many loose pieces are left?",
    "Add one more piece. What has to happen before the number of whole trays increases again?"
  ],
  'dotplot-bench': [
    "Record the median, range and both quartiles. Subtract the lower quartile from the upper to find the interquartile range.",
    "Select observation 9, the largest value. Move it from 18 to 20. Capture the new summaries and calculate the interquartile range again.",
    "Which measures changed? Use the ordered positions to explain why the middle can stay fixed."
  ],
  'spinner-trials': [
    "Choose One wheel lands on gold with 3 gold sectors out of 8. Predict the percentage of gold results. Choose Spin once ten times. Record the observed percentage.",
    "Keep the settings fixed. Choose Spin 100 times twice, recording the total spins and observed percentage after each batch.",
    "Compare the gap from the expected percentage at each total. Did the gap always shrink in your run? Repeat from Reset. Can a single run prove it must always shrink?"
  ],
  'factor-frame': [
    "Choose Free exploration. Use p = 2 and q = 3. Expand (x + 2)(x + 3) and record the coefficient of x and the constant.",
    "Keep the sum of p and q the same but change to p = 1 and q = 4. Predict and check which coefficient changes.",
    "Select the challenge x² + 5x + 6. Which pair solves it? Explain why you need to check both the sum and the product."
  ],
  'gradient-survey': [
    "Place A at (0,0) and B at (4,4). Record rise, run and gradient.",
    "Move B to (1,4) and then (0,4), keeping its height fixed. Compare the two gradients.",
    "Why does zero horizontal run prevent a numerical gradient?"
  ],
  'square-surfaces': [
    "Set the legs to 3 and 4. Record the hypotenuse length and the areas of all three squares.",
    "Double the legs to 6 and 8. Record the new length and all three areas. Divide each new area by its original area.",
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
    "Choose Absolute value. Set both multipliers to 1 and both shifts to 0. Note the corner and the point one unit to its right.",
    "Set horizontal shift h to 1. How did both points move? Restore h to 0 and try vertical shift k = 1. Compare the two moves.",
    "Return both shifts to 0 and double only the vertical multiplier. How does the distance above the corner change one unit to its right? Which controls move the graph without changing its shape?"
  ],
  'ellipse-string': [
    "Keep the major radius and axis ratio fixed. Record the two pin-to-pencil distances at 0° and 90°.",
    "Add each pair of distances and compare the sums. Now change the minor-to-major ratio while keeping the major radius fixed.",
    "How does pin separation change the shape you can draw with the same string length?"
  ],
  'sampling-transect': [
    "Hide the census. Draw three samples of size 15 from the same population and record their means.",
    "Reveal the population mean. Subtract it from each sample mean and ignore the sign to find the error. Draw three samples of size 60 from the same population and calculate their errors.",
    "Does increasing sample size guarantee that every individual estimate gets closer?"
  ],
  'unit-crossing': [
    "Choose Speed and enter 36 km/h in the forward direction. Use 1 km = 1000 m and 1 h = 3600 s to predict the result in m/s.",
    "Choose Reverse and enter your result in m/s. Check the speed you recover in km/h.",
    "Explain why multiplying by 1000 and dividing by 3600 makes the number smaller even though the speed stays the same."
  ],
  'pond-watch': [
    "Keep mean temperature at 20 °C and nutrient load at 3. Use Log water sample at 4 h and 14 h. Record the time and dissolved oxygen in mg/L each time.",
    "Find the lowest part of the oxygen curve. Check the readings for nearby whole hours. Report a time range if rounded readings tie.",
    "Why might samples taken at different times lead to different conclusions about the same pond?"
  ],
  'shadow-alignment': [
    "Choose Solar eclipse. Set Horizontal passage and Vertical miss to zero. Set Relative Moon size to 0.90. Capture A.",
    "Keep both offsets at zero. Increase Relative Moon size to 1.05. Capture B. Compare the percentage covered and look for a bright ring.",
    "A ring-shaped eclipse is called annular. Which trial produced it? Why is centring alone insufficient to decide the eclipse type?"
  ],
  'reserve-network': [
    "Leave restoration off and relocation at 0. Use Advance one season five times. Write down the grazer and predator numbers after each season.",
    "Reset. Keep restoration off, set relocation to 4 and repeat. Match each season to the same season in the first run.",
    "In which season do grazer numbers first differ between runs? When do predator numbers first differ? Explain the delay using the food web."
  ],
  'orbit-release': [
    "Choose Earth. Record the circular speed and set Horizontal speed to the closest slider value. Capture the path. Compare it with paths at 7 and 9 km/s.",
    "Choose the Moon. Find its circular speed and test the closest setting. Compare with 1 and 2 km/s. Keep the model release altitude fixed.",
    "Which body needs the greater circular speed? Why might the model say near-circular at the closest setting? What effect is left out by ignoring air resistance?"
  ],
  'quake-headstart': [
    "Set Town distance to 100 km and Processing delay to 18 s. Compare Warning margin at detector distances of 20 and 80 km. What does a negative margin mean?",
    "Move the detector in 5 km steps. Find the furthest setting with a positive margin and the first with a negative one. Give a distance range for the changeover.",
    "Compare the P arrival plus processing delay with the town S arrival. Repeat at a delay of 3 s. Is a late alert still possible within the slider range?"
  ],
  'padding-drop': [
    "Set mass to 4 kg, speed to 3 m/s and compression to 10 mm. Record the initial energy and average force. Capture A.",
    "Keep mass and compression fixed. Double the speed to 6 m/s. How many times larger is the initial energy? Predict how far the liner must compress to restore the first average force.",
    "At 6 m/s adjust compression until the original average force returns. Capture B. Compare the ratio of stopping distances with the energy ratio. Why does this tell you little about peak force?"
  ],
  'habitat-gases': [
    "Start at 06 h with 10 plant units, 4 animal units and daylight intensity 1. Record the starting oxygen. Advance six hours, one hour at a time, to noon.",
    "Record Hourly net at noon and the oxygen before and after the next hour. From 13 h advance 12 hours to 01 h. Repeat the one-hour comparison.",
    "Advance to 24 h elapsed. Compare the oxygen with the starting amount. Why can a midday gain go with a loss over the full day? Distinguish units per hour from units stored."
  ],
  'stellar-fingerprint': [
    "Select hydrogen. Set temperature to 5000 K and Receding velocity to zero. Record the observed line and the continuum peak, the wavelength of greatest intensity.",
    "Raise temperature to 8000 K with velocity unchanged. Record both readings. Return to 5000 K and set radial velocity to +2000 km/s. Compare with the original readings.",
    "Which change shifts the observed line? Which moves the peak? Check the model note about the rest frame before generalising to a real spectrum."
  ],
  'seedling-window': [
    "Set both parents to Pp (one capital) and light to 0.75. Grow one week. Record height, Expected purple and Purple in tray.",
    "Keep the parents and day fixed. Set light to 0.50 and compare the same readings. Restore 0.75 before the next trial.",
    "Change only Parent A to pp (both lowercase). The tray restarts. Grow one week and compare with the first trial. Which change affected the expected percentage? Why might the count in 18 seedlings vary?"
  ],
  'parent-detective': [
    "Grow five offspring and record both colour counts. Which parent genotypes are still possible? Keep the parent hidden.",
    "Grow three more batches of five with the same parent. Compare the evidence after 5 and 20 offspring. Choose a hypothesis before revealing the parent.",
    "What would one green offspring tell you? Even if you saw green, consider an all-purple result. If the parent were Pp (one capital), each offspring has a 1 in 2 chance of purple. Why are 20 purple in a row stronger evidence for PP (two capitals) than five?"
  ],
  'coastal-carbon': [
    "Set alkalinity to 2.3 mmol eq/L and atmospheric CO₂ to 420 ppm. Record carbonate concentration and saturation.",
    "Keep alkalinity fixed and double CO₂ to 840 ppm. Capture both readings again.",
    "Subtract the second carbonate concentration from the first to find the decrease in µmol/L. Compare the two saturation ratios separately. Why is Ω reported without concentration units?"
  ],
  'circuit-service': [
    "Set 6 V, loads of 6 Ω and 12 Ω, and a 1 A fuse. Choose Series. Predict the current, close the switch and record the supply current and fuse state.",
    "Open the switch and choose Parallel. Before closing, calculate the two branch currents using 6 V divided by each resistance. Add them and compare the total with the fuse rating.",
    "Close the switch and let the readings settle. Record the fuse state, supply current and voltage across the fuse. Why can the predicted current exceed 1 A while the meter ends at zero?"
  ],
  'trait-plots': [
    "Choose insect resistance and record both plots at zero insect pressure.",
    "Leave the trait, weed competition and herbicide setting unchanged. Raise insect pressure to 60%. Compare the yield difference with the zero-pressure trial.",
    "Under what field conditions does the difference appear? What else would need controlling in real plots?"
  ],
  'prism-table': [
    "Choose Single wavelength at 550 nm. Set the prism apex to 60° and glass index to 1.52. Record Second face at incidence angles of 20° and 50°.",
    "Keep incidence at 20° and change only the index to 1.35. Compare this with the first trial. Which combination caused total internal reflection?",
    "Use the Second face reading and ray path to justify your answer. If a movable screen is available, move it during a transmitted trial. Why is a missing spot alone insufficient evidence of internal reflection?"
  ]
};
