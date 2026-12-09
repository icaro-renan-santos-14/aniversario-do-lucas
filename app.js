const byId = id => document.getElementById(id);
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const prologue = byId('inicio');
const screen = prologue.querySelector('.screen');
const mangaStrip = byId('trilha-manga');
const dossier = byId('arquivo');
const foz = byId('foz');
const arena = byId('gus');
const readLine = byId('readline');
const chapterMark = byId('chapter-mark');
const album = byId('album');
const media = byId('media');
const railLinks = [...document.querySelectorAll('.chapter-rail a')];

const chapters = [
  { el: byId('inicio'), label: 'Vagabond', theme: 'vagabond', idx: 1 },
  { el: byId('sala'), label: 'CEEP & Sala', theme: 'ceep', idx: 2 },
  { el: byId('zoeira'), label: 'Zoeira do Lucas', theme: 'zoeira', idx: 3 },
  { el: byId('arquivo'), label: 'Ordem Paranormal', theme: 'ordem', idx: 4 },
  { el: byId('foz'), label: 'Cataratas', theme: 'foz', idx: 5 },
  { el: byId('gus'), label: 'Brawl Stars · Gus', theme: 'brawl', idx: 6 },
  { el: byId('fim'), label: 'Feliz 17 Anos', theme: 'epilogo', idx: 7 }
];

const clamp = value => Math.max(0, Math.min(1, value));
const range = (value, start, end) => clamp((value - start) / (end - start));

/* ===== WEB AUDIO SYNTH (THEMED CHIMES) ===== */
let soundOn = false;
let audio;
const themeChimes = {
  vagabond: [293.66, 392.0],
  ceep: [440, 554.37],
  zoeira: [349.23, 523.25],
  ordem: [196, 185],
  foz: [329.63, 493.88],
  brawl: [523.25, 659.25, 783.99],
  epilogo: [392, 493.88, 587.33, 783.99]
};

function chime(notes, type = 'sine') {
  if (!soundOn || !audio) return;
  audio.resume().catch(() => {});
  notes.forEach((frequency, i) => {
    const osc = audio.createOscillator();
    const vol = audio.createGain();
    const at = audio.currentTime + i * 0.095;
    osc.type = type;
    osc.frequency.value = frequency;
    vol.gain.setValueAtTime(0.001, at);
    vol.gain.exponentialRampToValueAtTime(0.055, at + 0.018);
    vol.gain.exponentialRampToValueAtTime(0.001, at + 0.24);
    osc.connect(vol).connect(audio.destination);
    osc.start(at);
    osc.stop(at + 0.26);
  });
}

byId('sound').onclick = () => {
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return;
  audio ??= new Context();
  soundOn = !soundOn;
  byId('sound').setAttribute('aria-pressed', String(soundOn));
  byId('sound').setAttribute('aria-label', soundOn ? 'Desativar som' : 'Ativar som');
  byId('soundtext').textContent = soundOn ? 'Som ligado' : 'Som desligado';
  if (soundOn) chime([392, 523.25, 659.25]);
};

/* ===== SAKURA PETALS ===== */
function drawPetals(container) {
  const spots = [
    [3, 34], [7, 75], [18, 55], [23, 84], [30, 21], [38, 62], [47, 18],
    [55, 70], [62, 9], [71, 28], [76, 77], [83, 41], [90, 15], [95, 64]
  ];
  spots.forEach(([x, y], i) => {
    const leaf = document.createElement('i');
    leaf.classList.toggle('white', i % 3 === 1);
    leaf.style.setProperty('--x', x + '%');
    leaf.style.setProperty('--y', y + '%');
    leaf.style.setProperty('--tilt', (i * 49 - 30) + 'deg');
    leaf.style.setProperty('--time', (5 + (i % 6)) + 's');
    leaf.style.setProperty('--delay', (-i * 1.7) + 's');
    container.append(leaf);
  });
}
document.querySelectorAll('.petals').forEach(drawPetals);

/* ===== SCROLL CHOREOGRAPHY ===== */
let raf = 0;
let lastHero = -1;
let cutPlayed = false;
let currentTheme = 'vagabond';

function heroProgress(p) {
  const style = screen.style;
  const text = 1 - range(p, 0.05, 0.38);
  const actor = range(p, 0.14, 0.24) * (1 - range(p, 0.68, 0.85));
  const slide = range(p, 0.62, 0.96);
  const walk = range(p, 0.18, 0.52);
  const walkFrames = [0, 1, 2, 1];
  const pose = p < 0.52 ? walkFrames[Math.floor(walk * 15) % 4] : p < 0.6 ? 3 : p < 0.66 ? 4 : 5;

  style.setProperty('--copy', text.toFixed(3));
  style.setProperty('--copy-y', (-45 * (1 - text)).toFixed(1) + 'px');
  style.setProperty('--hint', (1 - range(p, 0, 0.14)).toFixed(3));
  style.setProperty('--walker', actor.toFixed(3));
  style.setProperty('--stepx', (-24 + walk * 94 + range(p, 0.58, 0.69) * 12).toFixed(1) + '%');
  style.setProperty('--pose', (pose * 20) + '%');
  style.setProperty('--width', range(p, 0.59, 0.65).toFixed(3));
  style.setProperty('--cut', (range(p, 0.58, 0.62) * (1 - range(p, 0.7, 0.8))).toFixed(3));
  style.setProperty('--slide', slide.toFixed(3));
  style.setProperty('--upx', (-22 * slide) + '%');
  style.setProperty('--upy', (-104 * slide) + '%');
  style.setProperty('--dnx', (22 * slide) + '%');
  style.setProperty('--dny', (104 * slide) + '%');

  if (p > 0.63 && !cutPlayed) {
    cutPlayed = true;
    chime([247, 131], 'triangle');
  } else if (p < 0.42) {
    cutPlayed = false;
  }
}

function redraw() {
  raf = 0;
  const viewport = window.innerHeight;
  const scrollY = window.scrollY;

  const r = prologue.getBoundingClientRect();
  const p = reduce.matches ? 0 : clamp(-r.top / Math.max(1, r.height - screen.clientHeight));
  if (Math.abs(lastHero - p) > 0.0001) {
    heroProgress(p);
    lastHero = p;
  }

  readLine.style.transform = 'scaleX(' + clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - viewport)) + ')';

  let active = chapters[0];
  for (let i = 1; i < chapters.length; i++) {
    if (chapters[i].el.getBoundingClientRect().top >= viewport * 0.45) break;
    active = chapters[i];
  }

  const label = String(active.idx).padStart(2, '0') + ' / 07   ·   ' + active.label.toUpperCase();
  if (chapterMark.textContent !== label) chapterMark.textContent = label;

  if (currentTheme !== active.theme) {
    currentTheme = active.theme;
    document.body.dataset.theme = currentTheme;
    railLinks.forEach(a => a.classList.toggle('active', a.dataset.target === active.el.id));
    chime(themeChimes[currentTheme] || [440]);
  }

  if (reduce.matches) return;

  const m = mangaStrip.getBoundingClientRect();
  if (m.top < viewport && m.bottom > 0) {
    const mv = clamp((viewport - m.top) / (viewport + m.height));
    mangaStrip.querySelectorAll('.m-panel').forEach((panel, i) => {
      const dir = i % 2 === 0 ? -1 : 1;
      panel.style.setProperty('--mp', ((mv - 0.5) * 26 * dir).toFixed(1) + 'px');
    });
  }

  const d = dossier.getBoundingClientRect();
  if (d.top < viewport && d.bottom > 0) {
    const phase = clamp((viewport - d.top) / (viewport + d.height));
    dossier.style.setProperty('--lens', (1.07 - phase * 0.06).toFixed(3));
  }

  const f = foz.getBoundingClientRect();
  if (f.top < viewport && f.bottom > 0) {
    const v = clamp((viewport - f.top) / (viewport + f.height));
    foz.style.setProperty('--flow', ((v - 0.5) * 7).toFixed(2) + '%');
    foz.style.setProperty('--gray', (1 - range(v, 0.1, 0.5)).toFixed(3));
  }

  const a = arena.getBoundingClientRect();
  if (a.top < viewport && a.bottom > 0) {
    const v = clamp((viewport - a.top) / (viewport + a.height));
    arena.style.setProperty('--card-angle', (6 - v * 9).toFixed(2) + 'deg');
    arena.style.setProperty('--arena-zoom', (1.08 - v * 0.07).toFixed(3));
  }
}

function schedule() {
  if (!raf) raf = requestAnimationFrame(redraw);
}

window.addEventListener('scroll', schedule, { passive: true });
window.addEventListener('resize', schedule);
window.addEventListener('pageshow', schedule);
reduce.addEventListener('change', schedule);

const appear = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      entry.target.classList.add('enter');
      appear.unobserve(entry.target);
    }
  }
}, { threshold: 0.1 });
document.querySelectorAll('.section').forEach(section => appear.observe(section));

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', event => {
    const target = document.querySelector(link.hash);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: reduce.matches ? 'instant' : 'smooth', block: 'start' });
    if (link.classList.contains('skip')) {
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }
  });
});

railLinks[0]?.classList.add('active');
redraw();

/* ===== ALBUMS & LIGHTBOX MODAL ===== */
const collections = {
  sala: {
    name: 'CEEP & CEEP+ · Entre as carteiras',
    items: [
      ['lucas-ceep-plus.jpg', 'Lucas no estande do CEEP+ representando no modo dev com a camiseta do Linux.'],
      ['sala-turma.webp', 'A turma toda reunida entre as carteiras do CEEP.'],
      ['sala-carteira.webp', 'O papo em volta do celular na sala de aula.'],
      ['lucas-sol-perfil.jpg', 'Foto digna de capa de mangá com o sol batendo na sala.'],
      ['lucas-pose-parede.jpg', 'Pose de modelo na parede da sala nos bastidores do CEEP.'],
      ['sala-amigos.webp', 'Uma rodinha no meio da sala entre uma aula e outra.'],
      ['foto-da-foto.webp', 'Até a foto na tela do tablet virava outra foto.'],
      ['foto-antiga.webp', 'Direto do fundo da galeria — relíquia das antigas.']
    ]
  },
  zoeira: {
    name: 'Dossiê da Zoeira do Lucas',
    items: [
      ['lucas-barba-sala.jpg', 'Sim, o Lucas realmente fez a barba no meio da sala usando o celular de espelho.'],
      ['lucas-garrafa-comemorando.jpg', 'A comemoração mais aleatória e sincera da sala com a garrafa pro alto.'],
      ['lucas-onibus-dormindo.jpg', 'Modo avião ativado no ônibus da viagem (com o Ícaro registrando lá atrás).'],
      ['lucas-onibus-careta.jpg', 'A selfie de milhões no ônibus — com participação especial do Miguel atrás.'],
      ['lucas-cochilo-chao.jpg', 'Mochila da Nike virando travesseiro cinco estrelas no chão.'],
      ['lucas-garrafa-pc.jpg', 'Foco absoluto no notebook enquanto mastiga a garrafa d’água.'],
      ['lucas-julgando.jpg', 'A cara de julgamento silencioso quando alguém do trio manda uma ideia duvidosa.']
    ]
  },
  cinema: {
    name: 'O trio no cinema',
    items: [
      ['cinema.webp', 'Miguel de preto, Ícaro de branco e o Lucas na frente — o trio no cinema.'],
      ['cinema-arte.webp', 'A mesma pose lendária do trio no cinema, versão ilustrada.']
    ]
  },
  videos: {
    name: 'Achados da câmera',
    items: [
      ['entre-carteiras.mp4', 'A resenha no meio das carteiras.', 'video', 'entre-carteiras.webp'],
      ['bandeiras.mp4', 'Um rolê no meio das bandeiras.', 'video', 'bandeiras.webp'],
      ['video-novo-1.mp4', 'Achado inédito da câmera — vídeo #3 da galera.', 'video', 'lucas-garrafa-comemorando.jpg'],
      ['video-novo-2.mp4', 'Mais um registro raro da resenha — vídeo #4.', 'video', 'lucas-barba-sala.jpg']
    ]
  },
  foz: {
    name: 'Nosso rolê em Foz do Iguaçu',
    items: [
      ['cataratas-trio-limpo.jpg', 'Ícaro, Miguel e Lucas abraçados no mirante das Cataratas — a foto oficial do trio.'],
      ['cataratas-galera.webp', 'O dia em que a galera invadiu Foz do Iguaçu com as camisetas do Linux.'],
      ['lucas-onibus-dormindo.jpg', 'Os bastidores no ônibus da excursão: Lucas em sono profundo.'],
      ['lucas-onibus-careta.jpg', 'A selfie clássica no ônibus da viagem com o Miguel atrás.']
    ]
  },
  brawl: {
    name: 'Brawl Stars · kindapyru #1 Global',
    items: [
      ['print-physic.jpg', '“Na escola me chamam de esquisito, mas nem um deles já ganharam do Physic 🤫” — kindapyru.'],
      ['gus-ouro.png', 'True Gold Gus — a skin dourada digna do TOP 1 GLOBAL kindapyru.'],
      ['gus-3d.png', 'Gus e Spooky — o brawler que o kindapyru levou ao TOP 1 GLOBAL.'],
      ['gus-trem.jpg', 'Ghost Station: a estação fantasma oficial do Gus.'],
      ['gus-espiando.jpg', 'Spooky espiando antes de puxar o escudo pro time.'],
      ['gus-gruesome.png', 'Gruesome Gus — skin braba da coleção.']
    ]
  }
};

let collection;
let index = 0;

function showItem() {
  const group = collections[collection];
  const item = group.items[index];
  const isVideo = item[2] === 'video';

  media.querySelector('video')?.pause();
  media.replaceChildren();

  const el = document.createElement(isVideo ? 'video' : 'img');
  if (isVideo) {
    el.controls = true;
    el.playsInline = true;
    el.preload = 'metadata';
    if (item[3]) el.poster = 'midia/' + item[3];
    el.setAttribute('aria-label', item[1]);
  } else {
    el.alt = item[1];
  }
  el.src = 'midia/' + item[0];
  media.append(el);

  byId('album-title').textContent = group.name;
  byId('album-count').textContent = (isVideo ? 'VÍDEO ' : 'FOTO ') + (index + 1) + ' / ' + group.items.length;
  byId('legend').textContent = item[1];
}

function moveItem(delta) {
  const len = collections[collection].items.length;
  index = (index + delta + len) % len;
  showItem();
}

function openAlbum(key, item = 0) {
  if (!collections[key]) return;
  collection = key;
  index = item;
  album.className = 'dialog-' + collection;
  showItem();
  album.showModal();
  document.body.classList.add('modal-open');
  byId('close').focus({ preventScroll: true });
}

document.querySelectorAll('[data-album]').forEach(button => {
  button.onclick = () => openAlbum(button.dataset.album, Number(button.dataset.item || 0));
});

byId('prev').onclick = () => moveItem(-1);
byId('next').onclick = () => moveItem(1);
byId('close').onclick = () => album.close();
album.addEventListener('click', e => {
  if (e.target !== album) return;
  const b = album.getBoundingClientRect();
  if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) album.close();
});
album.addEventListener('keydown', e => {
  if (e.target.tagName === 'VIDEO') return;
  if (e.key === 'ArrowRight') moveItem(1);
  if (e.key === 'ArrowLeft') moveItem(-1);
});
album.addEventListener('close', () => {
  media.querySelector('video')?.pause();
  media.replaceChildren();
  document.body.classList.remove('modal-open');
});

let swipeX, swipeY;
media.addEventListener('pointerdown', e => {
  if (e.pointerType === 'touch' && e.target.tagName === 'IMG') {
    swipeX = e.clientX;
    swipeY = e.clientY;
  }
});
media.addEventListener('pointerup', e => {
  if (swipeX == null) return;
  const dx = e.clientX - swipeX;
  const dy = e.clientY - swipeY;
  swipeX = null;
  if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) moveItem(dx < 0 ? 1 : -1);
});
media.addEventListener('pointercancel', () => { swipeX = null; });

/* ===== ZOEIRA RANDOM & REACTIONS ===== */
byId('random-zoeira').onclick = () => {
  const total = collections.zoeira.items.length;
  openAlbum('zoeira', Math.floor(Math.random() * total));
  chime([392, 523.25]);
};

document.querySelectorAll('.react-btn').forEach(btn => {
  btn.onclick = () => {
    const countEl = btn.querySelector('b');
    countEl.textContent = String(Number(countEl.textContent) + 1);
    btn.classList.remove('pop');
    void btn.offsetWidth;
    btn.classList.add('pop');
    setTimeout(() => btn.classList.remove('pop'), 180);
    chime([440 + Math.random() * 140]);
  };
});

/* ===== ORDEM PARANORMAL D20 ===== */
const clues = Object.entries(collections).flatMap(([key, group]) =>
  group.items.map((_, item) => ({ key, item }))
);
let discovery;
const roll = byId('roll');
const dieDesk = dossier.querySelector('.die-desk');

roll.onclick = () => {
  if (roll.getAttribute('aria-busy') === 'true') return;
  const result = 1 + Math.floor(Math.random() * 20);
  roll.setAttribute('aria-busy', 'true');
  dieDesk.classList.remove('crit');
  byId('find').hidden = true;
  byId('die-number').textContent = '·';
  byId('roll-status').textContent = 'Rolando teste paranormal…';
  chime([196, 233.08], 'sawtooth');

  setTimeout(() => {
    discovery = clues[Math.floor(((result - 1) * clues.length) / 20)];
    const group = collections[discovery.key];
    const [file, caption, type, poster] = group.items[discovery.item];
    byId('find-thumb').src = 'midia/' + (type === 'video' && poster ? poster : file);
    byId('find-label').textContent = caption;
    byId('find').setAttribute('aria-label', (type === 'video' ? 'Assistir ao vídeo. ' : 'Abrir foto. ') + caption);
    byId('die-number').textContent = result;

    if (result === 20) {
      dieDesk.classList.add('crit');
      byId('roll-status').textContent = '20 NATURAL! Pista lendária desbloqueada.';
      chime([523.25, 659.25, 783.99]);
    } else if (result === 1) {
      byId('roll-status').textContent = 'Caiu 1! Desastre paranormal — mas achou um arquivo mesmo assim.';
      chime([185, 146.83]);
    } else {
      byId('roll-status').textContent = 'Caiu ' + result + '. ' + (type === 'video' ? 'Gravação encontrada.' : 'Fotografia encontrada.');
      chime([330]);
    }

    byId('find').hidden = false;
    roll.removeAttribute('aria-busy');
  }, reduce.matches ? 0 : 640);
};
byId('find').onclick = () => {
  if (discovery) openAlbum(discovery.key, discovery.item);
};

/* ===== BRAWL STARS: GHOST SWARM, 3D CARD, SPOOKY SHIELD SUPER & MINI-GAME ===== */
const ghostSvg = `<svg viewBox="0 0 40 46" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M20 3C10.6 3 4 10.2 4 19.6V41l6-4.5 5 4.5 5-4.5 5 4.5 5-4.5 6 4.5V19.6C36 10.2 29.4 3 20 3Z" fill="#74e8ff" fill-opacity=".86" stroke="#140b20" stroke-width="2.2"/>
  <circle cx="14.5" cy="18.5" r="2.6" fill="#140b20"/>
  <circle cx="25.5" cy="18.5" r="2.6" fill="#140b20"/>
  <path d="M15 26.5c2.2 2 7.8 2 10 0" stroke="#140b20" stroke-width="2" stroke-linecap="round"/>
</svg>`;

const ghostSwarm = byId('ghost-swarm');
if (ghostSwarm) {
  const ghosts = [
    [6, 30, 11, -1], [15, 22, 9, -5], [27, 36, 13, -3], [41, 24, 10, -7],
    [54, 34, 12, -2], [68, 26, 9.5, -6], [79, 38, 13.5, -4], [89, 28, 10.5, -8], [95, 22, 11.5, -3]
  ];
  ghosts.forEach(([x, size, dur, delay]) => {
    const g = document.createElement('span');
    g.className = 'spirit-float';
    g.style.setProperty('--gx', x + '%');
    g.style.setProperty('--gs', size + 'px');
    g.style.setProperty('--gd', dur + 's');
    g.style.setProperty('--gdelay', delay + 's');
    g.innerHTML = ghostSvg;
    ghostSwarm.append(g);
  });
}

const gusPhoto = byId('gus-photo');
const gusSkinLabel = byId('gus-skin-label');
const gusCard = byId('gus-card');
const gusBurst = byId('gus-burst');
const superCallout = byId('super-callout');
const superCalls = [
  '⚡ SPOOKY SHIELD · +5200 HP',
  '👻 KOOKY POPPER · kindapyru!',
  '🏆 TOP 1 GLOBAL · GUS!'
];
let superCallIdx = 0;
let superTimer = 0;

function spawnSpiritBurst(count = 8) {
  if (!gusBurst || reduce.matches) return;
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
    const dist = 125 + Math.random() * 85;
    const el = document.createElement('span');
    el.className = 'burst-spirit';
    el.style.setProperty('--bx', Math.round(Math.cos(angle) * dist) + 'px');
    el.style.setProperty('--by', Math.round(Math.sin(angle) * dist) + 'px');
    el.style.setProperty('--br', Math.round((Math.random() - 0.5) * 80) + 'deg');
    el.innerHTML = ghostSvg;
    gusBurst.append(el);
    setTimeout(() => el.remove(), 980);
  }
}

const triggerSuperBtn = byId('trigger-super');
const superLockIco = byId('super-lock');
const superBtnLabel = byId('super-btn-label');
let superUnlocked = false;

function shakeLockedSuper() {
  if (!triggerSuperBtn) return;
  triggerSuperBtn.classList.remove('shake');
  void triggerSuperBtn.offsetWidth;
  triggerSuperBtn.classList.add('shake');
  setTimeout(() => triggerSuperBtn.classList.remove('shake'), 400);
  byId('score').textContent = '🔒 Estoure os 3 balões do Spooky primeiro para destravar o Super!';
  chime([165, 130], 'square');
}

function setSuperLockState(unlocked, hits = 0) {
  superUnlocked = unlocked;
  if (!triggerSuperBtn) return;
  triggerSuperBtn.classList.toggle('locked', !unlocked);
  triggerSuperBtn.classList.toggle('unlocked', unlocked);
  triggerSuperBtn.setAttribute('aria-disabled', String(!unlocked));
  if (unlocked) {
    superLockIco.textContent = '🔓';
    superBtnLabel.textContent = '⚡ Ativar Super do Gus';
    triggerSuperBtn.classList.remove('just-unlocked');
    void triggerSuperBtn.offsetWidth;
    triggerSuperBtn.classList.add('just-unlocked');
    setTimeout(() => triggerSuperBtn.classList.remove('just-unlocked'), 640);
  } else {
    superLockIco.textContent = '🔒';
    superBtnLabel.textContent = 'Super bloqueado (' + hits + '/3)';
  }
}

function activateGusSuper() {
  if (!superUnlocked) {
    shakeLockedSuper();
    return;
  }
  if (!gusCard) return;
  clearTimeout(superTimer);
  superCallout.textContent = superCalls[superCallIdx % superCalls.length];
  superCallIdx += 1;
  gusCard.classList.remove('shield-active');
  void gusCard.offsetWidth;
  gusCard.classList.add('shield-active');
  spawnSpiritBurst(9);
  launchConfetti(70);
  byId('score').textContent = '⚡ SUPER ATIVADO! 🏆 VITÓRIA DO kindapyru (#1 GLOBAL)!';
  chime([392, 523.25, 659.25, 880], 'triangle');
  superTimer = setTimeout(() => gusCard.classList.remove('shield-active'), 1820);
}

if (gusCard) {
  gusCard.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || reduce.matches) return;
    const rect = gusCard.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    gusCard.style.setProperty('--ry', ((px - 0.5) * 16).toFixed(2) + 'deg');
    gusCard.style.setProperty('--rx', ((0.5 - py) * 14).toFixed(2) + 'deg');
    gusCard.style.setProperty('--mx', Math.round(px * 100) + '%');
    gusCard.style.setProperty('--my', Math.round(py * 100) + '%');
  });
  gusCard.addEventListener('pointerleave', () => {
    gusCard.style.setProperty('--rx', '0deg');
    gusCard.style.setProperty('--ry', '0deg');
    gusCard.style.setProperty('--mx', '50%');
    gusCard.style.setProperty('--my', '35%');
  });
  gusCard.addEventListener('click', activateGusSuper);
  gusCard.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      activateGusSuper();
    }
  });
}
triggerSuperBtn.onclick = activateGusSuper;

document.querySelectorAll('.skin-switcher button').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('.skin-switcher button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const src = btn.dataset.skin;
    gusPhoto.src = src;
    gusSkinLabel.textContent = btn.dataset.label;
    const isCover = src.includes('gus-trem') || src.includes('gus-espiando');
    gusCard.classList.toggle('cover-skin', isCover);
    gusCard.classList.toggle('dark-skin', src.includes('gus-trem'));
    gusCard.classList.toggle('gold-skin', src.includes('gus-ouro'));
    gusCard.classList.toggle('classic-skin', src.includes('gus-3d'));
    gusCard.classList.toggle('gruesome-skin', src.includes('gus-gruesome'));
    gusCard.classList.remove('unlock-pop');
    void gusCard.offsetWidth;
    gusCard.classList.add('unlock-pop');
    setTimeout(() => gusCard.classList.remove('unlock-pop'), 540);
    chime([523.25, 659.25], 'triangle');
  };
});

const targetsWrap = byId('targets');
const targets = [...targetsWrap.querySelectorAll('button')];
const superFill = byId('super-fill');
targets.forEach(button => {
  button.onclick = () => {
    button.disabled = true;
    button.classList.add('popped');
    const spirit = document.createElement('span');
    spirit.className = 'pop-spirit';
    spirit.textContent = '👻 +1 SPIRIT';
    spirit.style.left = (button.offsetLeft + button.offsetWidth / 2) + 'px';
    spirit.style.top = (button.offsetTop + 4) + 'px';
    targetsWrap.append(spirit);
    setTimeout(() => spirit.remove(), 980);

    const hits = targets.filter(b => b.disabled).length;
    superFill.style.width = Math.round((hits / targets.length) * 100) + '%';
    if (hits === targets.length) {
      setSuperLockState(true, hits);
      chime([523.25, 659.25, 783.99, 1046.5], 'triangle');
      byId('score').textContent = '🔓 SUPER DESTRAVADO! Agora clique em "Ativar Super do Gus" ou na carta!';
      byId('replay').hidden = false;
    } else {
      setSuperLockState(false, hits);
      chime([392 + hits * 85], 'triangle');
      byId('score').textContent = hits + ' de 3 Spookys estourados · Super em ' + Math.round((hits / 3) * 100) + '%';
    }
  };
});

byId('replay').onclick = () => {
  targets.forEach(b => {
    b.disabled = false;
    b.classList.remove('popped');
  });
  superFill.style.width = '0%';
  setSuperLockState(false, 0);
  byId('score').textContent = 'Estoure os 3 Spookys para carregar o Super do kindapyru!';
  byId('replay').hidden = true;
  targets[0].focus({ preventScroll: true });
};

/* ===== CONFETTI ENGINE + 17TH BIRTHDAY CANDLES ===== */
const confettiCanvas = byId('confetti');
const ctx = confettiCanvas.getContext('2d');
let particles = [];
let confettiRaf = 0;

function resizeConfetti() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
resizeConfetti();
window.addEventListener('resize', resizeConfetti);

function tickConfetti() {
  ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  particles = particles.filter(pt => pt.life > 0 && pt.y < confettiCanvas.height + 40);
  for (const pt of particles) {
    pt.x += pt.vx;
    pt.y += pt.vy;
    pt.vy += 0.14;
    pt.vx *= 0.992;
    pt.rot += pt.vrot;
    pt.life -= 1;
    ctx.save();
    ctx.translate(pt.x, pt.y);
    ctx.rotate(pt.rot);
    ctx.globalAlpha = Math.min(1, pt.life / 35);
    ctx.fillStyle = pt.color;
    ctx.fillRect(-pt.w / 2, -pt.h / 2, pt.w, pt.h);
    ctx.restore();
  }
  if (particles.length > 0) {
    confettiRaf = requestAnimationFrame(tickConfetti);
  } else {
    confettiRaf = 0;
  }
}

function launchConfetti(count = 130) {
  if (reduce.matches) return;
  const palette = ['#ffcf40', '#74e8ff', '#ff5d52', '#38d97c', '#f1b6c3', '#ffffff'];
  const w = confettiCanvas.width;
  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * w,
      y: -20 - Math.random() * 140,
      vx: (Math.random() - 0.5) * 7,
      vy: 2 + Math.random() * 5.5,
      w: 6 + Math.random() * 7,
      h: 4 + Math.random() * 5,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.22,
      life: 140 + Math.random() * 90,
      color: palette[i % palette.length]
    });
  }
  if (!confettiRaf) confettiRaf = requestAnimationFrame(tickConfetti);
}

const candles = [...document.querySelectorAll('.candle')];
const wishStatus = byId('wish-status');

function celebrateBirthday() {
  candles.forEach(c => c.classList.add('out'));
  wishStatus.textContent = 'Desejo registrado! Feliz 17 anos, Lucas — que venham as viagens e o topo do mundo! 🎉';
  launchConfetti(150);
  chime([392, 493.88, 587.33, 783.99]);
}

candles.forEach(candle => {
  candle.onclick = () => {
    candle.classList.toggle('out');
    const outCount = candles.filter(c => c.classList.contains('out')).length;
    if (outCount === candles.length) {
      celebrateBirthday();
    } else {
      wishStatus.textContent = outCount + ' de 3 velas assopradas (' + candle.dataset.name + ')… falta pouco pro pedido!';
      chime([330 + outCount * 70]);
    }
  };
});

byId('celebrate').onclick = celebrateBirthday;
