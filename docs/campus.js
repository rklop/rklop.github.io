// Draw once per size and theme. Only the game moves these layers.
function drawCampus(width, height, night, scene, hero) {
  const {id, ice} = scene;
  const holiday = id === 'holiday';
  const autumn = id === 'harvest' || id === 'halloween';
  const ground = height - (ice ? 12 : 10);
  const compact = width < 320;
  let pen, decorations, seed = 1729;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const between = (a, b) => a + Math.floor(random() * (b - a + 1));
  function layer() {
    const sheet = document.createElement('canvas');
    sheet.width = width;
    sheet.height = height;
    pen = sheet.getContext('2d');
    pen.imageSmoothingEnabled = false;
    return sheet;
  }
  function box(x, y, w, h, color) {
    pen.fillStyle = color;
    pen.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function oval(x, y, rx, ry, color) {
    for (let i = -ry; i <= ry; i++) {
      const dx = Math.round(rx * Math.sqrt(1 - (i / (ry + .4)) ** 2));
      box(x - dx, y + i, 2 * dx + 1, 1, color);
    }
  }
  function line(x0, y0, x1, y1, color, thickness = 1) {
    const length = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= length; i++) {
      box(x0 + (x1 - x0) * i / length, y0 + (y1 - y0) * i / length, thickness, thickness, color);
    }
  }
  function ornament(name,x,base,size) {
    const h = Math.round(size * 12 / 14);
    pen.drawImage(campusIcons[name],Math.round(x - size / 2),base - h,size,h);
  }
  const snow = night ? '#e0edff' : '#ffffff';
  const snowShade = night ? '#819bd1' : '#b4cfeb';
  const bulbs = ['#ff6b75','#ffe686','#6fe6cb','#ffb0ca','#b5cdff'];
  function light(x,y,i) {
    const ink = bulbs[i % bulbs.length];
    if (night) box(x - 1,y - 1,4,4,ink + '30');
    box(x,y,2,2,ink);
    box(x,y,1,1,'#fffad6');
  }

  const distance = layer();
  if (night) {
    for (let i = 0; i < width / 5; i++) {
      const x = between(0,width), y = between(0,ground - 20);
      if (i % 19 === 0) {
        box(x - 1, y, 3, 1, '#a09bda');
        box(x, y - 1, 1, 3, '#a09bda');
      }
      box(x, y, 1, 1, i % 3 ? '#ddd3ff' : '#9790d2');
    }
  }
  function cloud(x, y, size) {
    const shade = night ? '#625e97' : '#c7dff8';
    const milk = night ? '#7671ad' : '#fbfdff';
    const fill = night ? '#696799' : '#ecf6ff';
    const length = Math.round(size * 4.3);
    box(x - length / 2, y, length, 1, shade);
    for (let i = 0; i < 7; i++) {
      const left = Math.round(x + (i - 3) * size * .52);
      const r = Math.max(2, Math.round(size * (1 - Math.abs(i - 3) * .22) * (.72 + random() * .45)));
      oval(left, y - 1, r + 2, r, milk);
      box(left - r, y - 1, r * 2, 3, fill);
      if (i % 2) box(left - r, y, r, 1, shade);
    }
    pen.clearRect(x - length, y + 2, length * 2, size + 2);
    box(x - length / 2 - 4, y - 1, 8, 2, milk);
    box(x + length / 2 - 5, y - 2, 9, 2, milk);
    box(x + length / 2 + 6, y - 1, 5, 1, milk);
  }
  cloud(width * .065,ground - 61,10);
  if (!compact) cloud(width * .38,ground - 49,7);
  cloud(width * .53,ground - 65,5);
  cloud(width * .925,ground - 57,12);

  if (id === 'halloween') {
    const moonX = Math.round(width * .47);
    oval(moonX,ground - 60,13,13,'#ffaf53');
    oval(moonX - 1,ground - 61,12,12,'#ffe5a0');
    for (const dx of [-16,3,12]) {
      const x = moonX + dx, y = ground - 60 + dx % 7;
      for (const side of [-1,1]) {
        line(x,y,x + 3 * side,y - 2,'#201831',2);
        line(x + 3 * side,y - 2,x + 5 * side,y - 1,'#201831');
      }
    }
  }
  if (id === 'festival') {
    for (const [pos,dy,r,color] of [[.45,58,15,'#ff9477'],[.56,66,8,'#ffd55f'],[.83,52,12,'#d6baff']]) {
      const cx = Math.round(width * pos);
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6;
        for (const s of [.4,.7,1]) {
          const dx = Math.cos(a) * r * s, rise = Math.sin(a) * r * s;
          box(cx + dx,ground - dy + rise + s * s * 3,2,2,s === .4 ? '#fff6b6' : color);
        }
      }
    }
  }
  if (id === 'clover') {
    const colors = ['#ff8994','#ffb858','#fff18c','#66dc93','#73beff','#ae93f4'];
    for (let i = 0; i < colors.length; i++) {
      const r = 45 - i * 2;
      for (let x = -r; x <= r; x++) {
        box(width * .44 + x,ground - 17 - Math.sqrt(r * r - x * x),1,3,colors[i] + (night ? '83' : 'b8'));
      }
    }
  }
  const peaks = ice
    ? (night ? ['#697fb4','#556ba7','#425988','#324973'] : ['#d8eafa','#b7d0e9','#9fbfe4','#7096bc'])
    : night
    ? ['#655e98','#57568a','#414976','#363e67']
    : ['#becaef','#a0b8e3','#82acda','#6b9fbc'];
  // The ridge line closes at the seam so it can scroll continuously.
  function ridge(base, amp, phase, color, shade) {
    let roughness = 0;
    for (let x = 0; x <= width; x++) {
      const a = x / width * Math.PI * 2;
      roughness = roughness * .84 + random() * 1.5 - .75;
      const curve = Math.cos(a * 3 + phase) * .52 + Math.sin(a * 5 + phase * 3) * .24 +
        Math.sin(a * 9 - phase) * .2 + Math.cos(a * 13 + phase) * .12;
      const y = Math.round(ground - base + amp * curve + roughness);
      box(x, y, 1, height, color);
      if (shade && random() < .64) {
        const start = y + between(2,5);
        line(x,start,x - 7,start + 5,shade);
      }
    }
  }
  ridge(36,14,.8,peaks[0]);
  ridge(28,13,-1.3,peaks[1],peaks[0]);
  ridge(21,11,2.7,peaks[2]);
  ridge(16,7,-.7,peaks[3]);

  const campus = layer();
  const treeLine = ground - 12;
  const backdrop = night ? ['#292f50','#384269','#475282'] : ['#508b94','#70b39c','#91c8ac'];
  for (let x = -3; x < width + 10; x += between(2,6)) {
    const y = treeLine - between(1,6);
    oval(x,y,between(3,8),between(4,8),backdrop[1]);
    oval(x - 1,y - 3,between(2,4),between(2,4),backdrop[2]);
    oval(x + 2,y + 3,between(3,5),between(3,5),backdrop[0]);
  }

  const brick = night ? '#67475e' : '#bf7062';
  const darkBrick = night ? '#382f4f' : '#8c5060';
  const tile = night ? '#202345' : '#555576';
  const trim = night ? '#c6bfea' : '#fff3d6';
  const wall = night ? '#918ab9' : '#e2d9d2';
  const shadow = night ? '#5c5c84' : '#ada9b8';
  const stone = night ? '#37375b' : '#736679';
  const dark = night ? '#181939' : '#403d60';
  const windowPane = () => night && random() < .65 ? '#ffd480' : dark;

  function hall(x,y,w,floors) {
    const top = y - floors * 6 - 2;
    box(x,top,w,y - top,brick);
    box(x + w - 5,top,5,y - top,darkBrick);
    box(x,top,w - 5,2,darkBrick);
    box(x + 3,top - 9,2,7,darkBrick);
    box(x + w - 10,top - 8,3,7,brick);
    for (let i = 0; i < 6; i++) box(x - 1 + i,top - i - 1,w + 2 - i * 2,1,tile);
    box(x - 1,top - 1,w + 2,1,wall);
    box(x + 5,top - 6,w - 10,1,stone);
    if (ice) {
      box(x + 4,top - 7,w - 8,2,snow);
      box(x - 1,top - 2,w + 2,1,snow);
      box(x + 2,top - 10,4,1,snow);
    }
    if (holiday) {
      for (let i = 0; i < w - 1; i += 4) light(x + i,top - 1,i / 4);
    }
    for (let i = 0; i < floors; i++) {
      for (let j = 2; j < w - 1; j += 5) {
        const wy = top + 2 + i * 6;
        box(x + j,wy,2,4,wall);
        box(x + j,wy,2,3,windowPane());
        box(x + j,wy + 1,2,1,stone);
      }
    }
    box(x,y - 1,w,1,shadow);
  }

  function chapel(cx,y) {
    // Johnson Chapel's columned portico, clock and cupola.
    const t = y - 23;
    box(cx - 16,t,38,22,darkBrick);
    box(cx - 16,t,31,22,brick);
    for (let i = 0; i < 26; i++) {
      box(cx + between(-15,13),t + between(2,20),2,1,darkBrick);
    }
    for (const dx of [-14,-9,7,12,17]) {
      for (const dy of [4,12]) {
        box(cx + dx,t + dy,3,6,wall);
        box(cx + dx + 1,t + dy,2,5,windowPane());
      }
    }
    box(cx - 3,y - 11,6,10,trim);
    box(cx - 2,y - 10,4,9,night ? '#ffc262' : '#285258');
    box(cx - 1,t + 6,3,3,wall);
    box(cx,t + 7,1,1,dark);
    for (let i = 0; i < 10; i++) {
      box(cx - 17 + i * 2,t - i,41 - i * 2,1,tile);
    }
    // The belfry sits behind the white pediment.
    const c = t - 23;
    box(cx - 7,c,16,18,shadow);
    box(cx - 7,c,13,18,wall);
    box(cx - 6,c + 1,11,14,trim);
    box(cx - 5,c + 1,1,13,wall);
    box(cx + 4,c + 1,1,13,wall);
    oval(cx,c + 7,4,4,stone);
    oval(cx,c + 7,3,3,dark);
    box(cx,c + 4,1,4,trim);
    box(cx,c + 7,3,1,trim);
    box(cx - 8,c - 1,18,2,wall);
    box(cx - 8,c - 2,18,1,trim);
    box(cx - 5,c - 10,12,8,shadow);
    box(cx - 5,c - 10,10,8,trim);
    for (const dx of [-3,1,5]) {
      box(cx + dx,c - 8,2,5,tile);
      box(cx + dx,c - 6,2,1,stone);
    }
    box(cx - 6,c - 11,14,2,wall);
    box(cx - 5,c - 12,12,1,tile);
    box(cx - 4,c - 14,10,2,tile);
    box(cx - 2,c - 15,6,1,tile);
    box(cx,c - 21,1,7,stone);
    box(cx + 1,c - 21,4,3,night ? '#b198ff' : '#6942ae');
    box(cx + 5,c - 20,3,3,night ? '#9574e9' : '#533487');
    for (let i = 0; i <= 8; i++) {
      box(cx - 18 + 2 * i,t - i,37 - 4 * i,1,trim);
      if (i < 7) box(cx - 14 + 2 * i,t - i,29 - 4 * i,1,wall);
    }
    box(cx - 18,t + 1,37,3,trim);
    box(cx - 18,t + 2,37,1,shadow);
    for (const dx of [-16,-7,5,14]) {
      box(cx + dx + 1,t + 4,3,18,darkBrick);
      box(cx + dx,t + 4,3,18,wall);
      box(cx + dx,t + 4,2,18,trim);
      box(cx + dx - 1,t + 4,5,1,trim);
      box(cx + dx - 1,t + 20,5,2,trim);
    }
    for (let i = 0; i < 3; i++) box(cx - 18 - i,y - 2 + i,38 + i * 2,1,i % 2 ? stone : wall);
    if (ice) {
      line(cx - 18,t - 1,cx,t - 10,snow,2);
      line(cx,t - 10,cx + 18,t - 1,snow,2);
      box(cx - 6,c - 12,14,1,snow);
      box(cx - 8,c - 3,18,1,snow);
      box(cx - 1,c - 16,4,1,snow);
    }
    if (holiday) {
      for (let j = -4; j <= 4; j++) light(cx + j * 4,t + 2,4 + j);
      oval(cx,t - 2,4,4,'#0c4c40');
      oval(cx,t - 3,3,3,'#198354');
      oval(cx,t - 3,1,1,trim);
      box(cx - 2,t,5,2,'#ed3d45');
      box(cx,t,1,1,'#ffe178');
    }
    if (id === 'graduation' || id === 'festival') {
      const inks = id === 'graduation' ? ['#9356e8','#ffce52','#ede3ff'] : ['#ed445b','#fff3e2','#4b91ee'];
      for (const sign of [-1,1]) {
        for (let i = 0; i < 50; i++) {
          const x = cx + sign * (9 + i);
          const ly = t - 11 + Math.round(Math.sin(i * Math.PI / 50) * 7);
          box(x,ly,1,1,stone);
          if (i % 6 < 4) box(x,ly + 1,1,5 - i % 6,inks[Math.floor(i / 6) % 3]);
        }
      }
    }
  }
  const center = Math.round(width * (compact ? .725 : .693));
  hall(center - 62,treeLine + 3,39,3);
  hall(center + 26,treeLine + 4,45,3);
  chapel(center,treeLine + 4);

  const greens = night ? [
    ['#1c2446','#283856','#324971','#3b5986','#5976a1'],
    ['#1a213c','#253156','#304e65','#366779','#507c8f'],
    ['#151c38','#212f49','#24485b','#365b74','#466b85']
  ] : [
    ['#315776','#367879','#57a277','#89c361','#b7d969'],
    ['#264968','#32676b','#488a65','#72b958','#a4d65b'],
    ['#254056','#2f6160','#39875e','#60ad54','#9aca4d']
  ];
  if (id === 'blossom') {
    greens[0] = night ? ['#452f62','#6a4276','#a15b97','#cf86bc','#f2b6e0']
      : ['#984c77','#cd75a0','#ec96b8','#ffbed8','#fff2eb'];
    greens[1] = night ? ['#49314e','#724570','#c06390','#df82ab','#ffbed0']
      : ['#954b68','#cd678c','#f3889c','#ffaac2','#ffd5d7'];
  } else if (autumn) {
    greens[0] = night ? ['#452338','#6d3049','#ab4d39','#e58035','#ffba4e']
      : ['#853939','#b84b35','#dc6626','#fc9631','#ffc14d'];
    greens[1] = night ? ['#381d40','#67233e','#993044','#c44732','#e56b36']
      : ['#772839','#983238','#ca3f26','#e95827','#ff8434'];
    greens[2] = night ? ['#30203e','#472438','#6b3645','#895045','#a45536']
      : ['#71343f','#a75138','#ca7032','#e78f37','#fbb13c'];
  } else if (id === 'clover' || id === 'berry') {
    greens[0] = night ? ['#123040','#124949','#1b6555','#398c68','#5ba878']
      : ['#1a5652','#147454','#1e9f58','#5bbc56','#92db6f'];
  } else if (id === 'sunflower' || id === 'orchard') {
    greens[1] = night ? ['#242540','#323855','#55604b','#7c7947','#ac984b']
      : ['#3f593e','#587341','#88923e','#b0b53e','#e9ce51'];
  }

  // Build uneven tufts with highlights on their upper-left faces.
  function leaves(x,y,r,colors) {
    oval(x,y,r,r,colors[0]);
    for (let i = 0; i < 10; i++) {
      const angle = Math.PI * i / 5;
      const dx = Math.round(Math.cos(angle) * r * .72);
      const dy = Math.round(Math.sin(angle) * r * .67);
      const s = Math.max(2,Math.round(r * (.28 + random() * .22)));
      oval(x + dx,y + dy,s,s,dy > 0 ? colors[0] : colors[2]);
    }
    oval(x,y - 1,r,r - 1,colors[1]);
    for (let i = 0; i < r * 3; i++) {
      const dx = between(-r,r), dy = between(-r,r);
      if (dx * dx + dy * dy > r * r) continue;
      const light = (-dy - dx * .45) / r;
      const tone = Math.max(1,Math.min(4,Math.round(2 + light * 1.6 + random() - .55)));
      const s = between(1,Math.max(2, Math.floor(r / 3)));
      oval(x + dx,y + dy,s,Math.max(1,s - 1),colors[tone]);
      if (tone > 1) box(x + dx - 1,y + dy - s,between(1,3),1,colors[Math.min(4,tone + 1)]);
    }
    for (let i = 0; i < r * 2; i++) {
      const dx = between(-r,r), dy = between(-r, Math.ceil(r / 2));
      if (dx * dx + dy * dy < r * r) box(x + dx,y + dy,between(1,2),1,colors[dy < 0 ? 4 : 2]);
    }
  }
  function fir(x,y,scale) {
    const h = Math.round(scale * 1.35);
    const top = y - h;
    const [shade,green,tip] = night ? ['#122542','#184454','#216162'] : ['#1c4958','#23655e','#368071'];
    box(x - 2,y - 8,5,9,'#49324b');
    for (let tier = 3; tier >= 0; tier--) {
      const start = top + Math.floor(h * tier * .18);
      const length = Math.floor(h * (.29 + .035 * tier));
      for (let j = 0; j < length; j++) {
        const half = Math.floor((j + 1) * (.58 + .12 * tier));
        const py = start + j;
        box(x - half,py,half * 2 + 1,2,shade);
        box(x - half,py,half + 2,1,green);
        if (j % 3 !== 0) box(x - half,py,Math.ceil(half / 2),1,tip);
        if (j > length - (scale < 24 ? 3 : 5)) {
          for (let k = -half; k <= half; k++) {
            const dip = Math.round(Math.sin(k * .73 + tier) * 1.2);
            box(x + k,py + dip,1,2,j >= length - 2 ? snowShade : snow);
          }
        }
      }
      if (holiday && scale > 18) {
        const radius = Math.max(2,Math.floor(length * (.32 + tier * .092)));
        for (let k = -radius; k <= radius; k += 4) {
          light(x + k,start + length - 7 + Math.round(Math.cos(k / radius * 2) * 1.5),tier + k + radius);
        }
      }
    }
    if (holiday && scale >= 25) {
      for (const [row, span] of [1,1,3,9,7,5,5,7].entries()) {
        box(x - Math.floor(span / 2),top - 7 + row,span,1,row < 5 ? '#ffe882' : '#ffb731');
      }
      box(x - 1,top - 4,3,2,'#fffce3');
      box(x - 1,top,3,1,green);
    } else {
      box(x - 1,top,3,3,snow);
    }
  }
  function tree(x,y,scale,palette = 0) {
    if (ice) return fir(x,y,scale);
    const colors = greens[palette];
    const bark = night ? '#201c3a' : '#624057';
    const light = night ? '#3d3550' : '#945c50';
    const top = y - scale;
    const thick = Math.max(2,Math.round(scale / 9));
    const h = Math.floor(thick / 2);
    box(x - h,top,thick,scale,bark);
    box(x - h,top,h,scale - 1,light);
    for (let i = 0; i < h; i++) box(x - h - i,y - h + i,thick + 2 * i,1,bark);
    line(x, y - scale * .25, x - scale * .3, top + scale * .39, bark, h);
    line(x, y - scale * .36, x + scale * .29, top + scale * .32, bark, h);
    const r = Math.max(3, Math.round(scale * .27));
    for (const [a,b,s] of [[0,1.5,1],[-.95,1.25,.8],[.93,1.15,.86],[.82,.35,.77],[-.53,.28,.96],[.06,-.33,.83]]) {
      leaves(Math.round(x + a * r), Math.round(top + b * r), Math.round(r * s), colors);
    }
    if (id === 'orchard') {
      for (const [a,b] of [[-.8,.4],[.2,-.6],[.5,1.2],[-.6,1.7],[1.25,.2]]) {
        const xx = x + Math.round(r * a), yy = top + Math.round(r * b);
        box(xx,yy,3,3,'#ed3542');
        box(xx,yy,1,1,'#ffcede');
        box(xx + 1,yy - 1,2,1,'#82bb3a');
      }
    }
  }

  const grass = ice ? [stone,shadow,snowShade,snow,trim] : autumn
    ? (night ? ['#4e293a','#66364b','#935045','#ba6341','#f7a657'] : ['#875438','#ac6d38','#cd8434','#eea743','#ffd467'])
    : night ? ['#223256','#33456a','#475e7d','#587795','#7491a1']
    : ['#3f854e','#62ad52','#86c957','#afdc60','#d6eb7b'];
  box(0,treeLine + 3,width,20,grass[2]);
  for (let i = 0; i < width / 6; i++) {
    box(between(0,width),treeLine + between(3,10),between(3,19),1,grass[between(1,3)]);
  }
  for (let x = 0; x <= width; x += between(6,14)) {
    if (Math.abs(x - center) > 19) leaves(x,treeLine,between(3,7),greens[0]);
  }
  for (const [position,size] of [[.12,18],[.28,21],[.41,25],[.47,16],[.89,21]]) {
    const x = Math.round(width * position);
    if (Math.abs(x - center) > 29 && !(compact && position < .38)) tree(x,ground - 6,size,0);
  }
  tree(center - 30,ground - 7,compact ? 17 : 25,1);
  tree(center + 33,ground - 7,compact ? 22 : 31,0);
  tree(Math.round(width * .98),ground - 5,compact ? 33 : 47,1);
  tree(Math.round(width * .046),ground - 4,compact ? 25 : 43,1);

  // Decorations sit up on the bank, behind the playable lane.
  if (ice) {
    for (let x = -6; x < width + 12; x += between(5,13)) {
      oval(x,ground - 5,between(8,20),between(3,6),snowShade);
      oval(x - 2,ground - 6,between(8,16),between(2,4),snow);
    }
    decorations = layer();
    if (holiday) {
      for (const at of (compact ? [.42,.91] : [.07,.39,.59,.85,.96])) {
        const x = Math.round(at * width);
        box(x - 10,ground - 14,8,7,'#145c58');
        box(x - 7,ground - 14,2,7,'#fff6a8');
        box(x - 11,ground - 15,10,2,'#38be8c');
        ornament('gifts',x + 2,ground - 7,13);
      }
    } else if (id === 'frost') {
      for (const pos of [.09,.4,.85]) ornament('snowmen',width * pos,ground - 6,21);
    } else {
      for (const pos of [.08,.38,.49,.85,.94]) {
        const x = Math.round(width * pos);
        line(x,ground - 9,x + 1,ground - 22,trim);
        ornament('hearts',x,ground - 21,12);
      }
    }
  } else if (id === 'graduation') {
    for (const sign of [-1,1]) {
      const x = center + sign * 22;
      line(x,treeLine - 1,x,treeLine - 18,trim);
      box(x,treeLine - 18,9,12,'#6430b4');
      box(x + 3,treeLine - 16,3,1,'#ffe89a');
      box(x + 2,treeLine - 15,1,6,'#ffe89a');
      box(x + 6,treeLine - 15,1,6,'#ffe89a');
      box(x + 3,treeLine - 12,3,1,'#ffe89a');
    }
  }
  const meadow = layer();
  if (ice) {
    // The top of the rink sits behind the blades. Long horizontal facets
    // and diagonal skate marks give the player a moving reference point.
    const [blue,mid,shine] = night ? ['#5589be','#77aed5','#c1ecff'] : ['#78bbdf','#a2daf4','#eaffff'];
    box(0,ground - 5,width,17,blue);
    box(0,ground - 4,width,10,mid);
    box(0,ground - 5,width,1,shine);
    box(0,ground + 8,width,1,mid);
    for (let i = 0; i < width / 3; i++) {
      const x = between(0,width), y = ground + between(-4,10);
      box(x,y,between(2,18),1,[mid,blue,shine][i % 3]);
      if (i % 6 === 0) line(x,y,x + 7,y - 2,shine);
    }
    box(0,ground + 11,width,1,night ? '#406497' : '#528ec9');
    return {distance, campus, meadow, decorations, ground};
  }
  for (let x = -2; x < width + 5; x += between(5,13)) {
    const r = between(2,6);
    if (Math.abs(x - center) > 13) leaves(x,ground - between(1,4),r,greens[1]);
  }
  for (const x of [0,7,width - 2,width - 15]) leaves(x,ground - 5,between(8,12),greens[2]);
  box(0,ground - 3,width,5,grass[2]);
  const flowers = autumn ? ['#ffbe59','#ec7336','#ffa335'] : night ? ['#c7acf7','#ffdd86','#a88ae2'] : ['#fffef2','#ffde52','#d2a2ff'];
  for (let x = 0; x < width; x += between(1,3)) {
    const y = ground - between(2,6);
    box(x,y,1,ground - y,grass[between(0,3)]);
    if (random() < .34) box(x + 1,y - 1,1,2,grass[3]);
    if (random() < .17) {
      const color = flowers[between(0,2)];
      box(x,y - 2,1,3,color);
      box(x - 1,y - 1,3,1,color);
      box(x,y - 1,1,1,'#fc9940');
    }
  }
  if (['clover','blossom','berry','sunflower','halloween','harvest'].includes(id)) {
    const meadowPen = pen;
    decorations = layer();
    const step = id === 'sunflower' ? 22 : 42;
    for (let x = 8; x < width; x += step + between(-6,6)) {
      if (Math.abs(x - hero) < 21) continue;
      const size = id === 'sunflower' ? between(10,15) : id === 'halloween' ? 12 : between(7,10);
      if (id === 'sunflower' || id === 'blossom') box(x - 1,ground - 11,2,10,'#358446');
      ornament(scene.item,x,ground - (id === 'sunflower' ? 7 : 3),size);
    }
    pen = meadowPen;
  }
  const dirt = night ? ['#171932','#2b2342','#423355','#564362']
    : ['#613f51','#865050','#a9634f','#d28b5c'];
  box(0,ground,width,10,dirt[1]);
  box(0,ground,width,4,grass[0]);
  box(0,ground,width,2,grass[3]);
  box(0,ground + 2,width,1,grass[1]);
  box(0,ground + 4,width,1,dirt[0]);
  for (let x = 0; x < width; x += between(1,4)) {
    const d = between(0,2);
    box(x,ground,between(1,3),1,grass[4]);
    box(x,ground + 3,2,d + 1,grass[0]);
    box(x,ground + 4 + d,2,1,dirt[0]);
    box(x,ground + between(6,9),between(1,3),1,dirt[between(2,3)]);
  }
  return { distance, campus, meadow, decorations, ground };
}
