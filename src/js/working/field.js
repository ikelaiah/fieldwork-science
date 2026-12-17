const fieldWorking = {
  'unit-crossing'({kind,reverse,v}) {
    const [,a,b,m,n,rule] = conversions[kind];
    const [from,to,x,y] = reverse?[b,a,n,m]:[a,b,m,n];
    return [
      ['Unit conversion', rule],
      ['Convert', w`${v} ${from} × (${String(x)} ${to}) ÷ (${String(y)} ${from})`,w`${v*x/y} ${to}`],
      ['Reverse check', w`Use the unrounded result. (${v} × ${String(x)} ÷ ${String(y)}) ${to} × (${String(y)} ${from}) ÷ (${String(x)} ${to})`,w`${v} ${from}`]
    ];
  },

  'pond-watch'(s) {
    const {t,oxygen} = pondAt(s,s.hour);
    const sat = 14.62-.3898*t+.00697*t*t-.0000589*t**3;
    return [
      ['Temperature',w`T = ${s.temp} °C + 2.3 °C × cos(2π × (${s.hour} − 15) / 24), in radians`,w`${t} °C`],
      ['Saturation',w`With T in °C, use 14.62 − 0.3898T + 0.00697T² − 0.0000589T³.`,w`${sat} mg/L`],
      ['Dissolved oxygen', w`${sat} − 0.7 − 0.32 × ${s.load} + (1.15 + 0.19 × ${s.load}) × cos(2π × (${s.hour} − 16) / 24). Minimum 0.3 mg/L.`,w`${oxygen.toFixed(1)} mg/L`],
      ['Stress indicator','Use the probe reading rounded to 0.1 mg/L. Below 3 mg/L is high. From 3 to below 5 mg/L is elevated. At least 5 mg/L is low.',pondStress(oxygen)]
    ];
  },

  'shadow-alignment'(s) {
    const {offset,miss}=s;
    const {r,d,area,coverage}=eclipseReading(s);
    const rows = [
      ['Relative separation',w`Use radii 1 and ${r}. Centre distance d = √((${offset})² + (${miss})²)`,w`${d} radii`]
    ];
    if (!area) rows.push(['No overlap',w`Distance is at least the sum of the radii, ${1+r}.`,'0 square units']);
    else if (d<=Math.abs(1-r)+1e-12) rows.push(['Smaller disc inside',w`Area = π × ${Math.min(1,r)}²`, w`${area} square units`]);
    else {
      const a = Math.acos((d*d+1-r*r)/(2*d)), b = Math.acos((d*d+r*r-1)/(2*d*r));
      rows.push(
        ['Half angles',w`For r = ${r}, α = acos((d² + 1 − r²)/(2d)), β = acos((d² + r² − 1)/(2dr)).`,w`${a} rad, ${b} rad`],
        ['Overlap area',w`Add two circular segments. (α − sin(2α)/2) + ${r}² × (β − sin(2β)/2)`,w`${area} square units`]
      );
    }
    return [...rows,['Coverage',w`Overlap ÷ target area = ${area} ÷ π × 100%`,coverage]];
  },

  'reserve-network'(s) {
    const prior = s.previous || s;
    const {grass:g,deer:d,wolves:p} = prior;
    const next = {...s};
    if (!s.previous) reserveSeason(next);
    const prefix = s.previous ? '' : 'Next ';
    return [
      [w`Season ${next.year-1} → ${next.year}`,w`Start with ${g} vegetation, ${d} grazers and ${p} predators (unitless indices). Keep vegetation between 1 and 100 and populations at or above zero. ${s.previous?'These results use the last applied settings.':'Advance one season to check this prediction.'}`],
      [prefix+'vegetation index',w`min(100, max(1, ${g} + 0.44 × ${g} × (1 − ${g}/110) − 0.12 × ${d} + ${prior.restore?3:0}))`,w`${next.grass}`],
      [prefix+'grazer index',w`max(0, ${d} + ${d} × (0.25 × ${g}/65 − 0.11 − 0.026 × ${p}) − ${prior.removal})`,w`${next.deer}`],
      [prefix+'predator index',w`${p} + ${p} × (0.011 × ${d} − 0.19)`,w`${next.wolves}`]
    ];
  },

  'orbit-release'({body,v}) {
    const radius = body?1737.4:6371, mu = body?4902.8:398600.44, r = radius+120;
    const q = r*v*v/mu, peri = r*q/(1+Math.abs(q-1));
    return [
      ['Orbital radius',w`${radius} km + 120 km`,w`${r} km`],
      ['Circular speed',w`√(μ/r) = √(${mu} km³/s² ÷ ${r} km)`,w`${Math.sqrt(mu/r).toFixed(2)} km/s`],
      ['Escape speed',w`√(2μ/r) = √(2 × ${mu} km³/s² ÷ ${r} km). The first slider setting at or above this threshold is ${Math.ceil(100*Math.sqrt(2*mu/r))/100} km/s.`,w`${Math.sqrt(2*mu/r).toFixed(4)} km/s`],
      ['Orbit shape',w`q = rv²/μ = ${r} km × (${v} km/s)² ÷ (${mu} km³/s²). The eccentricity is |q − 1|.`,w`${workNumber(q,10)}`],
      ['Ideal periapsis',w`Ignoring the surface, rq/(1 + |q − 1|) = ${r} km × ${workNumber(q,10)} ÷ (1 + ${workNumber(Math.abs(q-1),10)}).`,w`${peri} km`],
      ['Closest radius',peri<radius?w`The ideal orbit intersects the body. The path ends at the surface, ${radius} km from the centre.`:w`The ideal periapsis clears the surface at radius ${radius} km.`,w`${Math.max(radius,peri)} km`]
    ];
  },

  'quake-headstart'({station,town,lag}) {
    const detector = station/6, alert = detector+lag, arrival = town/3.5;
    return [
      ['Detector P wave',w`Distance ÷ speed = ${station} km ÷ (6 km/s)`,w`${detector} s`],
      ['Alert issued',w`${detector} s + ${lag} s`,w`${alert} s`],
      ['Town S wave',w`${town} km ÷ (3.5 km/s)`,w`${arrival} s`],
      ['Warning margin',w`${arrival} s − ${alert} s. A negative value means the alert arrives late.`,w`${arrival-alert} s`]
    ];
  },

  'padding-drop'({m,v,d}) {
    const energy = .5*m*v*v;
    return [
      ['Kinetic energy',w`½mv² = ½ × ${m} kg × (${v} m/s)²`,w`${energy} J`],
      ['Stopping distance',w`${d} mm ÷ (1000 mm/m)`,w`${d/1000} m`],
      ['Average force',w`Work ÷ distance = ${energy} J ÷ ${d/1000} m`,w`${(energy/(d/1000)).toFixed(0)} N`],
      ['Stopping time',w`2d/v = 2 × ${d/1000} m ÷ (${v} m/s) × 1000 ms/s`,w`${(2*d/v).toFixed(1)} ms`]
    ];
  },

  'habitat-gases'(s) {
    const {production,demand,respiration} = habitatRates(s,s.hour);
    const light = Math.max(0,Math.sin((s.hour-6)*Math.PI/12))*s.light;
    const net = production-respiration;
    return [
      ['Available light',w`At hour ${s.hour}, use ${s.light} × max(0, sin((${s.hour} − 6) × π/12)), in radians.`,w`${light}`],
      ['Production',w`0.065 × ${s.plants} × ${light} units/h`,w`${production} units/h`],
      ['Respiration',w`Demand = (0.017 × ${s.plants} + 0.031 × ${s.animals}) = ${demand} units/h. Oxygen use is limited to the ${s.oxygen+production} units available this hour.`,w`${respiration} units/h`],
      ['Hourly change',w`${production} units/h − ${respiration} units/h`,w`${net} units/h`],
      ['Next hour',w`After ${s.elapsed} h the store is ${s.oxygen} units. Add (${net} units/h × 1 h), with a minimum of 0.`,w`${Math.max(0,s.oxygen+net)} units`]
    ];
  },

  'stellar-fingerprint'({kind,v,temp}) {
    const line = spectralLines[kind][0];
    return [
      ['Fractional shift',w`v/c = (${v} km/s) ÷ (299792.458 km/s)`,w`${workNumber(v/299792.458,9)}`],
      ['First observed line',w`λ = λ₀(1 + v/c) = ${line} nm × (1 + (${v} ÷ 299792.458))`,w`${(line*(1+v/299792.458)).toFixed(1)} nm`],
      ['Peak wavelength',w`In the star’s rest frame, 2,897,772 nm·K ÷ ${temp} K`,w`${Math.round(2897772/temp)} nm`]
    ];
  },

  'seedling-window'({a,b,light,day,seeds}) {
    const p = [0,.5,1], n = seeds.filter(Boolean).length;
    return [
      ['Expected purple',w`Subtract the probability of inheriting a recessive allele from each parent from 1. (1 − ${p[a]} × ${p[b]}) × 100%`,w`${100*purpleChance(a,b)}%`],
      ['Height',w`18 cm × ${light} × [1 − exp(−${day} days / 12 days)]`,w`${(18*light*(1-Math.exp(-day/12))).toFixed(1)} cm`],
      day>=3 && ['Observed purple',w`${n} purple seedlings ÷ 18 seedlings × 100%`,w`${100*n/18}%`]
    ];
  },

  'parent-detective'({results,guess}) {
    const n = results.length, purple = results.filter(Boolean).length, p = purpleChance(guess,2);
    return [
      ['Test cross',w`${alleleLabels[guess]} × ${alleleLabels[2]}. ${p*4} of the 4 equally likely allele pairs give purple offspring.`,w`${100*p}%`],
      ['Five purple in a row', w`Given the proposed cross, multiply the probabilities for five independent offspring. (${p})⁵ × 100%. This is not the probability that the parent has that genotype.`,w`${p**5*100}%`],
      n ? ['Observed purple',w`${purple} purple out of ${n} offspring. ${n} − ${purple} = ${n-purple} green. Purple share = ${purple} ÷ ${n} × 100%.`,w`${purple/n*100}%`]
        : ['Observed purple','Grow offspring to compare the observed fraction with your hypothesis.']
    ];
  },

  'coastal-carbon'({ppm,alk}) {
    const {ph,carbonate,bicarbonate} = carbonWater(ppm,alk), h = 10**-ph;
    return [
      ['Dissolved CO₂',w`At 1 atm total pressure, D = 0.034 mol/(L·atm) × (${ppm} ÷ 1,000,000) atm`,w`${scientificValue(.034*ppm/1e6,4)} mol/L`],
      ['Hydrogen ions',w`Use H = 10^(−pH) in mol/L. Start at pH 6 and 10. At each midpoint calculate alkalinity A = 10⁻⁶D/H + 2 × 10⁻⁶ × 10^(−9.1)D/H² + 10⁻¹⁴/H − H. If A is below ${alk/1000} eq/L, raise the lower pH bound to the midpoint. Otherwise lower the upper bound. Repeat until the bounds agree to the required precision.`,w`${scientificValue(h,7)} mol/L`],
      ['pH',w`−log₁₀(${scientificValue(h,7)})`,ph.toFixed(2)],
      ['Bicarbonate',w`10⁻⁶ × D ÷ H × 10⁶ µmol/mol`,w`${bicarbonate.toFixed(0)} µmol/L`],
      ['Carbonate',w`10⁻⁶ × 10^(−9.1) × D ÷ H² × 10⁶ µmol/mol`,w`${carbonate.toFixed(1)} µmol/L`],
      ['Saturation Ω',w`0.0103 mol/L × (${carbonate} × 10⁻⁶ mol/L) ÷ (6.5 × 10⁻⁷ mol²/L²)`,w`${(.0103*carbonate*1e-6/6.5e-7).toFixed(2)}`]
    ];
  },

  'circuit-service'(s) {
    if (s.rewiring) return [['Changing connections','Wait for the new wiring to settle.']];
    const {a,b,source,wiring,closed} = s;
    const trial = {...s};
    const {current,resistance,va,vb,prospective:demand} = circuitNet(trial);
    const ia = va/a, ib = vb/b;
    return [
      ['Resistance', wiring?w`Parallel. R = R₁R₂/(R₁ + R₂) = (${a} Ω × ${b} Ω) ÷ (${a} Ω + ${b} Ω)`:w`Series. ${a} Ω + ${b} Ω`,w`${resistance} Ω`],
      ['Current demand',w`With a complete path, I = V/R = ${source} V ÷ ${resistance} Ω. This ${demand>s.limit?'exceeds':'is within'} the ${s.limit} A fuse rating.`,w`${demand} A`],
      ['Supply current',!closed?'The switch is open.':trial.blown?'The blown fuse opens the path.':'The switch is closed and the intact fuse carries the demand.',w`${current} A`],
      ...[va,vb].map((v,i)=>[i?'Load B':'Load A',wiring
        ? w`Each branch has ${v} V across it. I = V/R = ${v} V ÷ ${i?b:a} Ω.`
        : w`Both loads carry ${current} A. V = IR = ${current} A × ${i?b:a} Ω.`,
        wiring?w`${i?ib:ia} A`:w`${v} V`]),
      wiring && ['Branch total',w`I = I₁ + I₂ = ${ia} A + ${ib} A`,w`${ia+ib} A`],
      closed && ['Fuse voltage',w`Supply − network = ${source} V − ${wiring?va:va+vb} V`,w`${trial.blown?source:0} V`],
      ['Load power',w`P = V₁I₁ + V₂I₂ = ${va} V × ${ia} A + ${vb} V × ${ib} A`,w`${va*ia+vb*ib} W`]
    ];
  },

  'trait-plots'(s) {
    const weed = 1-.35*s.weed/100*(s.spray ? .12 : 1);
    const rows = [['Weed factor',w`1 − 0.35 × ${s.weed}/100 × ${s.spray ? .12 : 1}`,w`${weed}`]];
    const yields = [false,true].map(modified=>{
      const insect = modified && !s.trait ? .18 : 1;
      const crop = s.spray?(modified && s.trait ? .98 : .55):1;
      const value = 100*(1-.52*s.pest/100*insect)*weed*crop;
      rows.push([modified?'Trait yield':'Control yield',w`100 × (1 − 0.52 × ${s.pest}/100 × ${insect}) × ${weed} × ${crop}`,w`${value} index points`]);
      return value;
    });
    return [...rows,['Difference',w`Trait − control = ${yields[1]} − ${yields[0]}`,w`${(yields[1]-yields[0]).toFixed(1)} index points`]];
  },

  'prism-table'(s) {
    const wave = s.beam?s.lambda:550, n = s.n+.016*((550/wave)**2-1);
    const ray = prismRay(s.angle,s.inc,n), r = ray.r1*180/Math.PI, sinE = n*Math.sin(ray.r2);
    // Near the critical angle, five decimals can round either side to 1.
    const precise = value => workNumber(value,10);
    const exitSine = precise(sinE);
    return [
      ['Glass index',w`${s.n} + 0.016 × [ (550 nm ÷ ${wave} nm)² − 1 ]`,precise(n)],
      ['First refraction',w`arcsin(sin(${s.inc}°) ÷ ${precise(n)})`,w`${precise(r)}°`],
      ['Second face',w`Required sin(e) = ${precise(n)} × sin(${s.angle}° − ${precise(r)}°)`,exitSine],
      ray.internal ? ['Internal reflection','The magnitude exceeds 1. There is no transmitted angle at this face.']
        : ['Deviation',w`${s.inc}° + arcsin(${exitSine}) − ${s.angle}°`,w`${ray.delta.toFixed(1)}°`]
    ];
  }
};
