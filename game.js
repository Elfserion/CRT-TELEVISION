const $ = id => document.getElementById(id);
const cv = $('c'), g = cv.getContext('2d'), W = cv.width, H = cv.height;
const C = { pink:'#ff3d9a', cyan:'#22e6ff', yellow:'#ffe14d', green:'#4dff88', purple:'#8a5cff' };

/* ---------- sound ---------- */
let ac, sound = true;
function beep(f = 440, d = .1, type = 'square', v = .05) {
  if (!sound) return;
  ac = ac || new (window.AudioContext || window.webkitAudioContext)();
  if (ac.state === 'suspended') ac.resume();
  const o = ac.createOscillator(), a = ac.createGain();
  o.type = type; o.frequency.value = f;
  a.gain.setValueAtTime(v, ac.currentTime);
  a.gain.exponentialRampToValueAtTime(.001, ac.currentTime + d);
  o.connect(a).connect(ac.destination); o.start(); o.stop(ac.currentTime + d);
}
$('snd').onclick = () => { sound = !sound; $('snd').textContent = sound ? '🔊 Sound: on' : '🔇 Sound: off'; };

/* ---------- confetti ---------- */
const cf = $('confetti'), cg = cf.getContext('2d');
let bits = [];
function party() {
  cf.width = innerWidth; cf.height = innerHeight;
  for (let i = 0; i < 140; i++) bits.push({ x: innerWidth/2, y: innerHeight/2, vx: (Math.random()-.5)*16, vy: -Math.random()*14, c: Object.values(C)[i%5], life: 110 });
  [523,659,784,1047].forEach((f,i) => setTimeout(() => beep(f,.18,'triangle',.08), i*110));
}

/* ---------- drawing helpers ---------- */
function text(s, x, y, size = 20, color = '#fff', align = 'center') {
  g.fillStyle = color; g.font = `bold ${size}px "Trebuchet MS",sans-serif`; g.textAlign = align; g.fillText(s, x, y);
}
function dot(x, y, r, color, glow = 0) {
  g.save(); g.shadowColor = color; g.shadowBlur = glow; g.fillStyle = color;
  g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore();
}
function box(x, y, w, h, color) { g.fillStyle = color; g.fillRect(x, y, w, h); }
function tube() { // glass tube shape
  g.save(); g.strokeStyle = '#9fdcff88'; g.lineWidth = 4; g.beginPath();
  g.moveTo(40,180); g.lineTo(380,180); g.lineTo(820,40); g.lineTo(820,420); g.lineTo(380,280); g.lineTo(40,280); g.closePath(); g.stroke(); g.restore();
}
function slider(label, min, max, val, on) {
  const l = document.createElement('label'), s = document.createElement('span'), i = document.createElement('input');
  i.type = 'range'; i.min = min; i.max = max; i.value = val;
  const upd = () => { s.textContent = label(+i.value); on(+i.value); };
  i.oninput = upd; l.append(s, i); $('ctrl').append(l); upd(); return i;
}
function btn(t, fn) { const b = document.createElement('button'); b.textContent = t; b.onclick = fn; $('ctrl').append(b); return b; }

/* ---------- status ---------- */
let level = 0, draw = () => {}, won = false;
const done = new Set();
function win(msg) {
  if (won) return;
  won = true; done.add(level); party();
  $('msg').textContent = '🎉 ' + msg;
  $('fact').classList.remove('hide');
  if (level < LEVELS.length - 1) $('next').classList.remove('hide');
  renderNav();
}

/* ---------- level ---------- */
const LEVELS = [
{
  name: '1. Heat', title: '🔥 Mission 1: Wake up the electrons',
  task: 'HOLD the heater button until the cathode is hot enough and 40 electrons jump out.',
  fact: 'At the back of the tube is the <b>cathode</b>, a specially coated metal heated by a filament. Heat gives electrons on its surface enough energy to break free. This is called <b>thermionic emission</b>. That is why old CRT TVs need to "warm up" before the picture appears.',
  setup() {
    let heat = 0, hold = false, count = 0; const es = [];
    const b = btn('🔥 Hold to heat', () => {});
    b.onpointerdown = e => { hold = true; b.setPointerCapture(e.pointerId); };
    b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => hold = false;
    b.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') hold = true; };
    b.onkeyup = b.onblur = () => hold = false;
    return t => {
      heat = Math.max(0, Math.min(100, heat + (hold ? .7 : -.35)));
      if (heat > 55 && Math.random() < (heat-50)/90) {
        es.push({ x: 290, y: 190 + Math.random()*80, vx: 1 + Math.random()*2, vy: (Math.random()-.5)*2 });
        if (!won) { count++; beep(500 + count*15, .04, 'sine'); }
      }
      box(180,170,100,120, `rgb(${90+heat*1.65},${60+heat*.6},90)`);
      g.save(); g.strokeStyle = `hsl(${heat*.45},100%,${25+heat*.4}%)`; g.shadowColor = '#ff8a00'; g.shadowBlur = heat/2; g.lineWidth = 6;
      g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo(110 + (i%2)*45, 180 + i*12.5); g.stroke(); g.restore();
      text('filament', 130, 320); text('cathode', 235, 320);
      for (let i = es.length-1; i >= 0; i--) {
        const e = es[i]; e.x += e.vx; e.y += e.vy + Math.sin(t/100+i)*.5;
        dot(e.x, e.y, 7, C.cyan, 16); text('−', e.x, e.y+5, 14, '#000');
        if (e.x > W) es.splice(i,1);
      }
      box(250,400,400,22,'#fff2'); box(250,400,heat*4,22, heat > 55 ? C.green : C.yellow);
      text(`Cathode temperature ${Math.round(heat)}%`, 450, 385);
      text(`Free electrons: ${Math.min(count,40)} / 40`, 450, 60, 28, C.yellow);
      if (count >= 40) win('The electrons are free!');
    };
  }
},
{
  name: '2. Speed up', title: '🚀 Mission 2: Launch to the screen',
  task: 'Set the anode voltage. Too low: dim. Too high: dangerous. Pick between 23 and 27 kV, then press Fire!',
  fact: 'The <b>anode</b>, at a very high positive voltage (about 25,000 volts in a color TV), pulls the negatively charged electrons. They race at up to about <b>30% of the speed of light</b> through a vacuum. The vacuum matters so electrons don’t crash into air molecules. ⚠️ Never open a CRT TV: it can hold a dangerous high-voltage charge even when unplugged.',
  setup() {
    let kv = 5, shot = null, flash = 0, bright = 0;
    slider(v => `⚡ Anode voltage: ${v} kV`, 1, 35, 5, v => kv = v);
    btn('🚀 Fire!', () => { shot = { x: 130, v: 2 + kv*.55, kv }; beep(200 + kv*20, .25, 'sawtooth'); });
    return () => {
      tube(); box(60,200,70,60,C.pink); text('electron gun', 100, 320, 18);
      box(400,150,16,55,C.yellow); box(400,255,16,55,C.yellow); text('anode +', 408, 135, 18, C.yellow);
      box(808,45,12,370, `rgba(77,255,136,${.15 + flash*bright})`); text('screen', 790, 445, 18);
      flash *= .97;
      if (flash > .02) dot(808, 230, 8 + 40*flash*bright, C.green, 80*flash);
      if (shot) {
        shot.x += shot.v;
        for (let i = 0; i < 6; i++) dot(shot.x - i*shot.v*1.5, 230, 7-i, C.cyan, 15);
        if (shot.x >= 808) {
          flash = 1; bright = Math.min(1, shot.kv/27);
          const k = shot.kv; shot = null;
          if (k >= 23 && k <= 27) win('Perfect! A bright dot appears on the screen!');
          else $('msg').textContent = k < 23 ? '😴 Too dim... the electrons are too slow.' : '😵 Too much! Lower the voltage.';
        }
      }
    };
  }
},
{
  name: '3. Steer', title: '🧲 Mission 3: Steer with magnets',
  task: 'Adjust the current in two coils to bend the beam. Hit 4 stars!',
  fact: 'Around the neck of the tube sit the <b>deflection coils (yoke)</b>. Current in them creates magnetic fields that bend the electrons (the <b>Lorentz force</b>). One pair controls left–right, the other up–down. Change the current and the dot of light moves.',
  setup() {
    let ix = 0, iy = 0, hits = 0, stay = 0, x = 450, y = 230;
    const stars = [[220,110],[690,340],[650,90],[250,370]];
    slider(v => `↔️ Horizontal coil: ${v}`, -100, 100, 0, v => ix = v);
    slider(v => `↕️ Vertical coil: ${v}`, -100, 100, 0, v => iy = v);
    return t => {
      box(100,30,700,400,'#0b2b22'); text('SCREEN (front view)', 450, 55, 16, '#8fb');
      x += (450 + ix*3 - x)*.15; y += (230 - iy*1.8 - y)*.15;
      // magnetic coils
      [[60,230,ix],[840,230,ix],[450,14,iy],[450,446,iy]].forEach(([a,b,i]) => dot(a,b,8 + Math.abs(i)/12, i >= 0 ? C.pink : C.cyan, Math.abs(i)/3));
      const s = stars[hits];
      if (s) {
        text('⭐', s[0], s[1]+15 + Math.sin(t/200)*4, 44);
        stay = Math.hypot(x-s[0], y-s[1]) < 24 ? stay+1 : 0;
        g.strokeStyle = C.yellow; g.lineWidth = 5; g.beginPath(); g.arc(s[0], s[1], 32, -1.57, -1.57 + stay/30*6.28); g.stroke();
        if (stay >= 30) { hits++; stay = 0; beep(600 + hits*150, .2, 'triangle', .08); }
      } else win('You are a great electron pilot!');
      dot(x, y, 12, C.green, 35); dot(x, y, 5, '#fff');
      text(`Stars: ${hits} / 4`, 140, 415, 22, C.yellow, 'left');
    };
  }
},
{
  name: '4. Scan', title: '📺 Mission 4: Paint a picture with one dot',
  task: 'There is only ONE dot of light! Slide the scan speed from slow to fastest and watch what happens.',
  fact: 'The beam sweeps the screen <b>line by line</b>, left to right and top to bottom (<b>raster scan</b>), while its strength changes to make light and dark. The PAL system (used in Indonesia) has 625 lines and draws 25 full frames per second, as 50 alternating half-frames (interlacing). The phosphor’s brief afterglow and your <b>persistence of vision</b> make your brain see a whole picture.',
  setup() {
    const cols = 60, rows = 40, N = cols*rows;
    const glow = new Float32Array(N); let pos = 0, sp = 1, fast = 0;
    const pic = (c, r) => { // smiley face
      const d = Math.hypot(c-30, r-20);
      if (d > 17) return (Math.floor(c/6) + Math.floor(r/6)) % 2 ? '#3b1d7a' : '#20114a';
      if (Math.hypot(c-24,r-14) < 2.8 || Math.hypot(c-36,r-14) < 2.8) return '#130a2e';
      if (d > 8 && d < 11.5 && r > 23) return '#ff3d9a';
      return '#ffe14d';
    };
    slider(v => `⏩ Scan speed: ${v}%`, 1, 100, 1, v => sp = v);
    return () => {
      const step = Math.max(1, Math.round(Math.pow(sp/100, 3)*N));
      const fade = sp > 90 ? .8 : .93;
      for (let i = 0; i < N; i++) glow[i] *= fade;
      for (let k = 0; k < step; k++) { glow[pos] = 1; pos = (pos+1) % N; }
      for (let i = 0; i < N; i++) {
        const c = i%cols, r = i/cols|0;
        if (glow[i] > .03) { g.globalAlpha = sp > 90 ? Math.max(.85, glow[i]) : glow[i]; box(150+c*10, 20+r*10, 9, 9, pic(c,r)); }
      }
      g.globalAlpha = 1;
      const last = (pos+N-1) % N;
      if (sp <= 90) dot(155 + (last%cols)*10, 25 + (last/cols|0)*10, 7, '#fff', 25);
      text(sp < 30 ? '🐢 Just a moving dot' : sp < 91 ? '👀 Starting to show...' : '🤩 A full picture!', 450, 450, 20, C.cyan);
      fast = sp > 95 ? fast+1 : 0;
      if (fast > 90) win('Your brain is fooled: one dot became a picture!');
    };
  }
},
{
  name: '5. Color', title: '🌈 Mission 5: Mix three beams',
  task: 'Adjust the three electron guns (red, green, blue) until your color matches the target.',
  fact: 'A color TV has <b>three electron guns</b>. Its screen is coated with red, green and blue <b>phosphor</b> dots or stripes. A <b>shadow mask</b> (a plate full of holes) makes sure each beam hits only its own color. From a distance, your eyes blend the three into millions of colors.',
  setup() {
    const targets = [[255,255,0,'YELLOW'],[255,128,0,'ORANGE'],[180,80,255,'PURPLE']];
    const v = [0,0,0]; let n = 0, stay = 0;
    ['🔴 Red','🟢 Green','🔵 Blue'].forEach((nm,i) => slider(x => `${nm}: ${x}%`, 0, 100, 0, x => v[i] = x*2.55));
    return () => {
      const T = targets[Math.min(n,2)];
      // magnified view: phosphors
      for (let r = 0; r < 9; r++) for (let c = 0; c < 15; c++) {
        const k = (c + r) % 3, col = [0,0,0]; col[k] = Math.max(25, v[k]);
        dot(50 + c*30 + (r%2)*15, 90 + r*34, 12, `rgb(${col})`, v[k]/12);
      }
      text('🔍 phosphors, magnified', 270, 45);
      text('your color (from afar)', 620, 45, 18); dot(620, 140, 75, `rgb(${v.map(Math.round)})`, 30);
      text(`target: ${T[3]}`, 620, 260, 18, C.yellow); dot(620, 355, 75, `rgb(${T.slice(0,3)})`, 30);
      const err = Math.max(...v.map((x,i) => Math.abs(x - T[i])));
      const match = Math.max(0, Math.round(100 - err/2.55));
      text(`${match}%`, 800, 240, 40, err < 32 ? C.green : '#fff'); text('match', 800, 270, 16);
      text(`${Math.min(n,3)} / 3`, 800, 60, 24, C.yellow);
      stay = err < 32 && n < 3 ? stay+1 : 0;
      if (stay > 45) { n++; stay = 0; beep(880,.25,'triangle',.08); }
      if (n >= 3) win('Grandma’s TV has color again!');
    };
  }
},
{
  name: '🏆 Quiz', title: '🏆 Final test: CRT Expert', task: 'Answer 4 questions.',
  fact: '<b>Summary:</b> a hot cathode releases electrons → high voltage speeds them up → magnets bend them → the beam scans the screen very fast → phosphors glow → three colors blend → <b>a picture!</b>',
  setup() {
    const Q = [
      ['What does a hot cathode release?', ['Electrons','Colored light','Magnets'], 0],
      ['What bends the beam in a CRT TV?', ['Tiny mirrors','Magnetic fields','A fan'], 1],
      ['What glows when electrons hit it?', ['Clear glass','Cables','Phosphor'], 2],
      ['Why does one dot look like a whole picture?', ['The dot grows','It scans very fast','The screen spins'], 1]];
    let q = 0, score = 0;
    const wrap = document.createElement('div'); wrap.className = 'quiz'; wrap.style.width = '100%'; $('ctrl').append(wrap);
    const show = () => {
      wrap.innerHTML = '';
      if (q >= Q.length) {
        win(`Score ${score}/4. ${score === 4 ? 'You are an Electron Professor!' : 'Great, the TV is on!'}`);
        const b = document.createElement('button'); b.textContent = '🔁 Play again';
        b.onclick = () => { done.clear(); go(0); }; wrap.append(b); return;
      }
      const h = document.createElement('h3'); h.textContent = Q[q][0]; wrap.append(h);
      Q[q][1].forEach((a,i) => {
        const b = document.createElement('button'); b.textContent = a;
        b.onclick = () => {
          const ok = i === Q[q][2]; if (ok) score++;
          beep(ok ? 880 : 150, .2);
          [...wrap.querySelectorAll('button')].forEach((x,j) => { x.disabled = true; if (j === Q[q][2]) x.className = 'ok'; });
          if (!ok) b.className = 'no';
          setTimeout(() => { if (wrap.isConnected) { q++; show(); } }, 1100);
        };
        wrap.append(b);
      });
    };
    show();
    return t => { // TV switched on
      box(200,30,500,390,'#c9652f'); box(230,55,380,340,'#111');
      ['#fff',C.yellow,C.cyan,C.green,C.pink,'#f33','#35f'].forEach((c,i) => box(240+i*51.5, 65, 52, 320, c));
      g.fillStyle = '#0006'; for (let y = 65; y < 385; y += 6) g.fillRect(240,y,360,2);
      box(240, 65 + (t/6)%300, 360, 20, '#fff4');
      dot(655,100,22,C.yellow); dot(655,170,22,C.cyan);
      text('TV IS ALIVE!', 420, 235, 36, '#130a2e');
    };
  }
}];

/* ---------- game engine ---------- */
function renderNav() {
  $('nav').innerHTML = '';
  LEVELS.forEach((l,i) => {
    const b = document.createElement('button'); b.textContent = l.name;
    b.className = (i === level ? 'on ' : '') + (done.has(i) ? 'done' : '');
    b.onclick = () => go(i); $('nav').append(b);
  });
}
function go(i) {
  level = i; won = false;
  const l = LEVELS[i];
  $('title').textContent = l.title; $('task').textContent = l.task;
  $('fact').innerHTML = '💡 ' + l.fact; $('fact').classList.add('hide');
  $('next').classList.add('hide'); $('msg').textContent = ''; $('ctrl').innerHTML = '';
  renderNav(); draw = l.setup();
}
$('next').onclick = () => go(level + 1);

// fixed 60 steps per second, so speed matches on 60 Hz and 144 Hz screens
let lastT = 0;
function loop(t) {
  requestAnimationFrame(loop);
  if (t - lastT < 15) return;
  lastT = t;
  g.clearRect(0,0,W,H); draw(t);
  cg.clearRect(0,0,cf.width,cf.height);
  bits = bits.filter(p => p.life-- > 0);
  bits.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .35; cg.fillStyle = p.c; cg.fillRect(p.x,p.y,9,14); });
}
go(0);
requestAnimationFrame(loop);
