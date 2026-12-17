const investigationWorking = {
  'motion-graphs-track'({velocity, acceleration, time}) {
    return motionWorking(velocity,acceleration,time);
  },

  'float-or-sink'({block,liquid}) {
    const {weight,upthrust,submerged} = buoyancyState(block,liquid);
    const displaced = buoyancyBlockVolume*submerged;
    return [
      ['Weight', w`ρVg = ${block} g/cm³ × 100 cm³ ÷ (1000 g/kg) × 9.81 m/s²`, w`${weight.toFixed(2)} N`],
      ['Volume displaced', w`100 cm³ × min(1, (${block} g/cm³) ÷ (${liquid} g/cm³))`, w`${displaced.toFixed(1)} cm³`],
      ['Upthrust', w`Displaced mass × g = ${liquid} g/cm³ × ${displaced} cm³ ÷ (1000 g/kg) × 9.81 m/s²`, w`${upthrust.toFixed(2)} N`]
    ];
  },

  'solar-panel-angle'({irradiance,elevation,tilt}) {
    const best = 90-elevation, angle = Math.abs(best-tilt);
    const max = solarPower(irradiance,elevation,best);
    return [
      ['Best tilt', w`90° − ${elevation}°`, w`${best}°`],
      ['Incidence angle', w`|${best}° − ${tilt}°|`, w`${angle}°`],
      ['Best power', w`Intensity × area × efficiency = ${irradiance} W/m² × ${solarPanelArea} m² × ${100*solarPanelEfficiency}%`, w`${max} W`],
      ['Panel power', w`${max} W × cos(${angle}°)`, w`${solarPower(irradiance,elevation,tilt).toFixed(1)} W`]
    ];
  },

  'ph-dilution'({start,steps}) {
    const h = 10**-start, c = (h-1e-14/h)/10**steps, ph = dilutionPH(start,steps);
    return [
      ['Initial hydronium', w`H = 10^(−${start}) mol/L`, w`${scientificValue(h,3)} mol/L`],
      ['Diluted acid', w`With concentrations in mol/L, C = (H − 10⁻¹⁴/H) ÷ 10^${steps}. Each step multiplies volume by 10.`, w`${scientificValue(c,4)} mol/L`],
      ['Allow for water', '[H₃O⁺] = (C + √(C² + 4 × 10⁻¹⁴)) ÷ 2, in mol/L', w`${scientificValue(10**-ph,4)} mol/L`],
      ['Solution pH', w`−log₁₀([H₃O⁺] ÷ (1 mol/L)) ≈ −log₁₀(${scientificValue(10**-ph,6)})${ph>=6.995?'. The unrounded pH remains below 7.':''}`, ph>=6.995?'≈ 7.00':ph.toFixed(2)]
    ];
  },

  'paper-chromatography'({cursor,front,marks}) {
    const [origin,top,...spots] = marks;
    return [
      ['Cursor Rf', cursor>front?'Cursor above solvent front. Move it down.':w`Spot distance ÷ front distance = ${cursor} cm ÷ ${front} cm. Units cancel.`,cursor>front?'':(cursor/front).toFixed(2)],
      ...spots.map((spot,i)=>{
        const label = 'Reference '+(i?'B':'A');
        if ([origin,top,spot].includes(null)) return [label,'Mark the origin, front and spot centre to calculate Rf.'];
        if (top<=origin || spot<origin || spot>top) return [label,'Check the order of your marks. The front must be above the origin and the spot between them.'];
        return [label,w`(${spot} − ${origin}) cm ÷ (${top} − ${origin}) cm`, ((spot-origin)/(top-origin)).toFixed(2)];
      })
    ];
  },

  'balance-a-lever'(s) {
    const {left,right} = leverTrial(s);
    return [
      ['Left moment', w`Force × arm = ${s.leftForce} N × (${s.leftArm} cm ÷ (100 cm/m))`, w`${left} N·m`],
      ['Right moment', w`${s.rightForce} N × (${s.rightArm} cm ÷ (100 cm/m))`, w`${right} N·m`],
      ['Net moment', w`Anticlockwise is positive. Left − right = ${left} N·m − ${right} N·m. Zero means balance.`, w`${left-right} N·m`]
    ];
  },

  'springs-and-elastic-limits'(s) {
    const {set,extension} = springTrial(s);
    return [
      ['Elastic stretch', w`F/k = ${s.force} N ÷ (${s.k} N/m) × 100 cm/m`, w`${100*s.force/s.k} cm`],
      ['Permanent set', w`2 cm/N × max(0 N, peak ${Math.max(s.peak,s.force)} N − 4 N)`, w`${set*100} cm`],
      ['Total extension', w`${100*s.force/s.k} cm + ${set*100} cm`, w`${extension*100} cm`]
    ];
  },

  'sound-in-a-resonance-tube'({length,frequency:f,speed:v,marks}) {
    const phase = 2*Math.PI*f*length/100/v;
    return [
      ['Wavelength', w`λ = v/f = ${v} m/s ÷ ${f} Hz × 100 cm/m`, w`${100*v/f} cm`],
      ['Response', w`Phase = 2π × ${length} cm ÷ ${100*v/f} cm = ${phase} rad. Use 100% ÷ [1 + 26 cos²(phase)].`, w`${(100*tubeResponse(length/100,f,v)).toFixed(1)}%`],
      marks.length===2 ? ['Measured speed', w`2f × spacing = 2 × ${f} Hz × |${marks[1]} − ${marks[0]}| cm ÷ (100 cm/m)`,w`${2*f*Math.abs(marks[1]-marks[0])/100} m/s`]
        : ['Peak spacing',w`Mark adjacent peaks. They should be λ/2 = ${100*v/f} cm ÷ 2 apart.`,w`${50*v/f} cm`]
    ];
  },

  'friction-sled'(s) {
    const surface = sledSurfaces[s.surface], {peak,steady,force} = sledPull(s);
    return [
      ['Static limit', w`Coefficient × weight = ${surface.static} × ${s.weight} N`, w`${peak} N`],
      ['Sliding friction', w`${surface.sliding} × ${s.weight} N`, w`${steady} N`],
      ['Meter', s.time<=2?w`Pull rises to the limit. ${peak} N × ${s.time} s ÷ 2 s`:'At constant speed the pull balances sliding friction.', w`${force} N`]
    ];
  },

  'erosion-trays'(s) {
    const {rain,runoff,sediment,filter} = erosionTrial(s);
    return [
      rainStep(s,rain),
      ['Runoff', w`${rain} L × ${s.cover ? .26 : .58} × (1 + ${s.slope}° / 60°)`, w`${runoff} L`],
      ['Sediment', w`${runoff} L × ${s.cover ? .32 : 1.6} g/L × ${s.slope}° / 10°`, w`${sediment} g`],
      ['Balance',s.weigh?w`Filter + sediment = 2.50 g + ${sediment} g`:'Empty filter only. Subtract this mass from the dried filter reading.', w`${s.weigh?filter.toFixed(2):'2.50'} g`]
    ];
  },

  'atom-ledger'(s) {
    const {formulas,atoms} = ledgerReactions[s.reaction];
    const rows = [['Equation',w`${s.a} ${formulas[0]} + ${s.b} ${formulas[1]} → ${s.c} ${formulas[2]}. Multiply each tile count by its atoms of each element.`]];
    if (s.show) return [...rows,['Check','Uncover the ledger to compare both sides.']];
    for (const {element,left,right} of atomLedger(s)) {
      const [a,b,c] = atoms.map(group=>group.filter(x=>x===element).length);
      rows.push([element+' atoms',w`Before = ${s.a} × ${a} + ${s.b} × ${b}. After = ${s.c} × ${c}.`,w`${left} → ${right} atoms`]);
    }
    return rows;
  },

  'flower-visit'(s) {
    const {deposit,fruit} = flowerGroup(s), n = deposit?10:0;
    return [
      ['Pollen received', w`${n} stigmas ÷ 10 flowers × 100%`, w`${n*10}%`],
      s.stage===3?['Fruit set', w`${fruit} fruits ÷ 10 flowers × 100%`, w`${fruit*10}%`]:['Fruit set','At the fruit stage, divide the fruit count by 10 and multiply by 100%.']
    ];
  },

  'hidden-magnet'(s) {
    if (!s.y && Math.abs(s.x)<=1) return [['Covered', 'Move the compass outside the concealed area to measure a bearing.']];
    const angle = compassField(s.x,s.y,s.polarity)*180/Math.PI;
    return [
      ['Needle angle', 'Measure anticlockwise from east, with clockwise angles negative.', w`${angle}°`],
      ['Compass bearing',w`Measure clockwise from north. (90° − (${angle}°) + 360°) modulo 360°`, w`${Math.round((450-angle)%360)}°`]
    ];
  },

  'starch-digestion'(s) {
    const k = 10-starchReading(s,1), t = Math.min(2,s.time), early = starchReading(s,t), amount = starchReading(s);
    return [
      ['First two minutes',w`10 units − ${k} units/min × ${t} min`, w`${early} units`],
      s.time>2 && ['Remaining starch',w`${early} units × exp(−${k} units/min × ${s.time-2} min ÷ ${early} units)`, w`${amount.toFixed(2)} units`],
      s.time>0 && ['Average loss', w`(10 − ${amount}) units ÷ ${s.time} min`, w`${(10-amount)/s.time} units/min`]
    ];
  },

  'meiosis-gametes'({pool,stage,orientation}) {
    const n = pool.reduce((a,b)=>a+b,0);
    return [
      stage===2 && ['This division',w`${divisionProducts(orientation).join(', ')}. Two cells × two products each.`,'4 gametes'],
      ['Pooled gametes', w`AB + Ab + aB + ab = ${pool.join(' + ')}`, w`${n} gametes`],
      n ? ['Frequencies', w`Divide each count by ${n} gametes and multiply by 100%.`, pool.map(x=>workNumber(x*100/n,2)+'%').join(' / ')]
        : ['Frequencies','Record a completed division before finding percentages.']
    ];
  },

  'dynamic-equilibrium'(s) {
    const {a,b,forward,reverse} = reversibleReading(s);
    const dose = s.doseTime!==null && s.time>=s.doseTime, t = dose?s.doseTime:s.time;
    const initial = 1+2*Math.exp(-.6*t);
    return [
      ['Initial evolution', w`1 + (3 − 1) × exp(−0.6/min × ${t} min), in mmol/L`, w`${initial} mmol/L`],
      dose && ['A after addition',w`Add 1 mmol/L at ${t} min. 4/3 + (${initial+1} − 4/3) × exp(−0.6/min × ${s.time-t} min), in mmol/L`, w`${a} mmol/L`],
      ['Concentration of B', w`Total − A = ${dose?4:3} mmol/L − ${a} mmol/L`, w`${b} mmol/L`],
      ['Forward rate', w`0.4/min × ${a} mmol/L`, w`${forward.toFixed(3)} mmol/L/min`],
      ['Reverse rate', w`0.2/min × ${b} mmol/L`, w`${reverse.toFixed(3)} mmol/L/min`],
      ['Ratio B to A', w`(${b} mmol/L) ÷ (${a} mmol/L)`, w`${workNumber(b/a,3)} to 1`]
    ];
  },

  'double-slit'(s) {
    const {span,estimate} = slitReading(s), spacing = span/s.intervals;
    if (!span) return [['Cursor span','Place the cursors on two different bright fringes before estimating a wavelength.']];
    return [
      ['Cursor span', w`|${s.b} mm − (${s.a} mm)|`, w`${span} mm`],
      ['Mean spacing', w`${span} mm ÷ ${s.intervals} intervals`, w`${spacing} mm`],
      ['Wavelength', w`λ = spacing × slit separation ÷ screen distance = ${spacing} mm × ${s.separation} mm ÷ ${s.distance} m. Each mm²/m equals 1000 nm.`, w`${estimate.toFixed(1)} nm`],
      s.revealed && ['Difference', w`Estimate − source = ${estimate} nm − ${slitSources[s.source].nm} nm`,w`${estimate-slitSources[s.source].nm} nm`]
    ];
  },

  'catchment-after-rain'(s) {
    const {input,infiltrated,stored,runoff} = catchmentBudget(s);
    return [
      rainStep(s,input),
      ['Infiltration',w`Smaller of ${input} L and ${[2,14,28][s.cover]} L/h × ${s.minutes} min ÷ (60 min/h)`,w`${infiltrated} L`],
      ['Storage',w`Smaller of ${input-infiltrated} L remaining and ${[.5,2,4][s.cover]} L capacity`,w`${stored} L`],
      ['Runoff',w`${input} L − ${infiltrated} L − ${stored} L`,w`${runoff} L`]
    ];
  },

  'leaf-water-loss'(s) {
    const {rate,volume,distance} = potometerTrial(s);
    return [
      ['Model rate', w`0.8 µL/min × (1 − ${s.humidity}/100)`, w`${rate} µL/min`],
      ['Water uptake', w`${rate} µL/min × ${s.time} min`, w`${volume} µL`],
      ['Displacement', w`1 µL = 1 mm³. Volume ÷ area = ${volume} mm³ ÷ 2 mm²`, w`${distance} mm`],
      s.time>0 && ['Check rate', w`${distance} mm × 2 mm² ÷ ${s.time} min`, w`${rate} µL/min`]
    ];
  },

  'mix-hot-and-cold-water'(s) {
    const c = s.vessel?105:0, cold = 4.18*s.coldMass+c, hot = 4.18*s.hotMass;
    const rows = [
      ['Cold water and cup', w`Heat capacity = ${s.coldMass} g × 4.18 J/(g·K) + ${c} J/K`, w`${cold} J/K`],
      ['Hot water', w`${s.hotMass} g × 4.18 J/(g·K)`, w`${hot} J/K`]
    ];
    if (!s.mixed) return [...rows,['Final temperature','Weight each temperature by its heat capacity, add, then divide by the total heat capacity. Mix to check.']];
    const {final,lost,gained,cup} = mixingTrial(s);
    return [...rows,
      ['Equilibrium', w`(${cold} × ${s.cold} + ${hot} × ${s.hot}) ÷ (${cold} + ${hot}), with temperatures in °C`, mixingTemperatureText(final,true)],
      ['Heat lost', w`${hot} J/K × (${s.hot} − ${final}) K ÷ (1000 J/kJ)`, mixingHeatText(lost)],
      ['Cold water gain',w`${cold-c} J/K × (${final} − ${s.cold}) K ÷ (1000 J/kJ)`, mixingHeatText(gained)],
      ['Cup gain', w`${c} J/K × (${final} − ${s.cold}) K ÷ (1000 J/kJ)`, mixingHeatText(cup)],
      ['Energy check',w`Before rounding, heat lost equals the combined gain of water and cup. Adding separately rounded values can change the last digit.`,mixingHeatText(gained+cup)]
    ];
  },

  'school-shade-survey'({post,sun,revealed}) {
    const a = shadeLength(post,sun), b = shadeLength(4,sun);
    return [
      ['Post shadow', w`Height ÷ tan(elevation) = ${post} m ÷ tan(${sun}°)`, w`${a} m`],
      ['Similar triangles',w`Pole height = post height × ratio of shadows = ${post} m × ${b} m ÷ ${a} m`, revealed?w`${post*b/a} m`:'Check your estimate']
    ];
  },

  'half-life-from-counts'(s) {
    const expected = s.source?0:160*2**(-s.time/s.half);
    const raw = decaySeries(s)[s.time];
    return [
      ['Expected source', s.source?'Source off. Only background remains.':w`160 counts × 2^(−${s.time} min ÷ ${s.half} min)`, w`${expected} counts`],
      ['Expected total', w`${expected} + ${s.background} background counts per window`,w`${expected+s.background} counts`],
      ['Net observation', w`Series ${s.trial+1}. ${raw} observed − ${s.background} mean background. Noise can make this negative.`, w`${workNumber(raw-s.background,1)} counts`]
    ];
  },

  'unknown-density'({record:r,tare}) {
    const ready = r.start!=null && r.end!=null && r.end>r.start;
    return [
      r.mass==null ? ['Mass',tare?'Weigh and record the specimen on the tared tray.':'Tare the empty 12 g tray, then weigh and record the specimen.']
        : ['Net mass',w`Loaded tray − tare = ${r.mass+tare} g − ${tare} g`,w`${r.mass} g`],
      ready ? ['Volume',w`${r.end} mL − ${r.start} mL. Each mL equals 1 cm³.`,w`${r.end-r.start} cm³`]
        : ['Volume',w`Record the water levels before (${r.start??'…'} mL) and after submersion (${r.end??'…'} mL).`],
      ready && r.mass!=null ? ['Density', w`ρ = m/V = ${r.mass} g ÷ ${r.end-r.start} cm³`,w`${(r.mass/(r.end-r.start)).toFixed(2)} g/cm³`]
        : ['Density','Divide the recorded mass in g by the displaced volume in cm³ to get g/cm³.']
    ];
  },

  'where-did-mass-go'({closed,progress}) {
    const {produced,escaped,balance} = massBudget(closed,progress);
    return [
      ['Gas produced',w`0.80 g × ${progress}/100`,w`${produced} g`],
      ['Gas outside',closed?'The valve retains all the gas.':'All gas produced escapes.', w`${escaped} g`],
      ['Balance',w`150 g − ${escaped} g`,w`${balance} g`],
      ['Mass check',w`${balance} g + ${escaped} g`,w`${balance+escaped} g`]
    ];
  },

  'leaf-oxygen'({light,slope}) {
    const rate = leafRate(light);
    return [
      ['Production',w`0.12 mg/L/min × ${light} ÷ (50 + ${light})`, w`${rate+.02} mg/L/min`],
      ['Net rate',w`Production − respiration = ${rate+.02} mg/L/min − 0.020 mg/L/min`,w`${rate} mg/L/min`],
      ['After 10 minutes',w`6 mg/L + (${rate} mg/L/min × 10 min)`,w`${6+rate*10} mg/L`],
      ['Fit error',w`Your slope − model slope = ${slope} − (${rate}), in mg/L/min`,w`${slope-rate} mg/L/min`]
    ];
  },

  'sydney-seasons'(s) {
    const d = solarDeclination(s);
    return [-34,34].flatMap(lat=>{
      const {altitude,hours} = seasonReading(lat,d), site = lat<0?'Sydney':'North';
      return [
        [site+' noon',w`90° − |latitude − declination| = 90° − |${lat}° − (${d}°)|`,w`${altitude.toFixed(1)}°`],
        [site+' daylight',w`24 h × arccos(−tan(${lat}°) × tan(${d}°)) ÷ 180°`,w`${hours.toFixed(1)} h`]
      ];
    });
  },

  'classroom-wall'({material,width,inside,outside,hours}) {
    const k = wallMaterials[material][1], power = wallPower(k,width,inside-outside);
    return [
      ['Temperature drop',w`${inside} °C − ${outside} °C. A difference of 1 °C equals 1 K.`, w`${inside-outside} K`],
      ['Thickness',w`${width} cm ÷ (100 cm/m)`,w`${width/100} m`],
      ['Power',w`P = kAΔT/L = ${k} W/(m·K) × 1 m² × ${inside-outside} K ÷ ${width/100} m`,w`${power} W`],
      ['Energy',w`E = Pt = ${power} W × ${hours} h`,w`${power*hours} Wh`]
    ];
  },

  'freshwater-key'({order}) {
    const paths = new Set(bugSpecimens.map(b=>order.map(q=>b.traits[q]).join('')));
    return [
      ['Possible paths',w`Two answers per question give at most 2^${order.length} combinations. Six specimens can occupy at most six paths.`,w`${2**order.length} ${order.length?'combinations':'combination'}`],
      ['Distinct paths', order.length?w`Count each yes/no pattern once (1 means yes). ${[...paths].join(', ')}.`:'All six specimens share one path before you add a question.',w`${paths.size} of 6`]
    ];
  },

  'school-oval-quadrats'({cells,reveal}) {
    const n = cells.length, counts = cells.map(i=>ovalCounts[i]), total = counts.reduce((a,b)=>a+b,0);
    return [
      ['Area sampled',w`${n} × 1 m² ÷ 100 m² × 100%`, w`${n}%`],
      n ? ['Density',w`(${counts.join(' + ')}) plants ÷ ${n} m²`, w`${total/n} plants/m²`]
        : ['Density','Record at least one square before dividing by the sampled area.'],
      n>0 && ['Population estimate',w`(${total} plants ÷ ${n} m²) × 100 m². Round to the nearest whole plant.`,w`${Math.round(100*total/n)} plants`],
      reveal && ['Census','Add the plant counts from all 100 squares.',w`${ovalCounts.reduce((a,b)=>a+b,0)} plants`]
    ];
  },

  'plate-boundary-evidence'(s) {
    const events = sectionEvents(s), dy = s.end-s.start, length = Math.hypot(200,dy);
    const e = sectionPick(s,events);
    const rows = [['Section length', w`√((200 km)² + (${dy} km)²)`,w`${length} km`]];
    if (!e) return [...rows,['Sampling band','No events within 9 km of this section.']];
    const first = events[0], last = events.at(-1), rise = last.depth-first.depth, run = last.along-first.along;
    return [...rows,
      ['Along section', w`Choose the event nearest ${s.pick}% of the section length. Project it onto the line. (200 × ${e.x} + (${dy}) × (${e.y-s.start})) km² ÷ ${length} km`,w`${e.along.toFixed(1)} km`],
      ['Event depth',w`Read the catalogue depth at east ${e.x} km and north ${e.y} km.`,w`${e.depth.toFixed(1)} km`],
      run>0 && ['End-to-end dip',w`arctan(|${last.depth} − ${first.depth}| km ÷ ${run} km). This is the apparent dip between the end events along this section. It may differ from the true dip.`,w`${Math.atan(Math.abs(rise)/run)*180/Math.PI}°`]
    ];
  },

  'lens-image-bench'(s) {
    const {object,screen,image,magnification,sharp} = railReading(s);
    const rows = [
      ['Object distance',w`${s.lens} cm − ${s.object} cm`,w`${object} cm`],
      ['Screen distance',w`${s.screen} cm − ${s.lens} cm`,w`${screen} cm`]
    ];
    if (object===s.focal) return [...rows,['Parallel rays',w`1/v = 1/(${s.focal} cm) − 1/(${object} cm) = 0. There is no finite image distance.`]];
    return [...rows,
      ['Image distance',w`v = fu/(u − f) = ${s.focal} cm × ${object} cm ÷ [(${object} − ${s.focal}) cm]`,w`${image} cm`],
      ['Magnification',w`−v/u = −(${image} cm) ÷ ${object} cm`,w`${magnification}×`],
      ['Image height',w`Height magnitude = 2 cm × |${magnification}|. ${image<0?'Upright virtual image.':sharp?'Inverted and sharp on screen.':s.lens+image>80||s.lens+image<42?'Inverted. The ideal focus is outside the screen’s travel.':'Inverted. Move the screen to focus.'}`,w`${2*Math.abs(magnification)} cm`]
    ];
  },

  'trapped-air'({volume}) {
    const p = airPressure(volume);
    return [
      ['Constant product', 'At 20 °C, P₁V₁ = 100 kPa × 100 mL', '10,000 kPa·mL'],
      ['Pressure',w`P₂ = P₁V₁/V₂ = 10,000 kPa·mL ÷ ${volume} mL`, w`${p.toFixed(1)} kPa`],
      ['Product check',w`(10,000 kPa·mL ÷ ${volume} mL) × ${volume} mL. Use the unrounded pressure.`,w`${p*volume} kPa·mL`]
    ];
  }
};

function rainStep({rain,minutes}, litres) {
  return ['Rain on 1 m²',w`${rain} mm/h × ${minutes} min ÷ (60 min/h). Each mm supplies 1 L on this plot.`,w`${litres} L`];
}
