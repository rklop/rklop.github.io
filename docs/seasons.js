// Index 0 is the original scene. The rest follow the calendar, January to December.
const campusCalendar = (() => {
  const scenes = [
    {id:'classic', name:'Classic', title:'Mammoth Dash', item:'books'},
    {id:'frost', name:'January', title:'Frosty Crossing', item:'snowmen', ice:true, weather:'snow', night:'#375885', day:'#c8e9ff'},
    {id:'valentine', name:'February', title:'Sweetheart Skate', item:'hearts', ice:true, weather:'snow', night:'#774568', day:'#ffdae4'},
    {id:'clover', name:'March', title:'Clover Chase', item:'clovers', night:'#2e6168', day:'#d1f3dc'},
    {id:'blossom', name:'April', title:'Cherry Blossom Run', item:'tulips', weather:'petals', night:'#724b81', day:'#ffe2ed'},
    {id:'graduation', name:'May', title:'Graduation Day', item:'books', icon:'cap', weather:'confetti', night:'#59449a', day:'#e4dbff'},
    {id:'berry', name:'June', title:'Strawberry Fields', item:'berries', weather:'fireflies', night:'#315d75', day:'#c3eeff'},
    {id:'festival', name:'July', title:'Summer Festival', item:'beach balls', night:'#48488f', day:'#aedfff'},
    {id:'sunflower', name:'August', title:'Sunflower Trail', item:'sunflowers', weather:'fireflies', night:'#785064', day:'#ffebbf'},
    {id:'orchard', name:'September', title:'Apple Picking', item:'apples', night:'#51547c', day:'#d7e5fa'},
    {id:'halloween', name:'October', title:'Pumpkin Dash', item:'pumpkins', weather:'leaves', night:'#613f80', day:'#ffd6a8'},
    {id:'harvest', name:'November', title:'Acorn Harvest', item:'acorns', weather:'leaves', night:'#734352', day:'#ffe4c9'},
    {id:'holiday', name:'December', title:'Holiday Skate', item:'gifts', ice:true, weather:'snow', night:'#355783', day:'#c9e8ff'}
  ];

  // A shared preview link takes precedence for this visit only.
  const url = new URL(location.href);
  const valid = key => key === 'auto' || key === 'classic' || /^(?:[1-9]|1[0-2])$/.test(key);
  let choice = url.searchParams.get('month');
  if (!valid(choice)) {
    try { choice = localStorage.getItem('campus-scene'); } catch {}
  }
  if (!valid(choice)) choice = 'auto';
  const current = () => scenes[new Date().getMonth() + 1];
  return {
    scenes, current,
    get choice() { return choice; },
    get scene() {
      if (choice === 'auto') return current();
      return choice === 'classic' ? scenes[0] : scenes[Number(choice)];
    },
    select(key) {
      if (!valid(key)) return;
      choice = key;
      try { localStorage.setItem('campus-scene', choice); } catch {}
      const address = new URL(location.href);
      if (address.searchParams.has('month')) {
        address.searchParams.delete('month');
        try { history.replaceState(history.state, '', address); } catch {}
      }
    }
  };
})();

// The calendar, campus, course and squirrel accessories share a pixel palette.
const campusIcons = (() => {
  const inks = {
    '#':'#231934', w:'#fff9ec', i:'#9bdfff', b:'#408bc6', B:'#244477',
    r:'#f33949', R:'#a11d44', p:'#ff96bc', o:'#ff922b', O:'#ca5119',
    y:'#ffdb4c', Y:'#ffed9d', g:'#60d452', G:'#168957', d:'#125448',
    v:'#8a59d5', V:'#583195', l:'#cdadff', a:'#b36039', A:'#663449', t:'#f0aa61'
  };
  const art = {
    snowmen: [
      '    #####', '    #BBB#', '   ##rrr##', '    #www#', '   #w#w#w#', '   #wwwoo#',
      '    #rrr##', '  ##wwwirr#', '  #ww#wwir#', '  #wwwwii#', '  #ii#iii#', '   ######'
    ],
    hearts: [
      '  ####  ####', ' #pppr##prrr#', '#pwwprrrprrrR#', '#pwpprrrrrrrR#',
      '#pprrrrrrrrRR#', '#prrrrrrrrrRR#', ' #rrrrrrrrRR#', '  #rrrrrrRR#',
      '   #rrrrRR#', '    #rrRR#', '     #RR#', '      ##'
    ],
    clovers: [
      '   ##    ##', '  #gg#  #gg#', ' #gggg##ggG#', ' #gggG##gGG#',
      '  #GGGggGG#', ' ##gggGGggg##', '#ggggG#GgggG#', '#gGGG# #GGGG#',
      ' #### Gd ###', '     #Gd#', '     #G#', '     ##'
    ],
    tulips: [
      '  #  ##  #', '  #p#rr#p#', '  #prrrrR#', '  #prrrRR#', '   #rrRR#',
      ' #  ####   #', ' #g#  G  #g#', ' #gg# G #gG#', '  #gg#G#GG#',
      '   #gGGGG#', '    #GGG#', '     ###'
    ],
    cap: [
      '      ##', '    ##ll##', '  ##lvvvvv##', '##lvvvvvvvVV##', '#vvvvvlyvvVVV#',
      ' ##vvvvyyVV##', '  ###vVV##y#', '  #VV###V#y#', '  #VvvvvV#y#',
      '   #VvvV##yy#', '    ##### yy', '          ##'
    ],
    berries: [
      '    ## ##', '  ##gG#Gg##', '  #ggggggg#', ' ##RggGggRR#', '#prrrGrrrRrR#',
      '#pryrrryrrrR#', '#rrrryrrryRR#', ' #ryrrrrrrR#', '  #rrryrrR#',
      '   #ryrrR#', '    #rrR#', '     ###'
    ],
    'beach balls': [
      '     ####', '   ##wrry##', '  #iwwrryyg#', ' #ibwwrryygg#', ' #ibbbwwygGG#',
      ' #bbbbwwwGGG#', ' #bbbbwwwGGG#', ' #bbbwrrwwGG#', ' #BwwrrrwwwG#',
      '  #Bwwwrrww#', '   ##wwrr##', '     ####'
    ],
    sunflowers: [
      '     #  #', '  ##yo##oy##', '  #yyoAAoyy#', ' #yoAAaaAAoy#', ' #yoAaAaAAoy#',
      '  #yoAAAAoy#', '  ##yyoooy##', ' #  ##yy##  #', ' #g#  GG  #g#',
      '  #gg#GG#gG#', '   #gGGGGG#', '    ######'
    ],
    apples: [
      '      ## ##', '     #a##gg#', '      #aGG#', '   ####a###', '  #pprrrprR#',
      ' #pwwrrrrrrR#', ' #pwrrrrrrrR#', ' #prrrrrrrrR#', ' #rrrrrrrrRR#',
      '  #rrrrrrRR#', '  #RrrRRrRR#', '   ###  ###'
    ],
    pumpkins: [
      '       ##', '      #G#', '   ###G###', '  #yooyoOo##', ' #yoooyoooOO#',
      '#yoo#oooo#ooO#', '#yo##ooo##ooO#', '#ooooo##ooooO#', '#yo#oooooo#oO#',
      ' #oo##oo##oO#', '  #ooO##oOO#', '   ########'
    ],
    acorns: [
      '       ##', '      #a#', '   ####a###', '  #ataataaa#', ' #aaAAaaAaAA#',
      ' #AAaAAaAAAA#', '  ##########', '  #ttytttaa#', '  #tyttttaa#',
      '   #ttttaa#', '    #aaaA#', '     ####'
    ],
    gifts: [
      '   ###  ###', '  #yoy##yoy#', '  #oyyyyyyo#', ' ############',
      ' #prrryyrrrR#', ' #rrrryyrrrR#', ' #RRRRooRRRR#', '  #prryyrrR#',
      '  #rrryyrrR#', '  #rrryyrrR#', '  #RRRooRRR#', '  ##########'
    ],
    beanie: [
      '      ###', '     #www#', '     #wwi#', '    ##ii##',
      '   #iibbbb#', '  #ibbbbbbB#', '  #ibwbbwbB#', '  #bbbbbbBB#',
      ' #wwwwwwwwwi#', ' #iiiiiiiiib#', '  ##########'
    ],
    heartBand: [
      '    ##  ##', '   #pp##rr#', '  #pwprrrrR#', '  #prrrrrrR#',
      '   #rrrrrR#', '    #rrrR#', '  ###RrR###', ' #ppppppppr#', '  #########'
    ],
    topHat: [
      '  ##########', '  #gggggggG#', '  #ggGGGGGd#', '   #gGGGGd#',
      '   #gGGGGd#', '   ##yyy###', '   ##y#y###', ' ###dyyyGd###',
      '#ggggggggggGG#', ' ############'
    ],
    blossoms: [
      '       ##', '  ##  #ww# ##', ' #ww##wppw#g#', '#wppwpwyypp#',
      '#pyyp#rppwGG#', ' #ppwG#ww#gG#', '#gwwGgG##GG#', ' ##########'
    ],
    berryCap: [
      '       ##', '    ###g# #', '   #ggGggg#', '  ##rggGGR#',
      '  #prrGrrrR#', ' #pryrrryrR#', ' #rrrryrrrR#', ' #ryrrrryrRR#',
      ' #rrryrrrrRR#', '  ##########'
    ],
    shades: [
      ' ###########', '#rrrrrrrrrrrr#', '#rwiib#r#####', '#riibB#r#',
      ' #rBB#r#', '  #rrr#', '   ###'
    ],
    sunHat: [
      '    ######', '   #YYYyt#y#', '   #Yyytyyyy#', '   #yytyyAAoy#',
      '   #GGGgoAAy#', ' ##ggGGGyyyo#', '#YYYyyyyyyoyy#', '#tttttttttttt#',
      ' ############'
    ],
    appleBeret: [
      '     ##  ####', '     #t##ggg#', '      #aggG#', '    ###a###',
      '  ##pprrrrr#', ' #pwwrrrrrrR#', ' #prrrrrrrRR#', '  #rrrrrrRR#',
      '   #RRRRRR#', '    ######'
    ],
    witchHat: [
      '        #####', '       #llvvV#', '      #lvV###', '     #lvvV#',
      '     #lvvV#', '    #lvvvVV#', '    #vvvVVV#', '   #ooyyooo#',
      '   #OOyyOOO#', ' ##vvvvvvvVV#', '#llvvvvvvVVVV#', ' ############'
    ],
    scarf: [
      '       #######', '      #rrryrr#', '     #rrryyr#', '    #rrRR###',
      '    #yrR#  ##', '   #yyR####y#', '   #rrRrrryr#', '   #rrRRRyrR#',
      '  #yyy######', '  #rrR#', ' #rrR#', ' #ryR#',
      '#ryyR#', '#rrR#', ' #RR#', '  ##'
    ],
    elfHat: [
      '     #####', '    #ggggG#', '   #ggggGGG#', '  #gggGGd#G#',
      '  #gggGG# ###', ' #gggGGd##Yyy#', ' #ggGGGG##yyo#', ' #wwwwwww####',
      '#prwrrrwrrR#', '#rwrrrwrrrR#', ' ##########'
    ]
  };
  const sprites = {};
  for (const [name, rows] of Object.entries(art)) {
    const sprite = document.createElement('canvas');
    sprite.width = 14;
    sprite.height = rows.length;
    const ctx = sprite.getContext('2d');
    if (!ctx) continue;
    rows.forEach((row,y) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] === ' ') continue;
        ctx.fillStyle = inks[row[x]];
        ctx.fillRect(x,y,1,1);
      }
    });
    sprites[name] = sprite;
  }
  return sprites;
})();
