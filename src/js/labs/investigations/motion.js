function motionAt({velocity, acceleration}, time) {
  return {
    position: velocity * time + acceleration * time ** 2 / 2,
    velocity: velocity + acceleration * time
  };
}

function motionTrackLimit(settings) {
  const extent = Math.max(10, Math.abs(settings.velocity * 6), Math.abs(motionAt(settings, 6).position));
  return Math.ceil(extent / 10) * 10;
}

registerStemLab({
  describe(s) {
    return 'Time, position and velocity. ' + [0,1,2,3,4,5,6].map(t=>{
      const point=motionAt(s,t);
      return t+' s, '+fmt(point.position)+' m, '+fmt(point.velocity)+' m/s';
    }).join('. ');
  },
  id: 'motion-graphs-track',
  name: 'Motion graphs track',
  subject: SCIENCE,
  topic: 'Motion and graphs',
  summary: 'Run a trolley and match what you see on the track to its position and velocity graphs.',
  description: 'Velocity tells you how quickly position changes and in which direction. Read it from the slope of the position graph. The slope of the velocity graph shows the acceleration.',
  model: 'The trolley starts at position zero and moves in one dimension for six seconds under constant acceleration. The positive direction is to the right.',
  question: 'How can you tell from both graphs when the trolley reverses direction?',
  investigation: [
    'Set initial velocity to 3 m/s and acceleration to 0 m/s². Set Time to 2 s and capture A. How does the position graph show a steady velocity?',
    'Change only acceleration to −1.5 m/s². Move Time from just before 2 s to just after it. What happens to the slope of the position graph and the sign of velocity?',
    'Return to 2 s and capture B. Find when position next reaches zero. Explain why returning to the start and reversing direction are different events.'
  ],
  resource: ['OpenStax · Acceleration equations and graphs', 'https://openstax.org/books/physics/pages/3-2-representing-acceleration-with-equations-and-graphs'],
  controls: [
    rangeControl('velocity', 'Initial velocity', -4, 4, 3, .5, 'm/s'),
    rangeControl('acceleration', 'Acceleration', -2, 2, -1.5, .5, 'm/s²'),
    rangeControl('time', 'Time', 0, 6, 2, .05, 's')
  ],
  playback: {key: 'time', label: 'Run trolley', duration: 6000, restart: true},
  paint(ctx, settings) {
    const {time} = settings;
    const reading = motionAt(settings, time);
    const samples = Array.from({length: 61}, (_, i) => motionAt(settings, i / 10));
    const trackLimit = motionTrackLimit(settings);
    plate(ctx, 'Motion graphs track', 'The markers show the same moment on the track and on both graphs.');

    roundBox(ctx, 20, 81, 680, 112, 11, '#10252d', '#58767b');
    const trackX = position => 360 + position / trackLimit * 285;
    line(ctx, trackX(-trackLimit), 143, trackX(trackLimit), 143, '#849fa4', 3);
    for (const position of [-trackLimit, -trackLimit / 2, 0, trackLimit / 2, trackLimit]) {
      const x = trackX(position);
      line(ctx, x, 143, x, 153, '#a1bac0', 2);
      labText(ctx, position + ' m', x, 171, 13, pale, 'center');
    }
    const cartX = trackX(reading.position);
    roundBox(ctx, cartX - 24, 110, 48, 23, 5, teal);
    roundBox(ctx, cartX - 14, 104, 23, 8, 3, '#c4f3e6');
    circle(ctx, cartX - 14, 136, 6, '#0b1a20', '#b7d3d4', 2);
    circle(ctx, cartX + 14, 136, 6, '#0b1a20', '#b7d3d4', 2);

    for (const [index, key, label, limit, colour] of [
      [0, 'position', 'Position (m)', trackLimit, '#127468'],
      [1, 'velocity', 'Velocity (m/s)', 16, '#a34438']
    ]) {
      const left = 20 + index * 346;
      roundBox(ctx, left, 208, 334, 192, 11, '#f4f5eb');
      const box = {x: left + 43, y: 246, width: 267, height: 102};
      const graph = seniorPlot(ctx, box, 0, 6, -limit, limit, 'Time (s)', label, {formatX: value => fmt(value, 1)});
      const points = samples.map((sample, i) => [i / 10, sample[key]]);
      line(ctx, box.x, graph.toY(0), box.x + box.width, graph.toY(0), '#697b76', 1.2);
      tracePoints(ctx, points, graph.toX, graph.toY, colour, 3);
      line(ctx, graph.toX(time), box.y, graph.toX(time), box.y + box.height, colour + '77', 1.5);
      circle(ctx, graph.toX(time), graph.toY(reading[key]), 5.5, colour, '#fff', 1.5);
    }
    return [
      ['Time', fmt(time) + ' s'],
      ['Position', fmt(reading.position) + ' m'],
      ['Velocity', fmt(reading.velocity) + ' m/s'],
      ['Acceleration', fmt(settings.acceleration) + ' m/s²']
    ];
  }
});
