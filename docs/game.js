(() => {
  const field = document.querySelector('#campus');
  const get = id => field.querySelector('#' + id);
  const canvas = get('view');
  const pen = canvas.getContext('2d');
  if (!pen || typeof drawCampus !== 'function') return;
  const play = get('play'), jump = get('jump'), duck = get('duck'), start = get('start');
  const panel = field.querySelector('.prompt'), hud = field.querySelector('.controls');
  const pause = get('pause'), exit = get('exit');
  const status = get('updates');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let best = 0;
  try {
    const saved = Number(localStorage.getItem('mammoth-best'));
    if (Number.isSafeInteger(saved) && saved > 0) best = saved;
  } catch {}

  const colors = {
    '#':'#251937', p:'#8050cb', s:'#51327e', h:'#b88cf5',
    w:'#fff8de', t:'#ffcd76', r:'#e37a90'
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
  const crouch = [
    '           ### ##',
    '     ######hhp#hh###',
    '   ##hhhhhpppppppppp#',
    '  #hppp####pppppppppp#',
    ' #pppp#hppp#ppppp##pp#',
    '#ppppp#pppp#ppppp#wpp#',
    '#pppppp#pps#pppprrppp#   #',
    '#spppppp###pppptpp#pp####p#',
    ' #sssppppppppp#ww##pppppp#',
    ' #ssttt#ssssstt#www######',
    '  ############# ###'
  ];
  // Amherst's black squirrels get a silver edge against the trees at night.
  const fur = {
    '#':'#090911', b:'#1b1a22', h:'#474650', g:'#757481', w:'#fff8de'
  };
  const squirrel = [
    '                      ++++++',
    '                    ++hhhhhb++',
    '                   +hhbbbbbbb#',
    '                  +hbbbbb####b#',
    '      ++  ++     +hbbb###   ###',
    '     +hh++bh+    +bbbb##     #',
    '   ++hbbbbbb+++++hbbb##',
    '  +hhbbbbbbbhhhhbbbb##',
    '  #bb##bbbbbbbhhbbb###',
    ' +hgb#wbbbbbbbbb####b++',
    '##ggghhbb##bbb##bbhhhhb#',
    ' #gggggghh#####hhh#####',
    '  ##hhgggghhhhhhh#',
    ' ##hbbb#ggggghhh+',
    ' #bbb## +++ggg++',
    '  +++      +++'
  ];
  function glider(x, seconds) {
    const edge = mode() ? '#d5d3f2' : fur['#'];
    const wave = reduced.matches ? 0 : Math.sin(seconds * 6);
    const y = scenery.ground - 13 - squirrel.length + Math.round(wave);
    for (let row = 0; row < squirrel.length; row++) {
      for (let col = 0; col < squirrel[row].length; col++) {
        const pixel = squirrel[row][col];
        if (pixel === ' ') continue;
        const tail = col > 21 && row < 7 ? Math.round((col - 21) * wave / 5) : 0;
        pen.fillStyle = pixel === '+' ? edge : fur[pixel];
        pen.fillRect(x + col, y + row + tail, 1, 1);
      }
    }
  }
  function actor(x, y, seconds, running) {
    const sprite = ducking ? crouch : mammoth;
    const bob = !reduced.matches && !running && !ducking && seconds % 2.6 > 1.9 ? -1 : 0;
    const blink = !reduced.matches && seconds % 4.5 > 4.32;
    const step = running && altitude === 0 ? Math.round(Math.sin(seconds * 20)) : 0;
    x = Math.round(x - 12);
    y = Math.round(y - sprite.length);
    pen.fillStyle = '#1c223950';
    pen.fillRect(x,scenery.ground - 1,23,2);
    for (let row = 0; row < sprite.length; row++) {
      for (let col = 0; col < sprite[row].length; col++) {
        let pixel = sprite[row][col];
        if (pixel === ' ') continue;
        if (blink && !ducking && (row === 6 || row === 7) && (col === 17 || col === 18)) pixel = 'p';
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
  const obstacles = [];
  let spawned = 0, streak = 0, difficulty = 0;
  let altitude = 0, vertical = 0, glint = 0;
  let ducking = false, duckTime = 0, duckKey = false, duckPointer = null;
  let score = 0, scroll = 0, previous = 0, frame, jumpBuffer = 0;
  const mode = () => document.documentElement.dataset.theme === 'night';
  // Keep at least 0.85 seconds of warning, even on narrow screens.
  function pace() {
    return Math.min(150 + 104 * difficulty, Math.max(1, width - hero - 14) / (1.22 - .37 * difficulty));
  }
  function layout() {
    const bounds = field.getBoundingClientRect();
    if (bounds.width < 1 || bounds.height < 1) return;
    // Reserve at least 90 rows so the flag and clouds clear the canvas edge.
    const unit = Math.min(3, bounds.height / 90);
    const nextWidth = Math.max(1, Math.round(bounds.width / unit));
    if (state === 'running' && nextWidth !== width) transition('paused');
    const oldSpeed = width && pace();
    width = canvas.width = nextWidth;
    height = canvas.height = Math.round(bounds.height / unit);
    hero = Math.round(width < 320 ? width * .2 : Math.max(width * .18, (width - 1080 / unit) / 2 + 32));
    if (oldSpeed && oldSpeed !== pace()) {
      // Preserve reaction time past the collision zone on rotation.
      for (const obstacle of obstacles) {
        if (obstacle.x > 8) obstacle.x = 8 + (obstacle.x - 8) * pace() / oldSpeed;
      }
    }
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
      const x = Math.round(hero + obstacle.x);
      if (x < -32 || x >= width) continue;
      if (obstacle.flying) glider(x, seconds);
      else books(x,obstacle.size);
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
    get('score').textContent = 'Score ' + score;
    get('best').textContent = best ? 'Best ' + best : '';
  }
  function resetRun() {
    obstacles.length = 0;
    spawned = streak = difficulty = 0;
    score = scroll = altitude = vertical = jumpBuffer = glint = duckTime = 0;
    ducking = false;
    duck.classList.remove('active');
  }
  function transition(next, moveFocus = true, collision = '') {
    const record = score > best;
    if (record) {
      best = score;
      try { localStorage.setItem('mammoth-best', String(best)); } catch {}
    }
    duckPointer = null;
    duckKey = false;
    jumpBuffer = 0;
    if (next === 'paused' && ducking) duckTime = Math.max(duckTime, .4);
    state = next;
    const idle = next === 'idle', moving = next === 'running';
    play.hidden = !idle;
    hud.hidden = idle;
    jump.hidden = duck.hidden = pause.hidden = !moving;
    panel.hidden = idle || moving;
    if (idle || next === 'ready') resetRun();
    updateScore();
    if (!panel.hidden) {
      const guide = matchMedia('(pointer: coarse)').matches
        ? 'Tap to jump over books.\nTap Duck to slide under flying squirrels.'
        : 'Click or press Space to jump over books.\nHold ↓ to duck under flying squirrels.';
      const message = {
        ready: ['Mammoth Dash', guide, 'Start run'],
        paused: ['Paused', guide, 'Resume'],
        lost: [collision, (record ? 'New best! ' : '') + score + (score === 1 ? ' obstacle cleared.' : ' obstacles cleared.'), 'Try again']
      }[next];
      get('message').textContent = message[0];
      get('instructions').textContent = message[1];
      start.textContent = message[2];
      status.textContent = message.slice(0,2).join(' ');
      if (moveFocus) start.focus({preventScroll:true});
    } else {
      status.textContent = idle ? '' : 'Running. Tap or press Space to jump. Press Down to duck. Press P to pause.';
      (idle ? play : jump).focus({preventScroll:true});
    }
    paint(performance.now() / 1000);
    schedule();
  }

  function extendCourse(speed) {
    // Keep just the visible stretch and one obstacle past the right edge.
    // Start with two books and a squirrel. Limit repeated hazards after that.
    let last = obstacles[obstacles.length - 1];
    while (!last || last.x < width - hero) {
      let flying = spawned === 2;
      if (spawned > 2) {
        flying = streak >= (last.flying ? 2 : 3) ? !last.flying : Math.random() < .4;
      }
      streak = last && last.flying === flying ? streak + 1 : 1;
      // Even at top speed there is time to land before the next obstacle.
      const interval = 1.44 - .44 * difficulty + Math.random() * .38;
      const x = last ? last.x + speed * interval : speed * 1.85;
      const size = !flying && spawned > 2 && Math.random() < .55 ? 3 : 2;
      last = {x, flying, size, cleared:false};
      obstacles.push(last);
      spawned++;
    }
  }
  function tick(dt) {
    if (jumpBuffer > 0 && !altitude) {
      vertical = 155;
      jumpBuffer = 0;
      duckTime = 0;
    }
    jumpBuffer = Math.max(0, jumpBuffer - dt);
    duckTime = Math.max(0, duckTime - dt);
    glint = Math.max(0, glint - dt);
    vertical -= 420 * dt;
    altitude = Math.max(0,altitude + vertical * dt);
    if (!altitude) vertical = 0;
    const low = !altitude && (duckKey || duckPointer !== null || duckTime > 0);
    if (low !== ducking) {
      ducking = low;
      duck.classList.toggle('active', low);
    }

    difficulty = Math.min(1, difficulty + dt / 50);
    const speed = pace();
    extendCourse(speed);
    scroll += speed * dt;
    for (const item of obstacles) {
      item.x -= speed * dt;
      if (item.cleared) continue;
      // The curled tail, outstretched trunk and book corners are forgiving.
      const behind = item.flying ? -27 : -22;
      if (item.x < behind) {
        item.cleared = true;
        score++;
        glint = .42;
        updateScore();
        status.textContent = 'Score ' + score;
      } else if (item.x < 6 && (item.flying ? !ducking : altitude < item.size * 5 - 1)) {
        transition('lost', true, item.flying ? 'Flying squirrel!' : 'Hit the books!');
        return;
      }
    }
    if (obstacles[0].x < -hero - 32) obstacles.shift();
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
      resetRun();
      extendCourse(pace());
    }
    transition('running');
  });
  pause.addEventListener('click', () => transition('paused'));
  exit.addEventListener('click', () => transition('idle'));
  jump.addEventListener('pointerdown', event => {
    if (event.isPrimary && event.button === 0) jumpBuffer = .12;
  });
  jump.addEventListener('click', event => { if (!event.detail) jumpBuffer = .12; });
  // A tap lasts through a glide. Holding the button or key stays low.
  function tuck() {
    duckTime = .75;
    jumpBuffer = 0;
    if (altitude > 0) vertical = Math.min(vertical, -110);
  }
  duck.addEventListener('pointerdown', event => {
    if (event.button !== 0 || duckPointer !== null) return;
    event.preventDefault();
    duck.setPointerCapture(event.pointerId);
    duckPointer = event.pointerId;
    tuck();
  });
  duck.addEventListener('lostpointercapture', event => {
    if (duckPointer === event.pointerId) duckPointer = null;
  });
  duck.addEventListener('click', event => { if (!event.detail) tuck(); });
  const duckKeys = ['ArrowDown','KeyS'];
  field.addEventListener('keyup', event => {
    if (duckKeys.includes(event.code)) duckKey = false;
  });
  field.addEventListener('keydown', event => {
    if (state === 'idle' || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === 'Escape') transition('idle');
    if (event.key.toLowerCase() === 'p' && !event.repeat && (state === 'running' || state === 'paused')) {
      transition(state === 'running' ? 'paused' : 'running');
      return;
    }
    if (state !== 'running') return;
    if (duckKeys.includes(event.code)) {
      event.preventDefault();
      if (!event.repeat) {
        duckKey = true;
        tuck();
      }
    } else if (['ArrowUp','KeyW'].includes(event.code) ||
               (event.target === jump && ['Space','Enter'].includes(event.code))) {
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
