(() => {
  const field = document.querySelector('#campus');
  const get = id => field.querySelector('#' + id);
  const canvas = get('view');
  const pen = canvas.getContext('2d');
  if (!pen || typeof drawCampus !== 'function') return;
  const play = get('play'), jump = get('jump'), start = get('start');
  const panel = field.querySelector('.prompt'), hud = field.querySelector('.controls');
  const pause = get('pause'), exit = get('exit');
  const status = get('updates');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const target = 8;
  let best = 0;
  try { best = Math.min(target, Number(localStorage.getItem('mammoth-best')) || 0); } catch {}

  const colors = {
    '#':'#251937', p:'#8050cb', s:'#51327e', h:'#b88cf5',
    w:'#fff8de', t:'#ffcd76', a:'#d28058', r:'#e37a90'
  };
  // The outline, ears, trunk and tusk share a silhouette across all frames.
  const mammoth = [
    '           ### ##       ',
    '         ##hhp#hh#      ',
    '     ####hhhhhhppp##    ',
    '   ##hhhpppppppppppp#   ',
    '  #hpppp####pppppppp#   ',
    ' #hpppp#hhpp#pppppppp#  ',
    ' #pppp#hppppp#ppp##pp#  ',
    '#ppppp#pppppp#ppp#wpp#  ',
    '#ppppp#ppppps#ppp##pp#  ',
    '#pppppp#ppps#ppprrppp#  ',
    '#ppppppp###pppptpp#pp# #',
    '#spppppppppppp#ww##pp##p#',
    '#ssppppppppppps#www#pppp#',
    ' #sspppppppppsss####sss#',
    ' #pppsss##ssppps#   ### ',
    ' #ppps##  ##ppps#       ',
    ' #spps#    #spps#       ',
    ' #ttts#    #ttts#       ',
    '  ####      ####        '
  ];
  function actor(x, y, seconds, running) {
    const bob = !reduced.matches && !running && seconds % 2.6 > 1.9 ? -1 : 0;
    const blink = !reduced.matches && seconds % 4.5 > 4.32;
    const step = running && altitude === 0 ? Math.round(Math.sin(seconds * 20)) : 0;
    x = Math.round(x - 12);
    y = Math.round(y - mammoth.length);
    pen.fillStyle = '#1c223950';
    pen.fillRect(x,scenery.ground - 1,23,2);
    for (let row = 0; row < mammoth.length; row++) {
      for (let col = 0; col < mammoth[row].length; col++) {
        let pixel = mammoth[row][col];
        if (pixel === ' ') continue;
        if (blink && (row === 6 || row === 7) && (col === 17 || col === 18)) pixel = 'p';
        const stride = row > 14 ? (col < 9 ? step : -step) : 0;
        const lift = row > 14 ? Math.min(stride,0) : bob;
        pen.fillStyle = colors[pixel];
        pen.fillRect(x + col + stride, y + row + lift, 1, 1);
      }
    }
  }
  function books(x, stack) {
    const inks = ['#df6643','#337cba','#da8e38'];
    for (let i = 0; i < stack; i++) {
      const y = scenery.ground - 5 * (i + 1);
      const left = x + (i % 2 ? -1 : 1);
      pen.fillStyle = colors['#'];
      pen.fillRect(left,y,14,6);
      pen.fillStyle = inks[i];
      pen.fillRect(left + 1,y + 1,12,4);
      pen.fillStyle = '#fff5d9';
      pen.fillRect(left + (i % 2 ? 3 : 1),y + 2,10,2);
    }
  }

  let state = 'idle', scenery, width, height, hero;
  let obstacles = [], altitude = 0, vertical = 0, glint = 0;
  let score = 0, scroll = 0, previous = 0, frame, jumpBuffer = 0;
  const mode = () => document.documentElement.dataset.theme === 'night';
  function layout() {
    const bounds = field.getBoundingClientRect();
    if (bounds.width < 1 || bounds.height < 1) return;
    // Reserve at least 90 rows so the flag and clouds clear the canvas edge.
    const unit = Math.min(3, bounds.height / 90);
    const nextWidth = Math.max(1, Math.round(bounds.width / unit));
    if (state === 'running' && nextWidth !== width) transition('paused');
    width = canvas.width = nextWidth;
    height = canvas.height = Math.round(bounds.height / unit);
    hero = Math.round(width < 320 ? width * .2 : Math.max(width * .18, (width - 1080 / unit) / 2 + 32));
    field.style.setProperty('--actor', (hero / width * 100) + '%');
    field.style.setProperty('--unit', (bounds.height / height) + 'px');
    scenery = drawCampus(width, height, mode());
    paint(performance.now() / 1000);
  }
  function tile(layer,distance) {
    const start = -Math.round(distance % width);
    pen.drawImage(layer,start,0);
    if (start) pen.drawImage(layer,width + start,0);
  }
  function paint(seconds) {
    if (!scenery) return;
    pen.clearRect(0,0,width,height);
    const travel = reduced.matches ? 0 : scroll;
    tile(scenery.distance,travel * .085);
    tile(scenery.campus,travel * .23);
    tile(scenery.meadow,travel);
    for (const obstacle of obstacles) {
      const x = Math.round(hero + obstacle.x - scroll);
      if (x > -16 && x <= width) books(x,obstacle.size);
    }
    actor(hero,scenery.ground - altitude,seconds,state === 'running');
    if (glint > 0 && !reduced.matches) {
      for (let i = 0; i < 3; i++) {
        const x = hero + (i - 1) * 8;
        const y = Math.round(scenery.ground - 25 - altitude + (i % 2) * 4 - 24 * (.42 - glint));
        pen.fillStyle = '#f69c29';
        pen.fillRect(x - 2,y,5,1);
        pen.fillRect(x,y - 2,1,5);
        pen.fillStyle = '#fff295';
        pen.fillRect(x - 1,y - 1,3,3);
      }
    }
  }
  function updateScore() {
    get('score').textContent = score + ' / ' + target;
    get('best').textContent = best ? 'Best ' + best : '';
  }
  function transition(next, moveFocus = true) {
    state = next;
    const idle = next === 'idle', moving = next === 'running';
    play.hidden = !idle;
    hud.hidden = idle;
    jump.hidden = pause.hidden = !moving;
    panel.hidden = idle || moving;
    if (idle || next === 'ready') {
      obstacles = [];
      scroll = altitude = score = glint = 0;
    }
    if (next === 'lost' || next === 'won') {
      best = Math.max(score,best);
      try { localStorage.setItem('mammoth-best', String(best)); } catch {}
    }
    updateScore();
    if (!panel.hidden) {
      const message = {
        ready: ['Mammoth Dash', 'Jump over 8 stacks of books. Tap or press Space to jump.', 'Start run'],
        paused: ['Paused', 'Tap or press Space to jump. Press Esc to exit.', 'Resume'],
        lost: ['Hit the books!', 'You cleared ' + score + ' of ' + target + ' stacks.', 'Try again'],
        won: ['Class dismissed!', 'You cleared all 8 stacks of books.', 'Play again']
      }[next];
      get('message').textContent = message[0];
      get('instructions').textContent = message[1];
      start.textContent = message[2];
      status.textContent = message.slice(0,2).join(' ');
      if (moveFocus) start.focus({preventScroll:true});
    } else {
      status.textContent = idle ? '' : 'Running. Tap or press Space to jump. Press P to pause.';
      (idle ? play : jump).focus({preventScroll:true});
    }
    paint(performance.now() / 1000);
    schedule();
  }

  function makeCourse() {
    // Lay out every stack at the start so books enter and leave at the screen edges.
    let x = 0;
    const limit = Math.max(88, (width - hero - 16) / .98);
    return Array.from({length:target}, (_,i) => {
      const speed = Math.min(164 + i * 8,limit);
      x += speed * (i === 0 ? 1.75 : 1.25 + Math.random() * .5);
      return {x, speed, size:i < 2 || i === 4 ? 2 : 3};
    });
  }
  function tick(dt) {
    if (jumpBuffer > 0 && altitude <= .01 && score < target) {
      vertical = 167;
      jumpBuffer = 0;
    }
    jumpBuffer -= dt;
    glint -= dt;
    vertical -= 420 * dt;
    altitude = Math.max(0,altitude + vertical * dt);
    if (!altitude) vertical = 0;
    if (score === target) {
      scroll += obstacles[target - 1].speed * dt;
      if (!altitude) transition('won');
      return;
    }
    const obstacle = obstacles[score];
    scroll += obstacle.speed * dt;
    const gap = obstacle.x - scroll;
    if (gap < 6 && gap > -23 && altitude < obstacle.size * 5 - 1) {
      transition('lost');
    } else if (gap < -26) {
      score++;
      glint = .42;
      updateScore();
      status.textContent = score + ' of ' + target + ' cleared';
    }
  }
  function animate(time) {
    if (state !== 'running') return;
    let elapsed = Math.min(.06,Math.max(0,(time - previous) / 1000));
    previous = time;
    while (elapsed > 0 && state === 'running') {
      const dt = Math.min(elapsed,1 / 120);
      tick(dt);
      elapsed -= dt;
    }
    paint(time / 1000);
    if (state === 'running') frame = requestAnimationFrame(animate);
  }
  let idleTimer, visible = true;
  function schedule() {
    clearInterval(idleTimer);
    cancelAnimationFrame(frame);
    if (document.hidden || !visible) return;
    if (state === 'running') {
      previous = performance.now();
      frame = requestAnimationFrame(animate);
    } else if (!reduced.matches && state === 'idle') {
      idleTimer = setInterval(() => paint(performance.now() / 1000),150);
    }
  }
  play.addEventListener('click', () => {
    transition('ready');
    const rect = field.getBoundingClientRect();
    if (rect.bottom > innerHeight || rect.top < 0) field.scrollIntoView({block:'center',behavior:'instant'});
  });
  start.addEventListener('click', () => {
    if (state !== 'paused') {
      score = scroll = altitude = vertical = jumpBuffer = glint = 0;
      obstacles = makeCourse();
    }
    transition('running');
  });
  pause.addEventListener('click', () => transition('paused'));
  exit.addEventListener('click', () => transition('idle'));
  jump.addEventListener('pointerdown', event => {
    if (event.isPrimary && event.button === 0) jumpBuffer = .12;
  });
  jump.addEventListener('click', event => { if (!event.detail) jumpBuffer = .12; });
  field.addEventListener('keydown', event => {
    if (state === 'idle' || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === 'Escape') transition('idle');
    if (event.key.toLowerCase() === 'p' && !event.repeat && (state === 'running' || state === 'paused')) {
      transition(state === 'running' ? 'paused' : 'running');
      return;
    }
    if (state !== 'running') return;
    if (event.target === jump && ['Space','ArrowUp','Enter'].includes(event.code)) {
      event.preventDefault();
      if (!event.repeat) jumpBuffer = .12;
    }
  });
  function suspend() {
    if (state === 'running') transition('paused',field.contains(document.activeElement));
    schedule();
  }
  document.addEventListener('visibilitychange', suspend);
  window.addEventListener('blur', suspend);
  field.addEventListener('focusout', event => {
    if (event.relatedTarget && !field.contains(event.relatedTarget) && state === 'running') suspend();
  });
  document.addEventListener('campus-theme',layout);
  reduced.addEventListener('change', () => { schedule(); paint(0); });
  field.hidden = false;
  layout();
  new ResizeObserver(layout).observe(field);
  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    if (visible) schedule();
    else suspend();
  }).observe(field);
})();
