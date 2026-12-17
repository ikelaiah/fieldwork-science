// Exact fractions for integer ratios. Keep the minus sign on the numerator.
function simplestRatio(n, d) {
  let a = Math.abs(n), b = Math.abs(d);
  while (b) [a, b] = [b, a % b];
  const top = n * Math.sign(d) / a, bottom = Math.abs(d) / a;
  return bottom === 1 ? String(top) : `${top}/${bottom}`;
}

function signedTerm(n, suffix = '') {
  if (!n) return '';
  const coefficient = suffix && Math.abs(n) === 1 ? '' : workNumber(Math.abs(n));
  return (n < 0 ? ' − ' : ' + ') + coefficient + suffix;
}

function linearExpression(m, b) {
  if (!m) return String(b);
  return (m === 1 ? 'x' : m === -1 ? '−x' : m+'x') + signedTerm(b);
}

function mixedNumber(n, d) {
  const whole = Math.floor(n/d), rest = n%d;
  if (!rest) return String(whole);
  return (whole ? whole+' ' : '') + simplestRatio(rest,d);
}

const mathsWorking = {
  'fraction-bench'({a,b,c,d}) {
    // A printed solution can be calculated before the first canvas draw.
    a = Math.min(a,b);
    c = Math.min(c,d);
    const left = a*d, right = c*b, denominator = b*d;
    const relation = left === right ? '=' : left > right ? '>' : '<';
    return [
      ['Strip A', w`${a} of ${b} parts give ${simplestRatio(a,b)} of the whole. Percentage = ${a} ÷ ${b} × 100%.`, w`${workNumber(100*a/b,2)}%`],
      ['Strip B', w`${c} of ${d} parts give ${simplestRatio(c,d)} of the whole. Percentage = ${c} ÷ ${d} × 100%.`, w`${workNumber(100*c/d,2)}%`],
      ['Equal-sized parts', w`Use ${b} × ${d} = ${denominator} parts. Multiply A by ${d}/${d} and B by ${b}/${b}.`],
      ['Compare', w`A = (${a} × ${d})/${denominator} = ${left}/${denominator}. B = (${c} × ${b})/${denominator} = ${right}/${denominator}. Compare ${left} and ${right}.`, w`${a}/${b} ${relation} ${c}/${d}`],
      ['Conclusion', w`${left===right?'The two strips cover the same length.':left>right?'A covers more.':'B covers more.'} Three sixths and four eighths are equal because dividing both parts of each fraction by 3 and 4 respectively gives 1/2.`]
    ];
  },

  'depot-exchange'(s) {
    const {stock,take,h,t,sent} = s;
    const {hundreds,tens,ones} = regroup(s), orderTens = Math.floor(take/10), orderOnes = take%10;
    const H = hundreds-h, T = tens+10*h-t, O = ones+10*t;
    // Solve from the bundles actually unpacked, even after extra exchanges.
    const borrowTen = Number(O < orderOnes);
    const borrowHundred = Number(T < orderTens+borrowTen);
    const newH = H-borrowHundred, newT = T+10*borrowHundred-borrowTen, newO = O+10*borrowTen;
    const left = stock-take;
    return [
      ['Split the order', w`${take} = ${orderTens} × 10 + ${orderOnes}. We need ${orderTens} tens and ${orderOnes} ones.`],
      ['Before dispatch', w`Start with ${hundreds} hundreds, ${tens} tens and ${ones} ones. After your exchanges, the counts are ${hundreds} − ${h} = ${H} hundreds, ${tens} + ${10*h} − ${t} = ${T} tens and ${ones} + ${10*t} = ${O} ones.`, w`${stock} items`],
      borrowHundred && ['Exchange 100', w`We need ${orderTens+borrowTen} tens including any exchange for ones. Unpack one hundred. ${H} − 1 = ${newH} hundreds and ${T} + 10 = ${T+10} tens.`],
      borrowTen && ['Exchange 10', w`${O} ones cannot cover ${orderOnes}. Unpack one ten. ${newT+1} − 1 = ${newT} tens and ${O} + 10 = ${newO} ones.`],
      ['Subtract by place', w`Keep ${newH} hundreds. Tens = ${newT} − ${orderTens} = ${newT-orderTens}. Ones = ${newO} − ${orderOnes} = ${newO-orderOnes}.`],
      ['After dispatch', w`${newH} × 100 + ${newT-orderTens} × 10 + ${newO-orderOnes} = ${stock} − ${take}. ${sent?'The order has gone out.':'This is the balance once the order goes out.'}`, w`${left} ${left===1?'item':'items'}`],
      ['Conclusion', w`Check by adding back the order. ${left} + ${take} = ${stock}. Unpack a hundred first if there are too few tens to fill the order and supply any missing ones.`]
    ];
  },

  'range-planner'({route,rate,fuel}) {
    const [a,b] = routeLegs[route], distance = a+b;
    const used = distance*rate/100, balance = fuel-used;
    const shortest = Math.min(...routeLegs.map(([x,y])=>x+y));
    return [
      ['Route distance', w`Add the two legs. ${a} km + ${b} km`, w`${distance} km`],
      ['Per kilometre', w`${rate} L ÷ 100 km`, w`${rate/100} L/km`],
      ['Fuel needed', w`Distance × consumption = ${distance} km × ${rate/100} L/km`, w`${used} L`],
      ['Range', w`Fuel ÷ consumption = ${fuel} L ÷ (${rate/100} L/km)`, w`${fuel*100/rate} km`],
      ['Fuel balance', w`${fuel} L − ${used} L = ${balance} L. ${balance<0?'The trip needs more fuel.':balance===0?'The tank empties at arrival.':'The available fuel covers the trip.'}`, w`${Math.abs(balance)} L ${balance<0?'short':'left'}`],
      ['Conclusion', w`Yes. At 8 L/100 km even Valley (${shortest} km) needs ${shortest*8/100} L, more than a 10 L tank holds. At your selected rate Valley needs ${shortest} × ${rate/100} = ${shortest*rate/100} L. With ${fuel} L, ${fuel<shortest*rate/100?'no route is within range.':'at least Valley is within range.'}`]
    ];
  },

  'projection-workshop'({h,row,col}) {
    const rows = [0,1,2].map(i=>h.slice(3*i,3*i+3));
    const columns = [0,1,2].map(i=>rows.map(r=>r[i]));
    const totals = rows.map(r=>r.reduce((a,b)=>a+b,0));
    const maxima = lines=>lines.map(r=>Math.max(...r)).join(', ');
    return [
      ['Read the stacks', w`Rows 0 to 2 have heights ${rows.map(r=>'['+r.join(', ')+']').join(', ')}. Read row ${row}, column ${col}.`, w`${h[3*row+col]} blocks high`],
      ['Count blocks', w`Add each row, then the row totals. ${rows.map((r,i)=>r.join(' + ')+' = '+totals[i]).join('. ')}. Total = ${totals.join(' + ')}.`, w`${totals.reduce((a,b)=>a+b,0)} blocks`],
      ['Top view', w`Mark each positive height with 1 and each empty cell with 0. Rows are ${rows.map(r=>r.map(v=>Number(v>0)).join(' ')).join(' / ')}.`, w`${h.filter(Boolean).length} occupied`],
      ['Front view', w`Take the greatest height in each column. ${columns.map(r=>'max('+r.join(', ')+')').join(', ')}.`, maxima(columns)],
      ['Side view', w`Take the greatest height in each row. ${rows.map(r=>'max('+r.join(', ')+')').join(', ')}.`, maxima(rows)],
      ['Conclusion','Yes. Place one block at each of (0, 0) and (1, 1). Adding a third at (0, 1) changes the top view, but both silhouettes still have heights 1, 1, 0.']
    ];
  },

  'expression-press'({a,b,k,c,x}) {
    const constant = a*b, same = a===k && constant===c;
    const expanded = linearExpression(a,constant), proposed = linearExpression(k,c);
    return [
      ['Distribute', w`${a}(x${signedTerm(b)}) = ${a} × x + ${a} × (${b}). Multiply both terms by ${a}.`, expanded],
      ['Grouped value', w`At x = ${x}, calculate ${a} × (${x}${signedTerm(b)}) = ${a} × (${x+b}).`, w`${a*(x+b)}`],
      ['Proposed value', w`${proposed} at x = ${x} gives ${k} × (${x})${signedTerm(c)}.`, w`${k*x+c}`],
      ['Identity test',w`Compare the x coefficients (${a} and ${k}) and constants (${constant} and ${c}). Both pairs must match for all x.`,same?'Equivalent':'Different expressions'],
      ['Solve for equality',a!==k?w`Set ${expanded} = ${proposed}. Collect the x terms. (${a} − (${k}))x = ${c} − (${constant}), so ${a-k}x = ${c-constant}. Divide by ${a-k}.`
        : w`Subtract ${a}x from both sides. This leaves ${constant} = ${c}, which is ${same?'always true':'false'}.`,
        a!==k ? w`x = ${simplestRatio(c-constant,a-k)}` : same?'All x':'No solution'],
      ['Conclusion','Yes. For example, x and 2x both give 0 at x = 0, but they give 1 and 2 at x = 1. One matching value cannot prove an identity.']
    ];
  },

  'portion-counter'({n,d}) {
    const q = Math.floor(n/d), r = n%d;
    return [
      ['Write the fraction',w`Each piece is 1/${d} of a tray. Multiply by ${n} pieces.`,w`${n}/${d}`],
      ['Whole trays',w`${n} ÷ ${d} gives ${q} complete groups. These use ${q} × ${d} = ${q*d} pieces.`,w`${q} whole`],
      ['Remainder',w`${n} − ${q*d} = ${r} ${r===1?'piece':'pieces'}, or ${r}/${d} of a tray.`,w`${r} ${r===1?'piece':'pieces'}`],
      ['Simplify',w`${n}/${d} = ${q} + ${r}/${d}. Reduce the fraction and leave out any zero part.`,mixedNumber(n,d)],
      ['Conclusion',w`One more piece gives ${n+1}/${d} = ${mixedNumber(n+1,d)}. ${r+1===d?'It fills a tray, so the whole count increases by one and the remainder becomes zero.':'The whole count stays the same until the remainder reaches '+d+' pieces.'}`]
    ];
  },

  'dotplot-bench'({data}) {
    const ordered = [...data].sort((a,b)=>a-b);
    const [min,b,c,,median,,g,h,max] = ordered;
    const lower = (b+c)/2, upper = (g+h)/2;
    return [
      ['Order the data', w`Sort the nine observations from smallest to largest. ${ordered.join(', ')}.`],
      ['Median', w`The middle position is (9 + 1) ÷ 2 = 5. The fifth value is ${median}. Exclude it from both halves.`, String(median)],
      ['Lower quartile',w`Lower half = [${ordered.slice(0,4).join(', ')}]. Q₁ = (${b} + ${c}) ÷ 2.`, w`${lower}`],
      ['Upper quartile',w`Upper half = [${ordered.slice(5).join(', ')}]. Q₃ = (${g} + ${h}) ÷ 2.`, w`${upper}`],
      ['Interquartile range',w`Q₃ − Q₁ = ${upper} − ${lower}`, w`${upper-lower}`],
      ['Range',w`Maximum − minimum = ${max} − ${min}`,w`${max-min}`],
      ['Conclusion','Yes. Moving the largest value farther up changes the range. If it stays last, the fifth value and both pairs used for the quartiles stay fixed.']
    ];
  },

  'spinner-trials'({parts,favour,rule,hits,n}) {
    favour = Math.min(favour,parts);
    const numerator = rule===0 ? favour : rule===1 ? favour**2 : parts**2-(parts-favour)**2;
    const denominator = rule===0 ? parts : parts**2, probability = numerator/denominator;
    return [
      ['One wheel', w`Gold sectors ÷ total sectors = ${favour}/${parts}. Each sector is equally likely.`, simplestRatio(favour,parts)],
      rule===1 && ['Both gold', w`Independent spins multiply. (${favour}/${parts}) × (${favour}/${parts}) = ${numerator}/${denominator}.`,simplestRatio(numerator,denominator)],
      rule===2 && ['At least one gold',w`Subtract the chance of two misses. 1 − ((${parts} − ${favour})/${parts})² = 1 − ${(parts-favour)**2}/${denominator} = ${numerator}/${denominator}.`,simplestRatio(numerator,denominator)],
      ['Theoretical chance',w`${numerator} ÷ ${denominator} × 100%`,w`${probability*100}%`],
      ['Expected successes',w`Trials × probability = ${n||100} × ${simplestRatio(numerator,denominator)}${n?'':' for a batch of 100'}. This is a long-run average.`,w`${(n||100)*probability}`],
      n ? ['Observed chance',w`${hits} successes in ${n} trials. ${hits} ÷ ${n} × 100%`,w`${100*hits/n}%`]
        : ['Observed chance','No trials yet. The observed proportion has a zero denominator until the first spin.'],
      n>0 && ['Absolute gap',w`|${100*hits/n}% − ${100*probability}%|`,w`${100*Math.abs(hits/n-probability)} percentage points`],
      ['Conclusion',probability===0||probability===1?'The success probability is exactly 0 or 1, so the observed share matches from the first trial. For uncertain events the gap can grow after a spin.':'No. A new result can move the observed share away from the prediction. Larger samples usually reduce variation, but there is no guarantee for a particular batch.']
    ];
  },

  'factor-frame'({p,q,x,target}) {
    const b = p+q, c = p*q, value = (x+p)*(x+q);
    const factors = (u,v)=>w`(x${signedTerm(u)})(x${signedTerm(v)})`;
    const rows = [
      ['Multiply',w`${factors(p,q)} gives x·x + x·(${q}) + (${p})·x + (${p})·(${q}).`],
      ['Collect terms',w`b = ${p} + (${q}) = ${b}. The constant c = ${p} × (${q}) = ${c}.`, w`x²${signedTerm(b,'x')}${signedTerm(c)}`],
      ['Evaluate',w`At x = ${x}, (${x}${signedTerm(p)}) × (${x}${signedTerm(q)}) = (${x+p}) × (${x+q}).`,String(value)],
      ['Expansion check',w`${x}² + (${b}) × ${x}${signedTerm(c)} = ${x*x}${signedTerm(b*x)}${signedTerm(c)}`,String(x*x+b*x+c)]
    ];
    if (target) {
      const [sum,product] = factorTargets[target];
      const pairs = [];
      for (let i=1; i*i<=Math.abs(product); i++) {
        if (product%i===0) pairs.push([i,product/i],[-i,-product/i]);
      }
      const [u,v] = pairs.find(([a,b])=>a+b===sum);
      rows.push(
        ['Find the pair',w`For product ${product} and sum ${sum}, test signed factor pairs. ${pairs.map(([a,b])=>w`${a} + (${b}) = ${a+b}`).join('. ')}.`],
        ['Challenge solution',w`${u} + (${v}) = ${sum} and ${u} × (${v}) = ${product}. ${b===sum&&c===product?'Your factors match.':'Set p to '+u+' and q to '+v+', or swap them.'}`,factors(u,v)]
      );
    }
    return [...rows,['Conclusion','Yes. The pairs (2, 3) and (1, 4) both add to 5, but their products are 6 and 4. Their quadratics have the same linear term and different constants.']];
  },

  'gradient-survey'({ax,ay,bx,by}) {
    const run = bx-ax, rise = by-ay;
    return [
      ['Run',w`Δx = x₂ − x₁ = ${bx} − (${ax})`, w`${run} units`],
      ['Rise',w`Δy = y₂ − y₁ = ${by} − (${ay})`, w`${rise} units`],
      run ? ['Gradient',w`m = Δy/Δx = ${rise} ÷ (${run}) = ${simplestRatio(rise,run)}. The coordinate units cancel.`,w`${rise/run}`]
        : rise ? ['Gradient',w`The line is vertical at x = ${ax}. A rise of ${rise} divided by zero has no finite value.`,'Undefined']
        : ['Gradient',w`Both points are (${ax}, ${ay}). The ratio 0/0 cannot determine a unique line.`,'Coincident points'],
      run!==0 && ['Reverse the points',w`Both signs reverse. (${-rise}) ÷ (${-run}) gives the same gradient.`,simplestRatio(-rise,-run)],
      ['Conclusion','For a fixed nonzero rise, the magnitude of the gradient grows as the run approaches zero. At zero run, there is no numerical gradient.']
    ];
  },

  'square-surfaces'({a,b}) {
    const area = a*a+b*b, length = Math.sqrt(area);
    return [
      ['Horizontal square',w`a² = ${a} u × ${a} u, where u is one length unit`,w`${a*a} u²`],
      ['Vertical square',w`b² = ${b} u × ${b} u`,w`${b*b} u²`],
      ['Pythagoras',w`The legs meet at a right angle, so c² = a² + b² = ${a*a} u² + ${b*b} u².`,w`${area} u²`],
      ['Hypotenuse',w`Take the positive square root because a length is positive. c = √${area} u.`,w`${length} u`],
      ['Double both legs',w`(${2*a} u)² + (${2*b} u)² = ${4*a*a} u² + ${4*b*b} u².`,w`${4*area} u²`],
      ['Conclusion',w`Each area becomes four times as large because (2s)² = 4s². The new hypotenuse is √${4*area} u, twice the original length.`,w`${2*length} u`]
    ];
  },

  'scale-print'({k,cx,cy}) {
    const area = k*k;
    return [
      ['Dilation rule',w`For centre C = (${cx}, ${cy}), subtract C from each vertex P, multiply by ${k}, then add C back. P′ = C + k(P − C).`],
      ...dilationTriangle.map(([x,y])=>[
        w`Image of (${x}, ${y})`,
        w`(${cx}, ${cy}) + (${k}) × (${x-cx}, ${y-cy}) = (${cx}, ${cy}) + (${k*(x-cx)}, ${k*(y-cy)})`,
        w`(${cx+k*(x-cx)}, ${cy+k*(y-cy)})`
      ]),
      ['Length factor',w`Distances scale by |k| = |${k}|. The base changes from 4 units to ${4*Math.abs(k)} units.`,w`${Math.abs(k)}×`],
      ['Area factor',w`Both base and height scale by |k|. Multiply the two factors. (${k})²`,w`${area}×`],
      ['Image area',w`Original area = ½ × 4 × 3 = 6 square units. Multiply by ${area}.`,w`${6*area} square units`],
      ['Conclusion',w`For nonzero k, changing its sign places points on the opposite side of the centre without changing area. The centre stays fixed. ${k===0?'At k = 0 the triangle collapses to its centre.':'The area factor is always nonnegative.'}`]
    ];
  },

  'parabola-bench'({a,b,c}) {
    const equation = a ? linearExpression(a,0).replace('x','x²')+signedTerm(b,'x')+signedTerm(c) : linearExpression(b,c);
    const rows = [
      ['Substitute',w`Start with y = ax² + bx + c. Use a = ${a}, b = ${b}, c = ${c} and combine terms.`,w`y = ${equation}`],
      ['Vertical intercept',w`Set x = 0. y = (${a}) × 0² + (${b}) × 0${signedTerm(c)} = ${c}.`,w`(0, ${c})`]
    ];
    if (a) {
      const x = -b/(2*a), y = a*x*x+b*x+c;
      rows.push(
        ['Axis of symmetry',w`Complete the square. y = a(x + b/(2a))² + c − b²/(4a). The square vanishes at x = −b/(2a) = ${-b} ÷ (${2*a}).`,w`x = ${simplestRatio(-2*b,4*a)}`],
        ['Vertex height',w`At the axis, y = c − b²/(4a) = ${c} − (${b})² ÷ (${4*a}) = ${c} − (${b*b/(4*a)}).`,w`${y}`],
        ['Turning point',w`a = ${a} is ${a>0?'positive, so the curve opens up and the vertex is a minimum.':'negative, so the curve opens down and the vertex is a maximum.'}`,w`(${x}, ${y})`]
      );
    } else {
      rows.push(['Shape',b?w`With a = 0, only a line of gradient ${b} remains. A straight line has no turning point.`:w`Both a and b are zero. Every x gives y = ${c}, so there is no unique turning point.`,b?'Line':'Constant']);
    }
    return [...rows,['Conclusion','Yes. Keep c fixed and vary b while a is nonzero. The axis x = −b/(2a) moves, but substituting x = 0 still gives y = c.']];
  },

  'function-translator'({family,a,b,h,k}) {
    const base = ['|x|','x²','sin(x)'][family];
    const shifted = 'x'+signedTerm(-h);
    const input = b===1 ? shifted : h ? w`${b}(${shifted})` : w`${b}x`;
    const transformed = [w`|${input}|`,input==='x'?'x²':w`(${input})²`,w`sin(${input})`][family];
    const scale = a===1?'':a===-1?'−':w`${a} × `;
    const equation = a===0 ? String(k) : scale+transformed+signedTerm(k);
    const t = family===2 ? Math.PI/2 : 1, point = family===2?'π/2':'1';
    return [
      ['Base function',w`f(x) = ${base}. Use y = A f(B(x − h)) + k${family===2?' with angles in radians':''}.`],
      ['Substitute', w`Use ${b} × (x − (${h})) = ${input} inside f. Multiply the output by ${a} and add ${k}.`, w`y = ${equation}`],
      ['Horizontal scale', w`For an original input t, solve ${input} = t. Then x = ${h} + t/${b}, so the scale is 1 ÷ ${b}.`,w`${1/b}×`],
      ['Vertical change',w`y = ${a} × f(t)${signedTerm(k)}. ${!a?'All points now lie on a horizontal line.':a<0?'Reflect across the horizontal axis before shifting.':'Vertical distances scale by '+a+'.'}`, w`A = ${a}`],
      ['Image of (0, 0)', w`x = ${h} + 0/${b}. y = ${a} × 0${signedTerm(k)}.`,w`(${h}, ${k})`],
      [w`Image of (${point}, 1)`, w`f(${point}) = 1. x = ${h} + (${point})/${b}. y = ${a} × 1${signedTerm(k)}.`,w`(${h+t/b}, ${a+k})`],
      ['Conclusion','Changing h translates the graph horizontally and changing k translates it vertically. Both move every point by the same displacement, preserving shape.']
    ];
  },

  'ellipse-string'({a,r,angle}) {
    const b = a*r, c = Math.sqrt(a*a-b*b), t = angle*Math.PI/180;
    const x = a*Math.cos(t), y = b*Math.sin(t);
    const left = Math.hypot(x+c,y), right = Math.hypot(x-c,y);
    return [
      ['Minor radius',w`b = a × ratio = ${a} u × ${r}`,w`${b} u`],
      ['Pin positions',w`c = √(a² − b²) = √(${a*a} − ${b*b}) u = ${c} u. The pins are at (−c, 0) and (c, 0). Their separation is 2c.`,w`${2*c} u`],
      ['Pencil position',w`Using parameter θ, P = (a cos θ, b sin θ) = (${a} cos ${angle}°, ${b} sin ${angle}°), in model units.`,w`(${x}, ${y})`],
      ['Pin A to pencil',w`√((x + c)² + y²) = √((${x+c})² + (${y})²) u`,w`${left} u`],
      ['Pin B to pencil',w`√((x − c)² + y²) = √((${x-c})² + (${y})²) u`,w`${right} u`],
      ['Total string',w`${left} u + ${right} u. Check with 2a = 2 × ${a} u.`,w`${left+right} u`],
      ['Conclusion',w`No. Substituting b² = a² − c² gives squared distances (a ± c cos θ)². Since |c cos θ| ≤ a, both expressions inside the squares are nonnegative. The sum is (a + c cos θ) + (a − c cos θ) = 2a. ${c===0?'Here the pins coincide and the ellipse is a circle.':''}`]
    ];
  },

  'sampling-transect'({n,bias,show,sample}) {
    const rows = [];
    const sum = values=>values.reduce((a,b)=>a+b,0);
    function distribution(values,label) {
      const counts = [0,0,0,0,0];
      for (const v of values) counts[Math.floor((v-1)/4)]++;
      rows.push([label,w`For 1–4, 5–8, 9–12, 13–16 and 17–20, the counts are ${counts.join(', ')}. Divide each by ${values.length} and multiply by 100%. Shares are ${counts.map(c=>workNumber(100*c/values.length,2)+'%').join(', ')}.`]);
    }
    if (sample.length) {
      rows.push(
        ['Sample total',w`Add the ${sample.length} observations, including repeats. ${sample.join(' + ')}`,w`${sum(sample)} units`],
        ['Sample mean',w`Sum ÷ sample size = ${sum(sample)} units ÷ ${sample.length}`,w`${sum(sample)/sample.length} units`]
      );
      distribution(sample,'Sample bars');
    } else {
      rows.push(
        ['Practice example',w`No sample drawn yet. For a worked example of size ${n}, suppose ${n-1} observations are 1 and one is 5. Draw a random sample to replace this example.`],
        ['Example mean',w`(${n-1} × 1 + 1 × 5) ÷ ${n} = ${n+4} ÷ ${n}`,w`${(n+4)/n} units`]
      );
    }
    if (show) {
      const pop = surveyPopulation(bias), mean = sum(pop)/pop.length;
      const frequencies = Array.from({length:20},(_,i)=>pop.filter(v=>v===i+1).length);
      rows.push(
        ['Census total',w`For each value from 1 to 20, multiply by its frequency. ${frequencies.map((f,i)=>w`${i+1}×${f}`).join(' + ')}`,w`${sum(pop)} units`],
        ['Population mean',w`${sum(pop)} units ÷ ${pop.length} individuals`,w`${mean} units`]
      );
      distribution(pop,'Census bars');
      const estimate = sample.length ? sum(sample)/sample.length : (n+4)/n;
      rows.push([sample.length?'Absolute error':'Example error',w`|estimate − population mean| = |${estimate} − ${mean}| units`,w`${Math.abs(estimate-mean)} units`]);
    } else {
      rows.push(['Census hidden','Reveal the census to calculate the population mean and the absolute error of the estimate.']);
    }
    return [...rows,['Conclusion','No. Sampling with replacement can repeat an extreme value even in a large sample. Larger samples usually give more precise estimates, but any one sample can be farther from the mean.']];
  },

  'connect-field-stations'({laid,edge}) {
    const installed = stationLinks.filter((_,i)=>laid[i]);
    const survey = cableSurvey(laid);
    const shortest = [...stationLinks].sort((a,b)=>a[2]-b[2]).slice(0,stationPoints.length-1);
    const minimum = shortest.reduce((sum,link)=>sum+link[2],0);
    const toggled = cableSurvey(laid.map((on,i)=>i===edge?!on:on));
    const paths = new Map([[0,'A']]);
    for (const [from,path] of paths) {
      for (const [a,b] of installed) {
        if (a!==from && b!==from) continue;
        const to = a===from?b:a;
        if (!paths.has(to)) paths.set(to,path+'–'+stationName(to));
      }
    }
    return [
      ['Installed length',installed.length?w`Add each installed cable once. ${installed.map(linkName).join(' + ')}.`:'No cables installed. The starting length is zero.',w`${survey.length} m`],
      ['Reachable stations',w`Start at A and follow installed cables. One path to each reachable station is ${[...paths.values()].join(', ')}.`,w`${survey.count} of 4`],
      ['Selected change',w`${laid[edge]?'Remove':'Lay'} ${linkName(stationLinks[edge])}. ${survey.length} m ${laid[edge]?'−':'+'} ${stationLinks[edge][2]} m = ${toggled.length} m. Reachable afterwards`,w`${toggled.count} of 4`],
      ['Lower bound','Start with four separate stations. Each link can merge at most two groups, reducing the number of groups by one. Reaching one group takes at least 4 − 1 = 3 cables.'],
      ['Shortest three',w`Choose ${shortest.map(linkName).join(', ')}. They form A–B–C–D, so every station is connected. Add ${shortest.map(l=>l[2]).join(' + ')} metres.`,w`${minimum} m`],
      ['Check your layout',survey.count===4?w`Your network connects all four. Excess length = ${survey.length} m − ${minimum} m.`:'Your network is incomplete. Every station must be reachable before the total can be compared with the minimum.',survey.count===4?w`${survey.length-minimum} m extra`:'Incomplete'],
      ['Conclusion',w`The minimum is ${minimum} m. Every connected layout needs at least three cables, and the three shortest already connect all four stations. If A–C is also installed, remove it to save 45 m while retaining A–B–C.`]
    ];
  },

  'fit-a-line'({outlier,slope,intercept}) {
    const points = flowFitPoints(outlier), n = points.length;
    const total = fn=>points.reduce((s,[t,y])=>s+fn(t,y),0);
    const sumT = total(t=>t), sumY = total((t,y)=>y);
    const sumTY = total((t,y)=>t*y), sumTT = total(t=>t*t);
    const numerator = n*sumTY-sumT*sumY, denominator = n*sumTT-sumT**2;
    const m = numerator/denominator, b = (sumY-m*sumT)/n;
    const predict = t=>slope*t+intercept;
    const residuals = points.map(([t,y])=>y-predict(t));
    const error = residuals.reduce((s,r)=>s+r*r,0);
    const regular = linearFit(flowFitPoints(0)).slope, low = linearFit(flowFitPoints(1)).slope;
    return [
      ['Measurements', w`At times 1 to ${n} s the volumes in litres are ${points.map(p=>p[1]).join(', ')}. The selected line is V = ${slope}t${signedTerm(intercept)}, with t in seconds.`],
      ['Predict at 6 s',w`V = mt + b = ${slope} L/s × 6 s + (${intercept} L).`,w`${predict(6)} L`],
      ['Residuals',w`Measured − predicted. At 6 s, ${points[5][1]} − (${predict(6)}) = ${residuals[5]} L. In time order the residuals in litres are ${residuals.map(r=>workNumber(r)).join(', ')}.`],
      ['Square and add',w`Sum of squared residuals = ${residuals.map(r=>workNumber(r*r)).join(' + ')}.`,w`${error} L²`],
      ['Root mean squared error',w`Divide by ${n} measurements and take the square root. √(${error} L² ÷ ${n})`,w`${Math.sqrt(error/n).toFixed(2)} L`],
      ['Least-squares sums',w`Add times, volumes, squared times and paired products. Σt = ${sumT} s, ΣV = ${sumY} L, Σt² = ${sumTT} s² and Σ(tV) = ${sumTY} L·s.`],
      ['Best slope',w`m = [nΣ(tV) − Σt ΣV] / [nΣt² − (Σt)²] = (${n} × ${sumTY} − ${sumT} × ${sumY}) ÷ (${n} × ${sumTT} − ${sumT}²) = (${numerator} ÷ ${denominator}) L/s.`,w`${m} L/s`],
      ['Best intercept',w`b = (ΣV − mΣt)/n = (${sumY} L − (${numerator} ÷ ${denominator}) L/s × ${sumT} s) ÷ ${n}. The fit button rounds both coefficients to two decimals.`,w`${b} L`],
      ['Conclusion',w`Replacing the last reading of 24.8 L with 10.5 L lowers the fitted flow rate from ${regular} to ${low} L/s. Subtract the unrounded slopes. The drop is approximately ${regular-low} L/s. Check the unusual reading before using the new prediction.`]
    ];
  }
};
