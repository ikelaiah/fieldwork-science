// Follow the supply leads up to the first loads. Count only currents crossing
// that boundary, so two resistors in series never get added as parallel paths.
function patchSupplyBranches(parts,cell) {
  if (!parts[cell]) return [];
  const supply = new Set([parts[cell].a]);
  for (const socket of supply) {
    for (const p of parts) {
      if (p.open || ['cell','lamp','resistor'].includes(p.kind)) continue;
      if (p.a===socket) supply.add(p.b);
      if (p.b===socket) supply.add(p.a);
    }
  }
  if (supply.has(parts[cell].b)) return [];
  return parts.flatMap((p,i)=>!p.open && i!==cell && supply.has(p.a)!==supply.has(p.b)
    ? [{index:i, sign:supply.has(p.a)?1:-1}] : []);
}

const nswWorking = {
  'seedling-light-trial'({shade, day}) {
    const light = [.25, .5, 1][shade];
    const rows = [1, light].map((f, i) => [
      i ? 'Test leaf area' : 'Reference leaf area',
      w`Start with 12 cm². Multiply by ${leafAreaAt(day,f)/12}, the growth factor e^(0.13/day × ${day} days × ${f}).`,
      w`${workNumber(leafAreaAt(day,f),1)} cm²`
    ]);
    const test = leafAreaAt(day,light);
    rows.push(['Test plant growth', w`Leaf area now − starting area = ${test} cm² − 12 cm²`, w`${(test-12).toFixed(1)} cm²`]);
    return rows;
  },

  'water-phase-window'({heat:q}) {
    const {temp, liquid, phase} = waterPhaseAt(q);
    const heating = q < 2.1 ? w`−10 °C + ${q} kJ ÷ (0.21 kJ/°C)`
      : q < 35.5 ? 'Melting uses 33.4 kJ after the first 2.1 kJ. Temperature stays at 0 °C.'
      : q < 77.3 ? w`0 °C + (${q} − 35.5) kJ ÷ (0.418 kJ/°C)`
      : q < 302.9 ? 'Boiling uses 225.6 kJ after the first 77.3 kJ. Temperature stays at 100 °C.'
      : w`100 °C + (${q} − 302.9) kJ ÷ (0.20 kJ/°C)`;
    return [
      ['Warm the ice', '100 g × 0.0021 kJ/(g·°C) × 10 °C to reach melting', '2.1 kJ'],
      [phase, heating, w`${temp} °C`],
      ['Liquid mass', q < 2.1 || q >= 302.9 ? 'None of the 100 g is liquid.'
        : q < 35.5 ? w`100 g × (${q} − 2.1) kJ ÷ 33.4 kJ`
        : q < 77.3 ? 'All 100 g has melted.'
        : w`100 g × [1 − (${q} − 77.3) kJ ÷ 225.6 kJ]`, w`${liquid*100} g`]
    ];
  },

  'seed-flight'({kind, height, wind, travel}) {
    const speed = seedSpeeds[kind], fall = height/speed, t = fall*travel/100;
    return [
      ['Full flight', w`Height ÷ fall speed = ${height} m ÷ (${speed} m/s)`, w`${fall} s`],
      ['Time so far', w`${fall} s × ${travel}/100`, w`${t} s`],
      ['Height left', w`${height} m − ${speed} m/s × ${t} s`, w`${height-speed*t} m`],
      ['Wind drift', w`Wind speed × time = ${wind} m/s × ${t} s`, w`${wind*t} m`]
    ];
  },

  'dissolving-bench'({substance, volume, mass}) {
    const limit = [.36, 2, 0][substance], capacity = volume*limit, dissolved = Math.min(mass, capacity);
    return [
      ['Capacity', w`Solubility × water volume = ${limit} g/mL × ${volume} mL`, w`${capacity} g`],
      ['Dissolved', w`Take the smaller of ${mass} g added and ${capacity} g capacity.`, w`${dissolved} g`],
      ['Left over', w`${mass} g − ${dissolved} g`, w`${mass-dissolved} g`]
    ];
  },

  'pulse-recovery'({active, elapsed, pace}) {
    const t = Math.min(elapsed,active), rest = elapsed-t;
    const effort = (1-Math.exp(-t/.85))*Math.exp(-rest/1.35);
    const pulse = [22,48,76][pace], breaths = [6,14,23][pace];
    return [
      ['Activity factor', w`Exercise builds up and recovery lowers the effect. (1 − exp(−${t} min / 0.85 min)) × exp(−${rest} min / 1.35 min)`, w`${effort}`],
      ['Heart rate', w`80 beats/min + ${pulse} beats/min × ${effort}`, w`${Math.round(80+pulse*effort)} beats/min`],
      ['Breathing rate', w`18 breaths/min + ${breaths} breaths/min × ${effort}`, w`${Math.round(18+breaths*effort)} breaths/min`]
    ];
  },

  'moon-phases'({day}) {
    const angle = moonAngle(day);
    return [
      ['Cycle angle', w`360° × (${day} days modulo ${lunarMonth} days) ÷ ${lunarMonth} days`, w`${angle*180/Math.PI}°`],
      ['Lit disc', w`[1 − cos(${angle*180/Math.PI}°)] ÷ 2 × 100%`, w`${Math.round(50*(1-Math.cos(angle)))}%`]
    ];
  },

  'forces-and-motion'({right, left, mass, speed, time}) {
    const net = right-left;
    return [
      ['Net force', w`Right is positive. F = ${right} N − ${left} N`, w`${net} N`],
      ['Acceleration', w`a = F/m = ${net} N ÷ ${mass} kg`, w`${net/mass} m/s²`],
      ...motionWorking(speed,net/mass,time)
    ];
  },

  'separate-a-mixture'({poured, saltCollected, waterMl}) {
    return [
      ['Starting solids', w`8 g sand + 4 g salt. The apparatus currently holds ${waterMl} mL of water.`, '12 g'],
      ['Sand on paper', w`8 g × ${100*poured}% transferred`, w`${8*poured} g`],
      ['Salt collected', w`4 g initial salt − ${saltCollected?0:4} g still to recover`, saltCollected?'4 g':'0 g']
    ];
  },

  'pendulum-data-lab'({length, matching}) {
    const period = swingPeriod(length), n = matching.length;
    const high = Math.max(...matching), low = Math.min(...matching);
    return [
      ['Period', w`T = 2π√(L/g) = 2π√[${length} m ÷ (9.81 m/s²)]`, w`${period.toFixed(2)} s`],
      ['Five swings', w`5 × ${period} s. Divide a timed trial by 5 to get its period.`, w`${period*5} s`],
      n ? ['Mean period', w`(${matching.join(' + ')}) s ÷ ${n}`, w`${displayMean(matching).toFixed(2)} s`]
        : ['Trial mean', 'Time five swings at this length to start a set of measurements.'],
      n > 1 && ['Range', w`Longest − shortest = ${high} s − ${low} s`, w`${high-low} s`]
    ];
  },

  'breathing-and-blood-flow'({exercise}) {
    return [exercise?28:12, exercise?130:70].map((rate,i) => [
      i?'Time per beat':'Time per breath',
      w`${exercise?'Exercise':'Rest'} model. 60 s/min ÷ (${rate} ${i?'beats':'breaths'}/min)`, w`${60/rate} s`
    ]);
  },

  'first-18-elements'({element, mass}) {
    const count=(n,particle)=>n+' '+particle+(n===1?'':'s');
    return [
      ['Protons',w`${elements[element-1][1]}-${mass} has atomic number ${element}.`,count(element,'proton')],
      ['Neutrons', w`Mass number − proton count = ${mass} − ${element}`,count(mass-element,'neutron')],
      ['Neutral atom', w`Electron count equals proton count. Add the shell populations from the inside out. ${shellCounts(element).join(' + ')} = ${element}.`,count(element,'electron')]
    ];
  },

  'circuits-lab'(s) {
    if (s.rewiring) return [['Changing connections', 'Wait for the wiring to settle before taking a reading.']];
    const series = s.mode === 'series', r = series ? 2*lampResistance : lampResistance/2;
    const {totalCurrent, lampVoltage, lampPower, potentials, measuredVoltage} = circuitReadings(s);
    const lampCurrent = lampVoltage/lampResistance, power = 2*lampPower;
    const [red,black] = s.terminals;
    return [
      ['Lamp network', series?w`Series. R = ${lampResistance} Ω + ${lampResistance} Ω`:w`Parallel. Two equal branches give R = ${lampResistance} Ω ÷ 2.`, w`${r} Ω`],
      ['Supply current', s.closed?w`I = V/R = ${s.voltage} V ÷ ${r} Ω`:w`Open switch at ${s.voltage} V. No complete path.`, w`${totalCurrent.toFixed(2)} A`],
      ['Lamp voltage', !s.closed ? 'The open switch disconnects the lamps.' : series
        ? w`Equal lamps share the supply voltage equally. ${s.voltage} V ÷ 2.`
        : w`Both lamps connect across the same ${s.voltage} V supply. Each gets the full voltage.`, w`${lampVoltage} V`],
      ['Current per lamp',w`I = V/R = ${lampVoltage} V ÷ ${lampResistance} Ω. ${series?'The same current passes through both lamps.':'Add the two branch currents to check the supply current.'}`,w`${lampCurrent} A`],
      ['Lamp power', w`P = V²/R = (${lampVoltage} V)² ÷ ${lampResistance} Ω`, w`${lampPower.toFixed(2)} W`],
      ['Both lamps',w`Total power = 2 × ${lampPower} W. Check with the supply. P = VI = ${s.voltage} V × ${totalCurrent} A.`,w`${power} W`],
      ['Energy in one hour',w`Keep the switch ${s.closed?'closed':'open'}. E = Pt = ${power} W × 1 h. In joules, ${power} W × 3600 s = ${power*3600} J.`,w`${power} Wh`],
      !s.moving && ['Probe voltage', w`${circuitContacts[red]} minus ${circuitContacts[black]} = ${potentials[red]} V − ${potentials[black]} V`, w`${measuredVoltage} V`]
    ];
  },

  'circuit-builder'({parts, result, cell, selected, tool, probes}) {
    const rows = [['Circuit model', 'Balance current into and out of each socket. Use 0.2 Ω inside the battery and 0.01 Ω per closed lead, switch, ammeter or fuse.']];
    const {volts,amps} = result;
    const branches = patchSupplyBranches(parts,cell);
    for (const i of new Set([cell,...branches.map(b=>b.index),selected])) {
      const p = parts[i];
      if (!p) continue;
      const label = w`${patchParts[p.kind]} ${patchName(p.a)}–${patchName(p.b)}`;
      rows.push([label, p.open?'Open path. No current flows.':
        w`|(${volts[p.a]} V) − (${volts[p.b]} V)${p.kind==='cell'?w` − ${p.value} V`:''}| ÷ ${patchResistance(p)} Ω`,
        w`${Math.abs(amps[i]).toFixed(2)} A`]);
    }
    if (branches.length) {
      const currents = branches.map(({index,sign})=>sign*amps[index]);
      const sum = currents.reduce((a,b)=>a+b,0);
      rows.push(['Branch total',w`Add the currents leaving the supply through the first loads. ${currents.map(i=>w`${i} A`).join(' + ')}. Compare with ${Math.abs(amps[cell])} A at the battery.`,w`${sum} A`]);
    }
    if (!parts.length) rows.push(['Start a circuit','Add a battery and a load, then join the return path.']);
    if (probes.length===2 && ['volts','ohms'].includes(tool)) {
      const [a,b] = probes, reading = patchMeter(parts,result,tool,probes);
      const method = tool==='volts' ? w`Red − black = (${volts[a]} V) − (${volts[b]} V)`
        : 'For an unpowered path, divide the voltage difference in the 1 A test by 1 A.';
      rows.push([w`${patchName(a)} to ${patchName(b)}`, /[VΩ]$/.test(reading)?method:'A reading needs a connected path and the correct meter mode.', reading]);
    }
    return rows;
  },

  'immune-memory'({day, memory, selected}) {
    const delay = memory?1:4, scale = memory?6:10, t = Math.max(0,day-delay)/scale;
    return [
      [memory?'Repeat exposure':'First exposure', w`Elapsed time factor r = max(0, ${day} days − ${delay} days) ÷ ${scale} days`, w`${t}`],
      ['Relative response', w`${memory?87:42} × ${t}² × exp(2 − 2 × ${t})`, w`${Math.round(responseLevel(day,selected))} / 100`]
    ];
  },

  'greenhouse-effect'({absorption:a}) {
    const {surfaceRadiation:r,surfaceTemperature,direct,atmospheric} = energyBalance(a);
    return [
      ['Absorbed sunlight', '1361 W/m² ÷ 4 × 0.70', w`${absorbedSolar} W/m²`],
      ['Surface emission', w`${absorbedSolar} W/m² ÷ (1 − ${a} ÷ 2) for ${100*a}% absorption`, w`${r} W/m²`],
      ['Surface temperature', w`Fourth root of (${r} W/m² ÷ (5.670374419 × 10⁻⁸ W/(m²·K⁴))) gives ${surfaceTemperature+273.15} K. Subtract 273.15.`, w`${surfaceTemperature.toFixed(1)} °C`],
      ['Infrared to space', w`Direct + atmospheric = (1 − ${a}) × ${r} + ${a} × ${r} ÷ 2, in W/m²`, w`${direct+atmospheric} W/m²`]
    ];
  },

  'rainfall-evidence'({points}) {
    const n = points.length, start = points[0][0], mid = start+(n-1)/2;
    const sum = points.reduce((s,[,y])=>s+y,0);
    const cross = points.reduce((s,[x,y])=>s+(x-mid)*(y-sum/n),0);
    const squares = points.reduce((s,[x])=>s+(x-mid)**2,0);
    return [
      [w`${start}–${points.at(-1)[0]}`, w`Annual totals (mm) in year order. ${points.map(p=>p[1]).join(', ')}`, w`${sum} mm`],
      ['Annual mean', w`${sum} mm ÷ ${n} readings`, w`${sum/n} mm`],
      ['Trend per year', w`Subtract ${mid} from each year and ${sum/n} mm from each reading. Slope = Σ(Δyear × Δrain) ÷ Σ(Δyear²) = ${cross} mm·yr ÷ ${squares} yr²`, w`${cross/squares} mm/yr`],
      ['Per decade', w`${cross/squares} mm/yr × 10 yr/decade`, w`${(10*cross/squares).toFixed(1)} mm/decade`]
    ];
  },

  'reaction-rates'({temperature, crushed, elapsed}) {
    const k = rateConstant(temperature,crushed);
    return [
      ['Rate constant', w`0.044 s⁻¹ × 1.55^((${temperature} °C − 20 °C) / 10 °C) × ${crushed?2.15:1} (${crushed?'crushed':'intact'})`, w`${k} s⁻¹`],
      ['Initial rate', w`k × final volume = ${k} s⁻¹ × ${reactionLimit} mL`, w`${(k*reactionLimit).toFixed(1)} mL/s`],
      ['Gas produced', w`${reactionLimit} mL × [1 − exp(−${k} s⁻¹ × ${elapsed} s)]`, w`${gasVolume(k,elapsed).toFixed(1)} mL`]
    ];
  },

  'ripple-tank'({v, f, measuring, a, b}) {
    return [
      ['Predicted wavelength', w`λ = v/f = ${v} cm/s ÷ ${f} Hz, where 1 Hz = 1/s`, w`${(v/f).toFixed(2)} cm`],
      measuring && ['Marker spacing', w`|${a} cm − ${b} cm|`, w`${Math.abs(a-b).toFixed(2)} cm`]
    ];
  },

  'natural-selection'({generation, history, rates}) {
    const p = history.at(-1), pale = (1-p)**2;
    const survival = (1-pale)*rates.dark + pale*rates.light;
    return [
      [w`Generation ${generation}`, w`Dark allele frequency p, starting at ${initialDarkAllele}. Each generation uses its own habitat.`, w`${p}`],
      ['Pale moths', w`Two pale alleles. (1 − ${p})² × 100%`, w`${(100*pale).toFixed(1)}%`],
      ['Dark moths', w`(1 − ${pale}) × 100%`, w`${(100*(1-pale)).toFixed(1)}%`],
      ['Mean survival', w`${1-pale} × ${rates.dark} + ${pale} × ${rates.light} on the selected bark`, w`${survival}`],
      ['Next generation', w`All copies of the dominant allele occur in dark moths. Multiply their starting allele frequency by dark survival and divide by mean survival. Predicted p = ${p} × ${rates.dark} ÷ ${survival}`, w`${p*rates.dark/survival}`]
    ];
  },

  'osmosis'({outside, progress}) {
    const equilibrium = cellInitialConcentration/outside, f = (1-Math.exp(-5*progress))/(1-Math.exp(-5));
    return [
      ['Equilibrium ratio', w`Initial inside ÷ outside = ${cellInitialConcentration} mOsm/L ÷ ${outside} mOsm/L`, w`${equilibrium}`],
      ['Progress factor', w`[1 − exp(−5 × ${progress})] ÷ [1 − exp(−5)]`, w`${f}`],
      ['Cell volume', w`[1 + (${equilibrium} − 1) × ${f}] × 100% of starting volume`, w`${(100*cellVolumeRatio(outside,progress)).toFixed(0)}%`]
    ];
  },

  'trolley-collisions'(s) {
    const {massA:a,massB:b,velocityA:u,velocityB:v} = s;
    const {beforeP,afterP,beforeK,afterK,afterA,afterB} = collisionResult(s);
    const totals = (when,x,y,p,k) => [
      ['Momentum '+when, w`Σmv = ${a} kg × (${x} m/s) + ${b} kg × (${y} m/s)`, w`${p} kg·m/s`],
      ['Energy '+when, w`½Σmv² = ½ × [${a} kg × (${x} m/s)² + ${b} kg × (${y} m/s)²]`, w`${k.toFixed(2)} J`]
    ];
    const relative = s.mode==='elastic'?u-v:0;
    return [
      ...totals('before',u,v,beforeP,beforeK),
      ...(!s.after ? [['After impact','Run the collision to check the final momentum and energy.']] : [
        ['Separation speed', s.mode==='elastic'?w`Elastic rebound. ${u} m/s − (${v} m/s)`:'The trolleys stick together.', w`${relative} m/s`],
        ['Final velocity A', w`(${beforeP} kg·m/s − ${b} kg × ${relative} m/s) ÷ ${a+b} kg`, w`${afterA} m/s`],
        ['Final velocity B', w`${afterA} m/s + ${relative} m/s`, w`${afterB} m/s`],
        ...totals('after',afterA,afterB,afterP,afterK)
      ])
    ];
  },

  'limiting-reagent'({a,b,mixed}) {
    const r = reagentYield(a,b);
    return [
      ['Calcium ions', w`n = cV = 0.10 mmol/mL × ${a} mL`, w`${r.calcium} mmol`],
      ['Carbonate ions', w`0.10 mmol/mL × ${b} mL`, w`${r.carbonate} mmol`],
      mixed ? ['1:1 reaction', w`Use the smaller amount. ${r.limiting}.`, w`${r.product} mmol`]
        : ['Next step','Mix the solutions to check the limiting reagent and yield.'],
      mixed && ['Calcium carbonate', w`m = nM = ${r.product} mmol × 0.10009 g/mmol`, w`${r.mass.toFixed(3)} g`]
    ];
  },

  'seismic-waves'({degrees:d}) {
    const {p,s,phase} = seismicArrivals(d);
    if (phase==='shadow') return [['Shadow zone', w`103° < ${d}° < 142°. The model gives no direct P or S arrival here.`]];
    if (phase==='core') return [['Core P wave', w`19.6 min + (${d}° − 142°) × 0.014 min/°. No direct S wave.`, w`${p.toFixed(1)} min`]];
    const i = Math.max(1,mantleTravel.findIndex(([angle])=>angle>=d));
    const [lo,a,b] = mantleTravel[i-1], [hi,c,e] = mantleTravel[i], fraction = (d-lo)/(hi-lo);
    return [
      ['Table fraction', w`(${d}° − ${lo}°) ÷ (${hi}° − ${lo}°)`, w`${fraction}`],
      ['P arrival', w`${a} min + ${fraction} × (${c} − ${a}) min`, w`${p.toFixed(1)} min`],
      ['S arrival', w`${b} min + ${fraction} × (${e} − ${b}) min`, w`${s.toFixed(1)} min`]
    ];
  },

  'cooling-models'({at, observed, revealed}) {
    const data = coolingReadings.slice(0,5);
    const line = linearFit(data), log = linearFit(data.map(([t,y])=>[t,Math.log(y-coolingRoom)]));
    const {linear,curve} = coolingModels();
    return [
      ['Fit the models', w`At 0, 5, 10, 15 and 20 min use ${data.map(p=>p[1]).join(', ')} °C. Fit a straight line to temperature, then to ln((temperature − 22 °C) / 1 °C).`],
      ['Linear prediction', w`${line.predict(0)} °C + (${line.slope} °C/min × ${at} min)`, w`${linear(at).toFixed(1)} °C`],
      ['Exponential prediction', w`22 °C + 1 °C × exp(${log.predict(0)} + (${log.slope} /min × ${at} min))`, w`${curve(at).toFixed(1)} °C`],
      revealed && ['Absolute errors', w`Linear |(${linear(at)}) − ${observed}| °C and exponential |${curve(at)} − ${observed}| °C. Use the predictions before rounding to tenths.`, w`${Math.abs(linear(at)-observed)} °C and ${Math.abs(curve(at)-observed)} °C`]
    ];
  },

  'pea-inheritance'({first, second, outcomes, sample}) {
    const n = outcomes.filter(roundSeed).length;
    return [
      ['Possible seeds', w`${first} × ${second} gives four equally likely combinations. ${outcomes.join(', ')}.`],
      ['Expected round', w`${n} ÷ 4 × 100%`, w`${25*n}%`],
      ['Expected wrinkled', w`100% − ${25*n}%`, w`${100-25*n}%`],
      sample && ['Observed round', w`${sample.round} round seeds ÷ ${sample.n} seeds × 100%`, w`${100*sample.round/sample.n}%`]
    ];
  },

  'ac-generator'({turns,field,rotation,angle}) {
    const {flux,peak,emf} = generatorReadings(turns,field,rotation,angle);
    return [
      ['Angular speed', w`ω = 2πf = 2π × ${rotation} Hz`, w`${2*Math.PI*rotation} rad/s`],
      ['Flux per turn', w`BA cos θ = ${field} T × ${generatorArea} m² × cos(${angle}°) × 1000 mWb/Wb`, w`${workNumber(flux*1000,2)} mWb`],
      ['Peak emf', w`NBAω = ${turns} × ${field} T × ${generatorArea} m² × ${2*Math.PI*rotation} rad/s`, w`${peak.toFixed(2)} V`],
      ['Induced emf', w`${peak} V × sin(${angle}°)`, w`${workNumber(emf,2)} V`]
    ];
  },

  'acid-base-titration'({a,v,ph,mystery,endpoint}) {
    const base = titrantMolarity*v;
    const rows = [['Base added', w`${titrantMolarity} mmol/mL × ${v} mL`, w`${base} mmol`]];
    if (mystery && endpoint===null) return [...rows,
      ['Unknown acid', w`At the endpoint, divide the base amount in mmol by ${acidVolume} mL of acid. Mark the endpoint to compare concentrations.`],
      ['Hydrogen ions', w`Use the displayed pH. [H⁺] = 10^(−${ph.toFixed(2)}) mol/L`, w`${scientificValue(10**-Number(ph.toFixed(2)),3)} mol/L`]
    ];
    const acid = acidVolume*a, net = (acid-base)/(acidVolume+v);
    return [...rows,
      mystery && ['Endpoint estimate', w`0.10 mol/L × ${endpoint} mL ÷ ${acidVolume} mL`, w`${titrantMolarity*endpoint/acidVolume} mol/L`],
      ['Acid amount', w`${a} mmol/mL × ${acidVolume} mL`, w`${acid} mmol`],
      ['Equivalence volume', w`${acid} mmol ÷ 0.10 mmol/mL`, w`${acid/titrantMolarity} mL`],
      ['Net concentration', w`C = (${acid} − ${base}) mmol ÷ ${acidVolume+v} mL`, w`${net} mol/L`],
      ['Water equilibrium', w`Use concentrations in mol/L at 25 °C. From [H⁺] − [OH⁻] = C and [H⁺][OH⁻] = 10⁻¹⁴, set D = √(C² + 4 × 10⁻¹⁴). ${net<0?'With excess base use [H⁺] = 2 × 10⁻¹⁴ ÷ (D − C) to avoid subtracting nearly equal numbers.':'Use [H⁺] = (C + D) ÷ 2.'}`, w`${scientificValue(10**-ph,4)} mol/L`],
      ['pH', w`−log₁₀([H⁺] ÷ (1 mol/L)) ≈ −log₁₀(${scientificValue(10**-ph,4)})`, ph.toFixed(2)]
    ];
  },

  'tsunami-shoaling'({depth,minutes}) {
    const {speed,wavelength,height} = shoalingReadings(depth,minutes);
    return [
      ['Wave speed', w`√(gh) = √(9.81 m/s² × ${depth} m) = ${speed/3.6} m/s. Multiply by 3.6 to convert to km/h.`, w`${speed.toFixed(0)} km/h`],
      ['Wavelength', w`λ = vT = ${speed} km/h × ${minutes} min ÷ (60 min/h)`, w`${wavelength.toFixed(1)} km`],
      ['Wave height', w`${offshoreHeight} m × (${offshoreDepth} m ÷ ${depth} m)^(1/4)`, w`${height.toFixed(2)} m`]
    ];
  },

  'fair-trial'({design,result}) {
    const a = displayMean(result.treatment), b = displayMean(result.control);
    return [
      ['Trial design', w`${design.allocation==='random'?'Random allocation':'Higher ability first'}. Model effect ${design.effect} pts + label effect ${design.labels==='blinded'?0:4} pts.`],
      ...[result.treatment,result.control].map((group,i)=>[i?'Comparison':'Focus drink',
        w`Total score ÷ group size = ${group.reduce((x,y)=>x+y,0)} pts ÷ ${group.length}`, w`${displayMean(group)} pts`]),
      ['Observed difference', w`${a} pts − ${b} pts`, w`${(a-b).toFixed(1)} pts`]
    ];
  },

  'confidence-intervals'({n,confidence,last,inspected=last,selected,passed,count}) {
    const t = intervalCritical[n][confidence];
    const rows = [[w`${confidence}% interval`, w`Use mean ± t × sample standard deviation ÷ √${n}. For ${n-1} degrees of freedom, t = ${intervalCritical[n][confidence].toFixed(6)}. Check coverage before rounding the endpoints.`]];
    if (!last) return [...rows,['Take a sample','Draw a sample to calculate its interval and check coverage.']];
    const bounds = v => w`${v.low}–${v.high} cm`;
    const verdict = v => w`The unrounded interval ${v.low<=referenceMean && referenceMean<=v.high?'includes':'misses'} ${referenceMean} cm.`;
    return [...rows,
      inspected!==last && [w`Sample ${selected+1}`, w`${inspected.mean} cm ± ${t.toFixed(6)} × ${inspected.sd} cm ÷ √${n}. ${verdict(inspected)}`, bounds(inspected)],
      ['Latest margin', w`${t.toFixed(6)} × ${last.sd} cm ÷ √${n}`, w`${last.high-last.mean} cm`],
      ['Latest interval', w`${last.mean} cm ± ${last.high-last.mean} cm. ${verdict(last)}`, bounds(last)],
      ['Coverage', w`${passed} intervals containing ${referenceMean} cm ÷ ${count} intervals × 100%`, w`${(passed/count*100).toFixed(1)}%`]
    ];
  }
};
