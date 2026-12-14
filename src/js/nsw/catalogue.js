const year7Experiments = [
  {
    year: 7, id: 'moon-phases', theme: 'moon', name: 'Moon phases', topic: 'Observing the Universe',
    code: 'SC4-OTU-01', syllabus: 'fa535dc20d',
    summary: 'Move the Moon around Earth and see its changing phase.',
    question: 'Which two positions show a half-lit Moon from Earth?',
    keywords: 'space astronomy orbit lunar sun new full crescent gibbous quarter',
    description: 'Sunlight illuminates about half the Moon. As the Moon orbits Earth, we see different amounts of its illuminated half. The cycle from one new Moon to the next takes about 29.5 days.',
    model: 'Earth uses an Apollo 17 photograph with modelled day and night. The colourised solar photograph shows real sunspots. The background stars are illustrative. Sizes, distances and the Moon’s path are simplified. The Earth view uses a simplified Southern Hemisphere orientation. The Moon’s tilt in the sky varies with the observer’s location and time.',
    resource: ['NASA · Moon phases', 'https://science.nasa.gov/moon/moon-phases/'],
    imageSources: [['Orbit image credits', '#image-credits']],
    setup: setupMoon
  },
  {
    year: 7, id: 'forces-and-motion', theme: 'forces', name: 'Forces and motion', topic: 'Forces',
    code: 'SC4-FOR-01', syllabus: 'fa71c2a852',
    summary: 'Push a trolley in opposite directions and compare its motion.',
    question: 'Double the trolley mass. With the same pushes, how far does it travel in two seconds?',
    keywords: 'physics cart push pull acceleration speed velocity mass balanced newton friction',
    description: 'The net force is the total of the forces including their directions. When the opposing pushes are equal, the trolley’s velocity stays the same. When they are unequal, its velocity changes in the direction of the net force.',
    model: 'The track is flat and friction and air resistance are excluded. The pushes stay constant during each two-second run. A larger mass gives a smaller acceleration for the same net force. The lab illustration compresses the distance travelled to fit the screen.',
    resource: ['The Physics Classroom · Balanced and unbalanced forces', 'https://www.physicsclassroom.com/tutorial/newtons-laws/newtons-first-law/balanced-and-unbalanced-forces'],
    setup: setupForces
  },
  {
    year: 7, id: 'virtual-microscope', theme: 'cells', name: 'Virtual microscope', topic: 'Cells and classification',
    code: 'SC4-CLS-01', syllabus: 'fa3acda8f7',
    summary: 'Explore real micrographs of a plant leaf and human cheek cells.',
    question: 'Compare a leaf and a cheek cell. Which visible structures distinguish them?',
    keywords: 'biology organelles microscopic micrograph chloroplast nucleus membrane photosynthesis magnification leaf cheek elodea',
    description: 'Plant and animal cells both have a cell membrane, cytoplasm and usually a nucleus. The green Elodea leaf shows rigid cell walls and green chloroplasts. The stained cheek specimen shows an irregular cell outline and a dark purple nucleus.',
    model: 'These photographs were taken through a light microscope. The zoom shows a closer view of the same photograph. The scale differs between specimens, and the dark pointer is part of each original photograph.',
    resource: ['OpenStax · Eukaryotic cells', 'https://openstax.org/books/biology-2e/pages/4-3-eukaryotic-cells'],
    imageSources: [
      ['Elodea micrograph · CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:C%C3%A9lulas_de_Elodea_40x_(Daemon_Canchig).png'],
      ['Cheek micrograph · CC0', 'https://commons.wikimedia.org/wiki/File:Human_cheek_cells_from_science_class.jpg']
    ],
    setup: setupCells
  },
  {
    year: 7, id: 'separate-a-mixture', theme: 'mixtures', name: 'Separate a mixture', topic: 'Solutions and mixtures',
    code: 'SC4-SOL-01', syllabus: 'fa8f5a0412',
    summary: 'Use separation techniques to recover sand and salt from water.',
    question: 'What happens to the solids if you evaporate the water before filtering?',
    keywords: 'chemistry filtration filter evaporation evaporate decant decanting solubility dissolve sand salt water',
    description: 'Filtration catches the solid sand grains while water and dissolved salt pass through. Evaporation changes liquid water to water vapour and leaves the salt behind. Filtering first lets you collect the two solids separately.',
    model: 'This model assumes complete filtration and evaporation. Dissolved salt is invisible. The filter paper retains the sand. The receiving beaker can be moved aside for evaporation. Water vapour is invisible. The visible mist above the heated beaker represents droplets formed when vapour cools. A real separation can leave material behind or lose some during transfers.',
    resource: ['Royal Society of Chemistry · Separating sand and salt', 'https://edu.rsc.org/experiments/separating-sand-and-salt-by-filtering-and-evaporation/386.article'],
    setup: setupMixture
  }
];

const year8To10Experiments = [
  {
    id: 'pendulum-data-lab', year: 8, theme: 'pendulum', name: 'Pendulum data lab', topic: 'Data science 1',
    code: 'SC4-DA1-01', syllabus: 'fa33bba598',
    summary: 'Time five swings, repeat the trial, and compare the results.',
    question: 'How does doubling the string length affect the time for one swing?',
    keywords: 'gravity period average mean range timing repeated trials prediction scatter graph',
    description: 'For a small swing, a longer pendulum takes more time to complete one cycle. Time five cycles and divide by five to estimate the period. Repeating the trial lets you compare the average and spread of your estimates.',
    model: 'The theoretical curve uses Earth gravity and a small-angle pendulum. Recorded times include simulated stopwatch variation. The rig and the speed of its playback are illustrative.',
    resource: ['PhET · Pendulum Lab', 'https://phet.colorado.edu/en/simulations/pendulum-lab'],
    setup: setupPendulum
  },
  {
    id: 'breathing-and-blood-flow', year: 8, theme: 'breathing', name: 'Breathing and blood flow', topic: 'Living systems',
    code: 'SC4-LIV-01', syllabus: 'fae99583e2',
    summary: 'Follow oxygen from the lungs to muscles at rest and during exercise.',
    question: 'How do breathing and heart rates change between rest and exercise?',
    keywords: 'respiratory circulatory heart anatomy lungs oxygen alveoli carbon dioxide gas exchange organs',
    description: 'Air reaches tiny air sacs in the lungs. Oxygen passes into the blood, and the heart pumps that blood towards the body. Muscles use oxygen and release carbon dioxide, which blood carries back to the lungs.',
    model: 'The chest view shows air movement and diaphragm motion. The close-ups show where oxygen enters the blood, reaches muscle, and where carbon dioxide returns to the air. Oxygen and carbon dioxide diffuse at the same time. The model follows each gas separately and slows the journey for inspection. Breathing and heart rates are illustrative.',
    resource: ['OpenStax · Gas exchange', 'https://openstax.org/books/biology-2e/pages/39-2-gas-exchange-across-respiratory-surfaces'],
    setup: setupBreathing
  },
  {
    id: 'first-18-elements', year: 8, theme: 'atoms', name: 'Inside the first 18 elements', topic: 'Periodic table and atomic structure',
    code: 'SC4-PRT-01', syllabus: 'fa47f3178b',
    summary: 'Compare protons, neutrons, and electron shells as atomic number increases.',
    question: 'Compare neon and sodium. Where does the next electron go?',
    keywords: 'atom atomic number chemistry elements protons neutrons electrons shell isotope model',
    description: 'An element’s atomic number is the number of protons in its atoms. Neutral atoms have an equal number of electrons. As you move through these elements, the electrons fill successive shells in this simplified representation.',
    model: 'The rings show electron energy levels in a simplified shell model. Nucleus sizes and distances are schematic. The neutron count is for the isotope named in the readout and varies between isotopes of an element.',
    resource: ['Royal Society of Chemistry · Periodic table', 'https://periodic-table.rsc.org/'],
    imageSources: [['Element photo credits', '#image-credits']],
    setup: setupAtoms
  },
  {
    id: 'rock-cycle', year: 8, theme: 'rocks', name: 'Rock cycle explorer', topic: 'Change',
    code: 'SC4-CHG-01', syllabus: 'fafa172269',
    summary: 'Choose processes and explore different routes through the rock cycle.',
    question: 'Starting with the same rock, do heat and pressure produce the same result as melting?',
    keywords: 'geology sandstone gneiss basalt sediment igneous metamorphic weathering erosion melting heat pressure',
    description: 'Rock can weather into sediment. Buried sediment can become sedimentary rock through compaction and cementation. Heat and pressure can form metamorphic rock, and cooled molten rock forms igneous rock.',
    model: 'The routes show common transformations. These can take very different amounts of time. The specimen photographs show examples of rock groups. The molten-rock illustration uses surface lava as a visible analogue for magma underground. The rock that forms depends on the starting material and conditions.',
    resource: ['British Geological Survey · Rocks and the rock cycle', 'https://www.bgs.ac.uk/discovering-geology/rocks-and-minerals/'],
    imageSources: [['Rock photo credits', '#image-credits']],
    setup: setupRocks
  },
  {
    id: 'circuits-lab', year: 9, theme: 'circuits', name: 'Circuits on a lab bench', topic: 'Energy',
    code: 'SC5-EGY-01', syllabus: 'fab404b99e',
    summary: 'Compare current and voltage in series and parallel lamp circuits, then use the readings to explain lamp power.',
    question: 'Across the same lamp, how does the voltage change between series and parallel wiring?',
    keywords: 'circuit electrical electricity voltage current battery lamp resistor resistance ohm series parallel power energy voltmeter ammeter',
    description: 'A series circuit has one current path, so the same current passes through both lamps. A parallel circuit gives each lamp its own branch. Each parallel lamp has the full battery voltage across it, and the currents from both branches add together.',
    model: 'Both lamps are modelled as fixed 12 Ω resistances. The display uses electrical power to represent brightness. Real filament lamps change resistance as they heat up.',
    resource: ['PhET · Circuit Construction Kit: DC', 'https://phet.colorado.edu/en/simulations/circuit-construction-kit-dc'],
    setup: setupCircuits
  },
  {
    id: 'circuit-builder', year: 9, theme: 'circuits', name: 'Circuit construction bench', topic: 'Energy',
    code: 'SC5-EGY-01', syllabus: 'fab404b99e',
    summary: 'Construct a DC circuit and compare the current in each branch with the total current at the battery.',
    keywords: 'circuit builder construction free wiring electrical electricity current voltage resistance battery lamp fuse ammeter voltmeter ohmmeter electron flow series parallel',
    question: 'What happens to the current from the battery when you add a second branch?',
    description: 'Each brass socket joins the ends of all parts touching it. Each closed loop gives current a path. Put an ammeter in a branch to measure its current, or touch the voltmeter probes to two sockets to measure their potential difference. Remove the battery to measure resistance with the ohmmeter.',
    model: 'The board solves steady DC voltages and currents. The battery has 0.2 Ω internal resistance. Each lead, closed switch, intact fuse and ammeter adds 0.01 Ω. The lamp is a fixed 12 Ω resistance with brightness linked to power. The fuse opens immediately above its rating. OL means there is no conducting path between the probes. Floating means the two points have no common voltage reference.',
    resource: ['PhET · Circuit Construction Kit: DC', 'https://phet.colorado.edu/en/simulations/circuit-construction-kit-dc'],
    setup: setupPatchBench
  },
  {
    id: 'immune-memory', year: 9, theme: 'immune', name: 'How the body remembers', topic: 'Disease',
    code: 'SC5-DIS-01', syllabus: 'fa8c24a583',
    summary: 'Compare how quickly antibodies rise on first and repeat exposure.',
    question: 'Compare the two responses on the same day after exposure. Which has risen further?',
    keywords: 'immune system immunisation antibodies antigen memory vaccination first secondary response defence',
    description: 'When the immune system first recognises an antigen, it can take time to produce matching antibodies and form memory cells. Immune memory can help the body respond faster to a later encounter. Vaccination can prepare that memory.',
    model: 'The curves use relative levels to illustrate a pattern. Response timing, strength and duration vary with the antigen and the person.',
    resource: ['World Health Organization · How vaccines work', 'https://www.who.int/news-room/feature-stories/detail/how-do-vaccines-work'],
    setup: setupImmunity
  },
  {
    id: 'materials-test-bench', year: 9, theme: 'materials', name: 'Materials test bench', topic: 'Materials',
    code: 'SC5-MAT-01', syllabus: 'faefd9a576',
    summary: 'Compare how copper, plastic, and salt behave in three virtual tests.',
    question: 'Which samples conduct electricity as solids? Compare them using the same test.',
    keywords: 'conductivity solubility bonding sodium chloride polyethylene copper plastic insulation ionic metallic polymer solid solution',
    description: 'Mobile electrons carry charge through copper. Solid salt’s ions are held in a lattice. In salt water, dissolved ions can move and carry charge. Polyethylene stays solid in water and is an electrical insulator.',
    model: 'The bench compares pure samples with a clean-water baseline. The conductivity readout is qualitative. The particle views simplify the structures and use different scales.',
    resource: ['OpenStax · Physical properties of ionic compounds', 'https://openstax.org/books/chemistry-2e/pages/7-1-ionic-bonding'],
    setup: setupMaterials
  },
  {
    id: 'greenhouse-effect', year: 9, theme: 'climate', name: 'Greenhouse effect explorer', topic: 'Environmental sustainability',
    code: 'SC5-ENV-01', syllabus: 'fa4cd11113',
    summary: 'Change infrared absorption and compare Earth’s energy flows.',
    question: 'How does the model surface temperature respond when more infrared energy is absorbed?',
    keywords: 'climate earth emissions greenhouse infrared radiation atmosphere energy balance global temperature',
    description: 'Earth absorbs sunlight and emits infrared radiation. Greenhouse gases absorb and re-emit some of that infrared energy. In this model, greater absorption raises the surface temperature needed to send as much energy to space as Earth absorbs from the Sun.',
    model: 'This is an equilibrium demonstration with one atmosphere layer and fixed reflectivity. Its temperatures illustrate the energy balance. Use the observed climate record to investigate measured Australian trends.',
    resource: ['BOM · Australian climate trends', 'https://www.bom.gov.au/climate/change/'],
    imageSources: [['NASA Apollo 17 · Earth photograph', 'https://commons.wikimedia.org/wiki/File:The_Earth_seen_from_Apollo_17.jpg']],
    setup: setupClimate
  }
];

const year10And11Experiments = [
  {
    id: 'rainfall-evidence', year: 10, theme: 'rainfall', name: 'Rainfall evidence lab', topic: 'Data science 2',
    code: 'SC5-DA2-01', syllabus: 'fa1c7cc867',
    summary: 'Test how the year range and graph scale affect a rainfall claim.',
    question: 'Keep the start year fixed. How does changing the end year affect the trend?',
    keywords: 'data graph rainfall NSW trend evidence claim axis baseline climate sampling statistics',
    description: 'The same rainfall record can look dramatic or gradual depending on the vertical scale. The fitted trend depends on which years are included. Compare the graph with its slope and the full record before deciding what the evidence supports.',
    model: 'SILO estimates rainfall for this Sydney grid cell by interpolating nearby observations. A straight line summarises the selected years. Assessing a statewide trend takes evidence from a wider area.',
    resource: ['Queensland Government · SILO rainfall data', 'https://www.longpaddock.qld.gov.au/silo/gridded-data/'],
    imageSources: [['Data source and licence', '#image-credits']],
    setup: setupRainfall
  },
  {
    id: 'reaction-rates', year: 10, theme: 'rates', name: 'Reaction rates', topic: 'Reactions',
    code: 'SC5-RXN-02', syllabus: 'fa0b85b7a2',
    summary: 'Compare whole and crushed tablets as gas forms at different rates.',
    question: 'At the same temperature and time, how does crushing the solid affect gas production?',
    keywords: 'chemistry effervescent tablet surface area collision temperature rate carbon dioxide gas',
    description: 'Crushing a tablet exposes more surface to the water. Warmer water can increase the rate at which the tablet dissolves and reacts. The first part of the curve is steeper when gas forms faster.',
    model: 'This illustrative model uses the same tablet mass and enough water for each trial. Both trials approach the same total gas volume. The curves and rates are model readings, and some carbon dioxide can remain dissolved in a real experiment.',
    resource: ['OpenStax · Factors affecting reaction rates', 'https://openstax.org/books/chemistry-2e/pages/12-2-factors-affecting-reaction-rates'],
    setup: setupRates
  },
  {
    id: 'ripple-tank', year: 10, theme: 'ripples', name: 'Ripple tank', topic: 'Waves and motion',
    code: 'SC5-WAM-01', syllabus: 'faafd3c3df',
    summary: 'Make waves, measure the crest spacing, and test the wave equation.',
    question: 'Hold wave speed steady. How does doubling the frequency change crest spacing?',
    keywords: 'wave speed frequency wavelength crest water depth ripple wave tank ruler oscillation waves',
    description: 'Frequency is the number of waves produced each second. Wavelength is the spacing between adjacent crests. Wave speed equals frequency multiplied by wavelength, so increasing frequency at a fixed speed brings the crests closer together.',
    model: 'The 3D surface exaggerates wave height for visibility. Use the overhead view to measure horizontal crest spacing at the selected speed. It omits reflections and energy loss at the edges. Real water-wave speed can depend on depth and wavelength.',
    resource: ['PhET · Wave Interference', 'https://phet.colorado.edu/en/simulations/wave-interference'],
    setup: setupRipples
  },
  {
    id: 'natural-selection', year: 10, theme: 'selection', name: 'Natural selection across generations', topic: 'Genetics and evolutionary change',
    code: 'SC5-GEV-01', syllabus: 'fa16e6f2bd',
    summary: 'Change the habitat and track light and dark moths across generations.',
    question: 'Start two populations at the same frequency. How does bark colour change the outcome?',
    keywords: 'evolution genetics peppered moth camouflage adaptation selection inherited colour phenotype allele',
    description: 'Peppered moths can inherit different colour forms. When birds more easily spot one form, its carriers are less likely to survive and reproduce. Over generations, the proportions of the colour forms can change.',
    model: 'This model uses a dominant dark allele, random mating and fixed survival rates for each habitat. The graph shows the expected population proportions. The photographs are reference examples.',
    resource: ['UC Berkeley · Natural selection', 'https://evolution.berkeley.edu/evolution-101/mechanisms-the-processes-of-evolution/natural-selection/'],
    imageSources: [['Moth photo credits', '#image-credits']],
    setup: setupSelection
  },
  {
    id: 'osmosis', year: 11, theme: 'osmosis', name: 'Osmosis across a membrane', topic: 'Cells as the basis of life',
    course: 'Biology', edition: 2025, code: 'BI-11-01',
    syllabusUrl: 'https://curriculum.nsw.edu.au/learning-areas/science/biology-11-12-2025/content/year-11/fa0edb304c',
    summary: 'Change the solution around a cell and track net water movement.',
    question: 'Compare the same cell in two solutions. Which way does water move?',
    keywords: 'cell membrane water osmosis diffusion concentration isotonic hypotonic hypertonic water potential',
    description: 'Water moves in both directions across a selectively permeable membrane. If the solution outside has a higher concentration of solute that cannot cross, there is net movement of water out. Reversing the concentration difference reverses net movement.',
    model: 'The model starts with a flexible cell and a fixed amount of solute inside. The outside solution is a large reservoir. The cheek micrograph is a reference view of a real cell. The animation and volume readings are schematic.',
    resource: ['OpenStax · Passive transport', 'https://openstax.org/books/biology-2e/pages/5-2-passive-transport'],
    imageSources: [['Human cheek cell micrograph · CC0', 'https://commons.wikimedia.org/wiki/File:Human_cheek_cells_from_science_class.jpg']],
    setup: setupOsmosis
  },
  {
    id: 'trolley-collisions', year: 11, theme: 'collisions', name: 'Trolley collisions', topic: 'Fundamentals of mechanics',
    course: 'Physics', edition: 2025, code: 'PY-11-01',
    syllabusUrl: 'https://curriculum.nsw.edu.au/learning-areas/science/physics-11-12-2025/content/year-11/fa874ba975',
    summary: 'Make two trolleys bounce or stick and compare momentum and energy.',
    question: 'Keep both incoming velocities fixed. What changes when the trolleys stick together?',
    keywords: 'elastic inelastic collision physics momentum kinetic energy tracker mass velocity newton',
    description: 'In an isolated system, the total momentum before and after a collision is the same. An elastic collision also conserves total kinetic energy. When the trolleys stick together, some of that kinetic energy is transformed into other forms.',
    model: 'The model omits external forces along the track. Right is the positive direction. The track uses one distance scale and one time scale throughout each collision. The clock starts with a gap between the trolleys and stops before either leaves the track.',
    resource: ['PhET · Collision Lab', 'https://phet.colorado.edu/en/simulations/collision-lab'],
    setup: setupCollisions
  },
  {
    id: 'limiting-reagent', year: 11, theme: 'reagent', name: 'Limiting reagent bench', topic: 'Introduction to Quantitative Chemistry',
    course: 'Chemistry', edition: 2017, code: 'CH11-9',
    syllabusUrl: 'https://www.nsw.gov.au/education-and-training/nesa/curriculum/science/chemistry-stage-6-2017',
    summary: 'Mix two solutions and calculate which reagent limits the precipitate.',
    question: 'Keep one reagent fixed and increase the other. When does the yield stop increasing?',
    keywords: 'stoichiometry molar concentration moles yield precipitation amount calcium carbonate chemistry',
    description: 'One mole of calcium ions reacts with one mole of carbonate ions to form one mole of calcium carbonate. The smaller starting amount sets the theoretical yield. At an exact 1:1 ratio, both reactants are used up together.',
    model: 'The two starting solutions are 0.10 mol/L. The calculation assumes complete precipitation and uses a calcium carbonate molar mass of 100.09 g/mol. A real experiment may yield less.',
    resource: ['OpenStax · Reaction yields', 'https://openstax.org/books/chemistry-2e/pages/4-4-reaction-yields'],
    setup: setupReagents
  },
  {
    id: 'seismic-waves', year: 11, theme: 'seismic', name: 'Seismic waves through Earth', topic: 'Earth’s Resources',
    course: 'Earth and Environmental Science', edition: 2017, code: 'EES11-8',
    syllabusUrl: 'https://www.nsw.gov.au/education-and-training/nesa/curriculum/science/earth-and-environmental-science-stage-6-2017',
    summary: 'Move a station and use P- and S-wave arrivals to infer Earth’s layers.',
    question: 'Which waves reach stations at 60° and 120° from the same quake?',
    keywords: 'earthquake seismology geophysics p waves s waves core mantle shadow zone seismic velocity waves',
    description: 'P waves can travel through solids and liquids. S waves travel through solids, but cannot pass through the liquid outer core. P waves refract at core boundaries, creating a band where certain P arrivals are absent.',
    model: 'The section shows schematic rays and approximate times for a shallow earthquake. It compares direct mantle arrivals and an illustrative core P arrival. Reflected and converted phases are omitted.',
    resource: ['British Geological Survey · Earthquakes and seismic waves', 'https://www.bgs.ac.uk/discovering-geology/earth-hazards/earthquakes/'],
    setup: setupSeismic
  },
  {
    id: 'cooling-models', year: 11, theme: 'cooling', name: 'Which cooling model fits?', topic: 'Scientific Models',
    course: 'Investigating Science', edition: 2017, code: 'INS11-10',
    syllabusUrl: 'https://www.nsw.gov.au/education-and-training/nesa/curriculum/science/investigating-science-stage-6-2017',
    summary: 'Fit two models to early readings, then test their later predictions.',
    question: 'How closely do the two model predictions match the measured temperatures?',
    keywords: 'cooling mathematical models prediction exponential linear temperature data residual validation',
    description: 'Both models are fitted using the first five readings. A linear model changes by the same amount each minute. The exponential model cools fastest at first, then approaches room temperature.',
    model: 'This is a simulated bench dataset with small measurement variations and a constant 22 °C room temperature. Later readings test the predictions. The mean absolute error averages how far each prediction is from its corresponding reading.',
    resource: ['OpenStax · Newton’s law of cooling', 'https://openstax.org/books/calculus-volume-2/pages/4-3-separable-equations'],
    setup: setupCooling
  }
];

const year12Experiments = [
  {
    id: 'pea-inheritance', year: 12, theme: 'inheritance', name: 'Pea inheritance lab', topic: 'Heredity',
    course: 'Biology', edition: 2017, code: 'BIO12-12',
    syllabusUrl: 'https://www.nsw.gov.au/education-and-training/nesa/curriculum/science/biology-stage-6-2017',
    alternate: {code: 'BI-12-01', url: 'https://curriculum.nsw.edu.au/learning-areas/science/biology-11-12-2025/content/year-12/fab2288036'},
    summary: 'Cross pea plants, predict seed shapes, and compare sampled offspring.',
    question: 'For the same parents, how close are a small and a large sample to the expected ratio?',
    keywords: 'monohybrid dominant recessive Punnett square probability round wrinkled allele phenotype',
    description: 'Each parent contributes one allele. A Punnett square lists the possible combinations. One round allele is enough to produce round seeds in this example. Seeds with two wrinkled alleles are wrinkled.',
    model: 'The model follows one gene with complete dominance. It assumes equally likely alleles from a heterozygous parent and independent fertilisation. The sample counts vary around the predicted proportions.',
    resource: ['OpenStax · Laws of inheritance', 'https://openstax.org/books/biology-2e/pages/12-3-laws-of-inheritance'],
    setup: setupInheritance
  },
  {
    id: 'ac-generator', year: 12, theme: 'generator', name: 'AC generator lab', topic: 'Electromagnetism',
    course: 'Physics', edition: 2017, code: 'PH12-13',
    syllabusUrl: 'https://www.nsw.gov.au/education-and-training/nesa/curriculum/science/physics-stage-6-2017',
    alternate: {code: 'PY-12-02', url: 'https://curriculum.nsw.edu.au/learning-areas/science/physics-11-12-2025/content/year-12/fae740c732'},
    summary: 'Turn a coil in a magnetic field and compare flux with induced voltage.',
    question: 'At the same coil angle, what happens to the induced voltage when rotation is faster?',
    keywords: 'electricity Faraday Lenz law magnetic field induction turns waveform electromotive force emf flux peak',
    description: 'A rotating coil changes the magnetic flux through its turns. The induced emf depends on how quickly the linked flux changes. It reaches its largest magnitude when the flux passes through zero.',
    model: 'A coil of fixed area rotates uniformly in a uniform field. The scope shows ideal flux and open-circuit emf at the selected rotation rate. Dragging the coil inspects a chosen angle. Automatic rotation is shown at one eighth of model speed. It omits winding resistance and losses.',
    resource: ['OpenStax · Electric generators and back emf', 'https://openstax.org/books/university-physics-volume-2/pages/13-6-electric-generators-and-back-emf'],
    setup: setupGenerator
  },
  {
    id: 'acid-base-titration', year: 12, theme: 'titration', name: 'Acid–base titration', topic: 'Acid/base reactions',
    course: 'Chemistry', edition: 2017, code: 'CH12-13',
    syllabusUrl: 'https://www.nsw.gov.au/education-and-training/nesa/curriculum/science/chemistry-stage-6-2017',
    summary: 'Add base to a strong acid, track pH, and compare endpoint and equivalence.',
    question: 'How much does pH change between the last colourless reading and the first pink one?',
    keywords: 'strong acid base HCl NaOH pH indicator phenolphthalein titre equivalence endpoint burette',
    description: 'Hydroxide ions neutralise hydrogen ions in a 1:1 ratio. At equivalence, the added base matches the starting amount of acid. Phenolphthalein starts to turn pink just after equivalence in this ideal strong acid–strong base titration.',
    model: 'The flask starts with 25.00 mL of hydrochloric acid, and the burette contains 0.100 mol/L sodium hydroxide. The calculated pH uses ideal concentrations at 25 °C. The colour change illustrates the indicator transition.',
    resource: ['OpenStax · Acid–base titrations', 'https://openstax.org/books/chemistry-2e/pages/14-7-acid-base-titrations'],
    setup: setupTitration
  },
  {
    id: 'tsunami-shoaling', year: 12, theme: 'shoaling', name: 'Tsunami shoaling', topic: 'Hazards',
    course: 'Earth and Environmental Science', edition: 2017, code: 'EES12-13',
    syllabusUrl: 'https://www.nsw.gov.au/education-and-training/nesa/curriculum/science/earth-and-environmental-science-stage-6-2017',
    summary: 'Follow a long wave into shallower water and compare speed, spacing, and height.',
    question: 'As a wave reaches shallower water, what happens to its speed and height?',
    keywords: 'seafloor earthquake tsunami depth shallow wave coastal hazard Green law wavelength shoaling',
    description: 'A tsunami can be generated when an earthquake displaces the seafloor and overlying water. As a long wave enters shallower water, it slows down. With the period held constant, the wavelength shortens. The wave can also grow taller as it shoals.',
    model: 'This idealised section uses the shallow-water wave-speed formula and Green’s law for gradual shoaling over a gently changing depth. It omits breaking, reflection, coastal geometry, and flooding. Wave height is exaggerated in the section.',
    resource: ['NOAA JetStream · Tsunami propagation', 'https://www.noaa.gov/jetstream/tsunamis/tsunami-propagation'],
    setup: setupShoaling
  },
  {
    id: 'fair-trial', year: 12, theme: 'trial', name: 'Can we trust this trial?', topic: 'Fact or Fallacy?',
    course: 'Investigating Science', edition: 2017, code: 'INS12-14',
    syllabusUrl: 'https://www.nsw.gov.au/education-and-training/nesa/curriculum/science/investigating-science-stage-6-2017',
    summary: 'Change group allocation and blinding to see how bias can affect results.',
    question: 'How does changing the group allocation affect the apparent treatment difference?',
    keywords: 'placebo control group random allocation blinding double blind bias confounding data hypothesis',
    description: 'A comparison group helps isolate the effect of an intervention. Random allocation reduces systematic differences between groups. Using matching drinks and keeping identities hidden reduces expectation and observer effects in this simulation.',
    model: 'The scores and bias effects are synthetic. Each comparison uses the same participants until you draw another sample. This lets you see how the same underlying ability can produce different group results under different trial designs.',
    resource: ['Cochrane · Randomised trials and risk of bias', 'https://training.cochrane.org/handbook/current/chapter-08'],
    setup: setupFairTrial
  },
  {
    id: 'confidence-intervals', year: 12, theme: 'confidence', name: 'Confidence interval lab', topic: 'The Data, Evidence and Decisions',
    course: 'Science Extension', edition: 2017, code: 'SE-4',
    syllabusUrl: 'https://www.nsw.gov.au/education-and-training/nesa/curriculum/science/science-extension-stage-6-2017',
    summary: 'Draw repeated samples and see which intervals capture the true mean.',
    question: 'At the same confidence level, how does sample size affect interval width?',
    keywords: 'student t confidence levels uncertainty mean sample size standard error coverage statistics',
    description: 'A Student’s t interval uses the sample mean, sample standard deviation and sample size to estimate a population mean. A higher confidence level gives wider intervals. Larger samples generally give narrower intervals.',
    model: 'The simulation draws independent values from a normal population with mean 20 cm and standard deviation 4 cm. The 95% setting describes the long-run coverage of this procedure. Individual batches can vary.',
    resource: ['NIST · Confidence limits for the mean', 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda352.htm'],
    setup: setupConfidence
  }
];
