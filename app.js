const byId = id => document.getElementById(id);
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const prologue = byId('inicio');
const screen = prologue.querySelector('.screen');
const mangaStrip = byId('trilha-manga');
const dossier = byId('arquivo');
const foz = byId('foz');
const pokeSection = byId('pokemon');
const arena = byId('gus');
const readLine = byId('readline');
const headerJourney = byId('header-journey');
const chapterMark = byId('chapter-mark');
const chapterEmoji = byId('chapter-emoji');
const chapterStep = byId('chapter-step');
const chapterName = byId('chapter-name');
const journeyDots = [...document.querySelectorAll('#journey-dots i')];
const wickHead = byId('wick-head');
const wickSparks = byId('wick-sparks');
const album = byId('album');
const media = byId('media');
const railLinks = [...document.querySelectorAll('.chapter-rail a')];

const chapters = [
  { el: byId('inicio'), label: 'Prólogo', emoji: '⚔️', theme: 'vagabond', idx: 1 },
  { el: byId('sala'), label: 'CEEP & Sala', emoji: '💻', theme: 'ceep', idx: 2 },
  { el: byId('zoeira'), label: 'Zoeira', emoji: '🤣', theme: 'zoeira', idx: 3 },
  { el: byId('arquivo'), label: 'Ordem Paranormal', emoji: '🎲', theme: 'ordem', idx: 4 },
  { el: byId('foz'), label: 'Foz do Iguaçu', emoji: '🌊', theme: 'foz', idx: 5 },
  { el: byId('pokemon'), label: 'Pokémon & Infância', emoji: '✨', theme: 'pokemon', idx: 6 },
  { el: byId('gus'), label: 'Gus #1 Global', emoji: '👻', theme: 'brawl', idx: 7 },
  { el: byId('fim'), label: 'Feliz 17 Anos', emoji: '🎂', theme: 'epilogo', idx: 8 },
  { el: byId('futuro'), label: 'Seu Futuro', emoji: '🔮', theme: 'futuro', idx: 9 }
];

const clamp = value => Math.max(0, Math.min(1, value));
const range = (value, start, end) => clamp((value - start) / (end - start));

/* ===== WEB AUDIO SYNTH (THEMED CHIMES) ===== */
let soundOn = false;
let audio;
const soundBtn = byId('sound');
const soundIco = byId('sound-ico');
const soundText = byId('soundtext');
const themeChimes = {
  vagabond: [293.66, 392.0],
  ceep: [440, 554.37],
  zoeira: [349.23, 523.25],
  ordem: [196, 185],
  foz: [329.63, 493.88],
  pokemon: [587.33, 739.99, 880, 1174.66],
  brawl: [523.25, 659.25, 783.99],
  epilogo: [392, 493.88, 587.33, 783.99],
  futuro: [220, 277.18, 329.63, 440, 554.37]
};
const soundThemes = {
  vagabond: { ico: '🎐', off: 'Som off', on: 'Som · Zen', wave: 'sine' },
  ceep: { ico: '📟', off: 'Som off', on: 'Som · Dev', wave: 'triangle' },
  zoeira: { ico: '📢', off: 'Som off', on: 'Som · Caos', wave: 'triangle' },
  ordem: { ico: '📻', off: 'Sem sinal', on: 'Sinal · ON', wave: 'sawtooth' },
  foz: { ico: '💧', off: 'Som off', on: 'Som · Foz', wave: 'sine' },
  pokemon: { ico: '🎮', off: 'SFX off', on: 'Shiny · ON', wave: 'triangle' },
  brawl: { ico: '⚡', off: 'SFX off', on: 'SFX · Gus', wave: 'triangle' },
  epilogo: { ico: '🕯️', off: 'Som off', on: 'Som · 17', wave: 'sine' },
  futuro: { ico: '🔮', off: 'Som off', on: 'Oráculo · ON', wave: 'sine' }
};

function syncSoundButton(theme = currentTheme) {
  const cfg = soundThemes[theme] || soundThemes.vagabond;
  if (soundBtn) {
    soundBtn.setAttribute('aria-pressed', String(soundOn));
    soundBtn.setAttribute('aria-label', soundOn ? 'Desativar som' : 'Ativar som');
  }
  if (soundIco) soundIco.textContent = cfg.ico;
  if (soundText) soundText.textContent = soundOn ? cfg.on : cfg.off;
}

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

soundBtn.onclick = () => {
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return;
  audio ??= new Context();
  soundOn = !soundOn;
  syncSoundButton();
  if (!reduce.matches) {
    soundBtn.classList.remove('sound-pop');
    void soundBtn.offsetWidth;
    soundBtn.classList.add('sound-pop');
  }
  const cfg = soundThemes[currentTheme] || soundThemes.vagabond;
  if (soundOn) chime(themeChimes[currentTheme] || [392, 523.25, 659.25], cfg.wave);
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
let currentChapterIdx = 0;
let lastScrollY = window.scrollY;
let lastSparkAt = 0;
let lastWickX = 10;
let leanTimer = 0;
const sparkPalette = ['#fff8cc', '#ffe066', '#ffaa2b', '#ff6d1f'];

function spawnWickSpark(xPx, count = 1, dir = 1) {
  if (!wickSparks || reduce.matches) return;
  for (let i = 0; i < count; i++) {
    const spark = document.createElement('span');
    spark.className = 'wick-spark';
    const size = (1.8 + Math.random() * 1.9).toFixed(1);
    const dur = Math.round(480 + Math.random() * 320);
    const driftX = (-dir * (6 + Math.random() * 20) + (Math.random() - 0.5) * 16).toFixed(1);
    const driftY = (-(14 + Math.random() * 20)).toFixed(1);
    spark.style.left = xPx.toFixed(1) + 'px';
    spark.style.setProperty('--sz', size + 'px');
    spark.style.setProperty('--sd', dur + 'ms');
    spark.style.setProperty('--sx', driftX + 'px');
    spark.style.setProperty('--sy', driftY + 'px');
    spark.style.setProperty('--sc', sparkPalette[Math.floor(Math.random() * sparkPalette.length)]);
    wickSparks.append(spark);
    setTimeout(() => spark.remove(), dur + 40);
  }
}

function updateCandleWick(progress, scrollDelta) {
  const trackW = wickHead?.parentElement?.clientWidth || window.innerWidth;
  const xPx = Math.max(10, Math.min(trackW - 10, progress * trackW));
  lastWickX = xPx;
  readLine.style.transform = 'scaleX(' + (xPx / Math.max(1, trackW)).toFixed(4) + ')';
  if (!wickHead) return;
  wickHead.style.left = xPx.toFixed(1) + 'px';
  wickHead.style.setProperty('--flame-scale', (0.9 + progress * 0.34).toFixed(3));

  if (!reduce.matches && Math.abs(scrollDelta) > 1.5) {
    const lean = Math.max(-18, Math.min(18, -scrollDelta * 0.42));
    wickHead.style.setProperty('--flame-lean', lean.toFixed(1) + 'deg');
    clearTimeout(leanTimer);
    leanTimer = setTimeout(() => wickHead.style.setProperty('--flame-lean', '0deg'), 150);

    const now = performance.now();
    if (now - lastSparkAt > 58) {
      lastSparkAt = now;
      spawnWickSpark(xPx, Math.abs(scrollDelta) > 36 ? 2 : 1, scrollDelta >= 0 ? 1 : -1);
    }
  }
}

function updateHeaderChapter(active, initial = false) {
  const prevIdx = currentChapterIdx;
  const nextIdx = active.idx;
  const pos = (nextIdx - 1) / Math.max(1, chapters.length - 1);

  if (!initial && prevIdx && prevIdx !== nextIdx && headerJourney && !reduce.matches) {
    const prevChapter = chapters[prevIdx - 1];
    const prevPos = (prevIdx - 1) / Math.max(1, chapters.length - 1);
    const ghost = document.createElement('span');
    ghost.className = 'journey-ghost';
    ghost.textContent = prevChapter.emoji + ' ' + prevChapter.label;
    ghost.style.left = (prevPos * 100).toFixed(3) + '%';
    ghost.style.transform = 'translate(' + (-prevPos * 100).toFixed(3) + '%, -50%)';
    headerJourney.append(ghost);
    setTimeout(() => ghost.remove(), 580);
  }

  currentChapterIdx = nextIdx;
  if (chapterMark) {
    chapterMark.style.left = (pos * 100).toFixed(3) + '%';
    chapterMark.style.transform = 'translate(' + (-pos * 100).toFixed(3) + '%, -50%)';
    chapterMark.href = '#' + active.el.id;
    chapterMark.setAttribute('aria-label', 'Capítulo ' + nextIdx + ' de ' + chapters.length + ': ' + active.label);
  }
  if (chapterStep) chapterStep.textContent = String(nextIdx).padStart(2, '0') + '/' + String(chapters.length).padStart(2, '0');

  if (chapterEmoji) {
    chapterEmoji.textContent = active.emoji;
    if (!initial && !reduce.matches) {
      chapterEmoji.classList.remove('pop');
      void chapterEmoji.offsetWidth;
      chapterEmoji.classList.add('pop');
    }
  }

  if (chapterName) {
    chapterName.textContent = active.label;
    if (!initial && !reduce.matches) {
      chapterName.classList.remove('reveal-fwd', 'reveal-back');
      void chapterName.offsetWidth;
      chapterName.classList.add(nextIdx >= prevIdx ? 'reveal-fwd' : 'reveal-back');
    }
  }

  journeyDots.forEach((dot, i) => {
    dot.classList.toggle('passed', i < nextIdx - 1);
    dot.classList.toggle('current', i === nextIdx - 1);
  });

  if (!initial) spawnWickSpark(lastWickX, 4, nextIdx >= prevIdx ? 1 : -1);
}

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

  const scrollDelta = scrollY - lastScrollY;
  lastScrollY = scrollY;
  const progress = clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - viewport));
  updateCandleWick(progress, scrollDelta);

  let active = chapters[0];
  for (let i = 1; i < chapters.length; i++) {
    if (chapters[i].el.getBoundingClientRect().top >= viewport * 0.45) break;
    active = chapters[i];
  }
  if (progress > 0.985) active = chapters[chapters.length - 1];

  if (currentChapterIdx !== active.idx) {
    updateHeaderChapter(active, currentChapterIdx === 0);
  }

  if (currentTheme !== active.theme) {
    currentTheme = active.theme;
    document.body.dataset.theme = currentTheme;
    syncSoundButton(currentTheme);
    railLinks.forEach(a => a.classList.toggle('active', a.dataset.target === active.el.id));
    const cfg = soundThemes[currentTheme] || soundThemes.vagabond;
    chime(themeChimes[currentTheme] || [440], cfg.wave);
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

  if (pokeSection) {
    const pk = pokeSection.getBoundingClientRect();
    if (pk.top < viewport && pk.bottom > 0) {
      const v = clamp((viewport - pk.top) / (viewport + pk.height));
      pokeSection.style.setProperty('--poke-zoom', (1.08 - v * 0.07).toFixed(3));
    }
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
syncSoundButton(currentTheme);
redraw();
if (wickHead && !reduce.matches) {
  wickHead.classList.add('igniting');
  spawnWickSpark(lastWickX, 5, 1);
  setTimeout(() => wickHead.classList.remove('igniting'), 820);
}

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
  pokemon: {
    name: 'Pokémon, Infância & Família · Matheus Baldi',
    items: [
      ['lucas-snorlax-card.jpg', 'Carta oficial N° 0143 Snorlax — a grande inspiração do Lucas antigamente (Habilidade: Esfomeado).'],
      ['lucas-matheus-infancia.jpg', 'Lucas pequeno com o primo Matheus Baldi — parceiro de brincadeiras e memórias de família.'],
      ['matheus-baldi-azul.jpg', 'Matheus Baldi no modo respeito máximo de camisa azul e relógio dourado.'],
      ['matheus-baldi-loiro.jpg', 'Até o primo Matheus Baldi desbloqueou a versão Shiny dele.'],
      ['matheus-baldi-olhar.png', 'O olhar desconfiado do Matheus Baldi flagrando o Lucas usando hack de Pokémon Shiny de novo.']
    ]
  },
  brawl: {
    name: 'Brawl Stars · kindapyru #1 Global',
    items: [
      ['print-physic.jpg', '“Na escola me chamam de esquisito, mas nem um deles já ganharam do Physic 🤫” — kindapyru.'],
      ['gus-ouro.png', 'True Gold Gus — a skin dourada digna do TOP 1 GLOBAL kindapyru.'],
      ['gus-3d.png', 'Gus e Spooky — o brawler que o kindapyru levou ao TOP 1 GLOBAL.'],
      ['gus-gruesome.png', 'Gruesome Gus — skin braba da coleção.'],
      ['gus-campeao.png', 'World Champion Gus — skin de campeão mundial digna do kindapyru.'],
      ['gus-sally.png', 'Balloon Sally — skin estilosa da coleção LINE FRIENDS do Gus.'],
      ['gus-grim.png', 'Grim Gus — versão demoníaca pesada do Gus.'],
      ['gus-will.png', 'Will Gus — colaboração de Stranger Things com o Spooky cheio de luzes.']
    ]
  },
  futuro: {
    name: 'Oráculo · Visões do Futuro do Trio (2031–2037)',
    items: [
      ['futuro-mansao.jpg', 'Visão I (2031) — O trio de terno alinhado diante da mansão, Ferrari e Lamborghini na garagem.'],
      ['futuro-iate.jpg', 'Visão II (2032) — Brindando em alto-mar num superiate no Mediterrâneo com helicóptero no convés.'],
      ['futuro-cassino.jpg', 'Visão III (2033) — Noite VIP em Monte Carlo, dando all-in com a mesma risada da sala do CEEP.'],
      ['futuro-f1.jpg', 'Visão IV (2034) — Paddock Club da Fórmula 1 no GP de Mônaco vendo a corrida de camarote.'],
      ['futuro-alpes.jpg', 'Visão V (2035) — Férias de inverno no chalé particular nos Alpes Suíços com helicóptero pronto.'],
      ['futuro-ibiza.jpg', 'Visão VI (2036) — Sunset VIP em Ibiza comemorando mais um verão europeu juntos.'],
      ['futuro-polo.jpg', 'Visão VII (2037) — Clube de Polo em Londres: três grandes empresários, mesma irmandade de sempre.']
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

const skinThemeClasses = [
  'gold-skin',
  'classic-skin',
  'gruesome-skin',
  'champion-skin',
  'sally-skin',
  'grim-skin',
  'will-skin'
];

document.querySelectorAll('.skin-switcher button').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('.skin-switcher button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    gusPhoto.src = btn.dataset.skin;
    if (btn.dataset.alt) gusPhoto.alt = btn.dataset.alt;
    gusSkinLabel.textContent = btn.dataset.label;
    gusCard.classList.remove(...skinThemeClasses);
    if (btn.dataset.theme) gusCard.classList.add(btn.dataset.theme);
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

/* ===== POKÉMON & INFÂNCIA: SHINY HACK + 3D SNORLAX CARD + FLOATERS ===== */
const pokeFloaters = byId('poke-floaters');
const shinyField = byId('shiny-field');
const snorlaxCard = byId('snorlax-card');
const snorlaxPill = byId('snorlax-pill');
const shinyBurst = byId('shiny-burst');
const shinyToggle = byId('shiny-toggle');
const shinyBtnLabel = byId('shiny-btn-label');
const shinyStatus = byId('shiny-status');
let shinyActive = false;

if (pokeFloaters) {
  const pokeSvgs = [
    /* Poké Ball */
    `<svg viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="22" cy="22" r="18" fill="#f8fafc" stroke="#121622" stroke-width="2.6"/><path d="M4 22a18 18 0 0 1 36 0Z" fill="#ef4444" stroke="#121622" stroke-width="2.6"/><line x1="4" y1="22" x2="40" y2="22" stroke="#121622" stroke-width="3.2"/><circle cx="22" cy="22" r="5.5" fill="#fff" stroke="#121622" stroke-width="2.6"/><circle cx="22" cy="22" r="2.2" fill="#e2e8f0"/></svg>`,
    /* Master Ball */
    `<svg viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="22" cy="22" r="18" fill="#f8fafc" stroke="#121622" stroke-width="2.6"/><path d="M4 22a18 18 0 0 1 36 0Z" fill="#7c3aed" stroke="#121622" stroke-width="2.6"/><ellipse cx="13" cy="14" rx="4.2" ry="3.2" transform="rotate(-24 13 14)" fill="#ec4899"/><ellipse cx="31" cy="14" rx="4.2" ry="3.2" transform="rotate(24 31 14)" fill="#ec4899"/><path d="M17.5 16V10l4.5 4.2L26.5 10v6" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><line x1="4" y1="22" x2="40" y2="22" stroke="#121622" stroke-width="3.2"/><circle cx="22" cy="22" r="5.5" fill="#fff" stroke="#121622" stroke-width="2.6"/></svg>`,
    /* Chibi Sleeping Snorlax */
    `<svg viewBox="0 0 48 44" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M11 16 7 6l10 5a16 14 0 0 1 14 0l10-5-4 10c2.5 3 4 6.6 4 10.6C41 35 33.4 40 24 40S7 35 7 26.6C7 22.6 8.5 19 11 16Z" fill="#2c5e74" stroke="#101a28" stroke-width="2.4"/><path d="M12 24c0-5.5 5-9 12-9s12 3.5 12 9c0 6.5-5.2 12-12 12s-12-5.5-12-12Z" fill="#f5e6c8"/><path d="M16 23.5h5M27 23.5h5" stroke="#101a28" stroke-width="2.3" stroke-linecap="round"/><path d="M20 29c2.5 1.4 5.5 1.4 8 0" stroke="#101a28" stroke-width="2" stroke-linecap="round"/><polygon points="21,29 22,26.8 23,29" fill="#fff"/><polygon points="25,29 26,26.8 27,29" fill="#fff"/></svg>`,
    /* Ultra Ball */
    `<svg viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="22" cy="22" r="18" fill="#f8fafc" stroke="#121622" stroke-width="2.6"/><path d="M4 22a18 18 0 0 1 36 0Z" fill="#1e2433" stroke="#121622" stroke-width="2.6"/><path d="M14 7v14M30 7v14M14 14h16" stroke="#ffcb05" stroke-width="3.2"/><line x1="4" y1="22" x2="40" y2="22" stroke="#121622" stroke-width="3.2"/><circle cx="22" cy="22" r="5.5" fill="#fff" stroke="#121622" stroke-width="2.6"/></svg>`,
    /* Electric Energy Symbol */
    `<svg viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="22" cy="22" r="17" fill="#ffcb05" stroke="#121622" stroke-width="2.4"/><polygon points="24,8 13,24 21,24 18,36 31,19 23,19" fill="#121622"/></svg>`,
    /* Great Ball */
    `<svg viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="22" cy="22" r="18" fill="#f8fafc" stroke="#121622" stroke-width="2.6"/><path d="M4 22a18 18 0 0 1 36 0Z" fill="#2563eb" stroke="#121622" stroke-width="2.6"/><path d="M10 13l7 5M34 13l-7 5" stroke="#ef4444" stroke-width="4" stroke-linecap="round"/><line x1="4" y1="22" x2="40" y2="22" stroke="#121622" stroke-width="3.2"/><circle cx="22" cy="22" r="5.5" fill="#fff" stroke="#121622" stroke-width="2.6"/></svg>`,
    /* Shiny Star Emblem */
    `<svg viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M22 4l4.5 13.5L40 22l-13.5 4.5L22 40l-4.5-13.5L4 22l13.5-4.5Z" fill="#ffe46b" stroke="#ff9e22" stroke-width="2"/><path d="M22 12l2.2 7.8L32 22l-7.8 2.2L22 32l-2.2-7.8L12 22l7.8-2.2Z" fill="#fff"/></svg>`,
    /* Fire Energy Symbol */
    `<svg viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="22" cy="22" r="17" fill="#ef4444" stroke="#121622" stroke-width="2.4"/><path d="M23 10c1 6-6 9-6 15a7 7 0 0 0 14 0c0-5-3-8-4-11-1 2-2 3-4 2 1-2 1-4 0-6Z" fill="#ffe066"/></svg>`,
    /* Water Energy Symbol */
    `<svg viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="22" cy="22" r="17" fill="#38bdf8" stroke="#121622" stroke-width="2.4"/><path d="M22 10c-5.5 7.5-8 11.5-8 15.5a8 8 0 0 0 16 0c0-4-2.5-8-8-15.5Z" fill="#0f2942"/><path d="M18.5 27a3.5 3.5 0 0 0 3.5 3" stroke="#bae6fd" stroke-width="2" stroke-linecap="round"/></svg>`
  ];
  const floatSpecs = [
    [5, 34, 13, -1.5, 0], [14, 30, 15, -7.2, 4], [24, 38, 16, -4.1, 2],
    [35, 28, 12.5, -9.0, 6], [46, 32, 14.5, -2.8, 1], [56, 30, 13.5, -6.4, 7],
    [66, 36, 15.5, -10.2, 3], [76, 30, 12.8, -3.5, 8], [86, 38, 16.2, -8.1, 2],
    [93, 32, 13.2, -5.0, 5], [49, 26, 11.8, -11.0, 6], [82, 28, 14.0, -1.0, 0]
  ];
  floatSpecs.forEach(([x, size, dur, delay, svgIdx]) => {
    const el = document.createElement('span');
    el.className = 'poke-sprite';
    el.style.setProperty('--px', x + '%');
    el.style.setProperty('--ps', size + 'px');
    el.style.setProperty('--pd', dur + 's');
    el.style.setProperty('--pdelay', delay + 's');
    el.innerHTML = pokeSvgs[svgIdx % pokeSvgs.length];
    pokeFloaters.append(el);
  });
}

if (shinyField) {
  const starSpots = [
    [8, 16, 14, 3.6, -0.4], [24, 72, 12, 4.2, -1.8], [46, 14, 16, 3.8, -1.1],
    [66, 22, 13, 4.5, -2.3], [88, 18, 15, 3.9, -0.7], [92, 62, 14, 4.1, -2.9],
    [54, 82, 12, 4.6, -1.5], [14, 88, 15, 3.7, -2.1]
  ];
  starSpots.forEach(([x, y, size, dur, delay]) => {
    const star = document.createElement('span');
    star.className = 'shiny-star';
    star.textContent = '✦';
    star.style.setProperty('--sx', x + '%');
    star.style.setProperty('--sy', y + '%');
    star.style.setProperty('--ss', size + 'px');
    star.style.setProperty('--sd', dur + 's');
    star.style.setProperty('--sdelay', delay + 's');
    shinyField.append(star);
  });
}

function spawnShinyBurst(count = 12) {
  if (!shinyBurst || reduce.matches) return;
  const colors = ['#ffcb05', '#fff6b8', '#74e8ff', '#ff7aa2', '#ffffff'];
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
    const dist = 95 + Math.random() * 85;
    const el = document.createElement('span');
    el.className = 'burst-star';
    el.textContent = i % 2 === 0 ? '✦' : '★';
    el.style.setProperty('--bx', Math.round(Math.cos(angle) * dist) + 'px');
    el.style.setProperty('--by', Math.round(Math.sin(angle) * dist) + 'px');
    el.style.setProperty('--br', Math.round((Math.random() - 0.5) * 120) + 'deg');
    el.style.setProperty('--bs', (14 + Math.round(Math.random() * 10)) + 'px');
    el.style.setProperty('--bc', colors[i % colors.length]);
    shinyBurst.append(el);
    setTimeout(() => el.remove(), 960);
  }
}

function toggleShinyHack() {
  shinyActive = !shinyActive;
  pokeSection?.classList.toggle('shiny-on', shinyActive);
  shinyToggle?.setAttribute('aria-pressed', String(shinyActive));
  if (shinyBtnLabel) shinyBtnLabel.textContent = shinyActive ? 'Hack Shiny ATIVADO' : 'Ativar Hack Shiny';
  if (snorlaxPill) snorlaxPill.textContent = shinyActive ? '✨ SHINY HACK · 100%' : 'N° 0143 · SNORLAX RAIZ';
  if (shinyStatus) {
    shinyStatus.textContent = shinyActive
      ? '✨ SHINY ENCONTRADO! Taxa oficial: 1/8.192 · Com hack do Lucas: 100%!'
      : 'Chance oficial: 1 em 8.192 · Clique para ativar o hack lendário do Lucas!';
  }
  if (snorlaxCard && !reduce.matches) {
    snorlaxCard.classList.remove('shiny-pop');
    void snorlaxCard.offsetWidth;
    snorlaxCard.classList.add('shiny-pop');
    setTimeout(() => snorlaxCard.classList.remove('shiny-pop'), 540);
  }
  if (shinyActive) {
    spawnShinyBurst(12);
    launchConfetti(45);
    chime([587.33, 739.99, 880, 1174.66, 1396.91], 'triangle');
  } else {
    chime([440, 349.23], 'sine');
  }
}

if (shinyToggle) shinyToggle.onclick = toggleShinyHack;
if (snorlaxCard) {
  snorlaxCard.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || reduce.matches) return;
    const rect = snorlaxCard.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    snorlaxCard.style.setProperty('--ry', ((px - 0.5) * 16).toFixed(2) + 'deg');
    snorlaxCard.style.setProperty('--rx', ((0.5 - py) * 14).toFixed(2) + 'deg');
    snorlaxCard.style.setProperty('--mx', Math.round(px * 100) + '%');
    snorlaxCard.style.setProperty('--my', Math.round(py * 100) + '%');
  });
  snorlaxCard.addEventListener('pointerleave', () => {
    snorlaxCard.style.setProperty('--rx', '0deg');
    snorlaxCard.style.setProperty('--ry', '0deg');
    snorlaxCard.style.setProperty('--mx', '50%');
    snorlaxCard.style.setProperty('--my', '35%');
  });
  snorlaxCard.addEventListener('click', toggleShinyHack);
  snorlaxCard.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleShinyHack();
    }
  });
}

/* ===== 09 · DESCUBRA SEU FUTURO (ORÁCULO MISTERIOSO) ===== */
const futureSection = byId('futuro');
const futureDust = byId('future-dust');
const visionCards = [...document.querySelectorAll('.vision-card')];
const revealAllBtn = byId('reveal-all-future');
const revealAllLabel = byId('reveal-all-label');
const oracleDrawBtn = byId('oracle-draw');
const resealBtn = byId('reseal-future');
const futureCounter = byId('future-counter');
const prophecyLine = byId('prophecy-line');
let futureTimers = [];

if (futureDust) {
  const moteColors = ['#e8c56b', '#c79cff', '#fff2c4', '#9e72ff'];
  const moteSpecs = [
    [6, 3.5, 11, -1.2], [14, 4.5, 13.5, -5.8], [23, 3, 10.5, -3.4], [32, 4, 14, -8.1],
    [44, 3.5, 12, -2.5], [53, 5, 15, -6.9], [64, 3.5, 11.5, -9.4], [73, 4.5, 13, -4.0],
    [82, 3, 10.8, -7.2], [91, 4, 12.6, -1.8], [38, 3, 13.2, -10.5], [68, 4, 11.8, -0.6]
  ];
  moteSpecs.forEach(([x, size, dur, delay], i) => {
    const m = document.createElement('span');
    m.className = 'oracle-mote';
    m.style.setProperty('--mx', x + '%');
    m.style.setProperty('--ms', size + 'px');
    m.style.setProperty('--md', dur + 's');
    m.style.setProperty('--mdelay', delay + 's');
    m.style.setProperty('--mc', moteColors[i % moteColors.length]);
    futureDust.append(m);
  });
}

function updateFutureProgress(celebrate = false) {
  const revealed = visionCards.filter(c => c.classList.contains('revealed')).length;
  const total = visionCards.length;
  const allDone = revealed === total;

  futureSection?.classList.toggle('all-revealed', allDone);
  if (resealBtn) resealBtn.hidden = revealed === 0;
  if (revealAllLabel) revealAllLabel.textContent = allDone ? 'Futuro Revelado ✦' : 'Revelar o Futuro';

  if (futureCounter) {
    futureCounter.textContent = allDone
      ? '✦ TODAS AS 7 VISÕES REVELADAS · Clique em qualquer foto para abrir em tela cheia'
      : revealed + ' de ' + total + ' visões reveladas · Toque em uma carta selada para dissipar a névoa';
  }
  if (prophecyLine) {
    prophecyLine.textContent = allDone
      ? '“Profecia completa: três grandes empresários, o mundo inteiro na palma da mão — e a mesma amizade dos 17 anos. Fechado?”'
      : '“O futuro ainda está envolto em névoa… revele todas as 7 visões para desbloquear a profecia completa.”';
  }
  if (allDone && celebrate) {
    launchConfetti(110);
    chime([261.63, 329.63, 392, 523.25, 659.25], 'sine');
  }
}

function revealVision(card, { silent = false, celebrateIfLast = true } = {}) {
  if (!card || card.classList.contains('revealed')) return false;
  card.classList.remove('sealed');
  card.classList.add('revealed', 'just-revealed');
  setTimeout(() => card.classList.remove('just-revealed'), 860);
  if (!silent) {
    const idx = Number(card.dataset.vision || 0);
    chime([293.66 + idx * 36, 440 + idx * 45], 'sine');
  }
  updateFutureProgress(celebrateIfLast);
  return true;
}

visionCards.forEach(card => {
  card.onclick = () => {
    const idx = Number(card.dataset.vision || 0);
    if (card.classList.contains('sealed')) {
      revealVision(card);
    } else {
      openAlbum('futuro', idx);
    }
  };
});

if (revealAllBtn) {
  revealAllBtn.onclick = () => {
    futureTimers.forEach(clearTimeout);
    futureTimers = [];
    const sealed = visionCards.filter(c => c.classList.contains('sealed'));
    if (sealed.length === 0) {
      openAlbum('futuro', 0);
      return;
    }
    chime([220, 277.18, 329.63, 440], 'sine');
    sealed.forEach((card, i) => {
      const t = setTimeout(() => {
        revealVision(card, { silent: true, celebrateIfLast: i === sealed.length - 1 });
      }, reduce.matches ? 0 : i * 140);
      futureTimers.push(t);
    });
  };
}

if (oracleDrawBtn) {
  oracleDrawBtn.onclick = () => {
    const sealed = visionCards.filter(c => c.classList.contains('sealed'));
    const pool = sealed.length > 0 ? sealed : visionCards;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    visionCards.forEach(c => c.classList.remove('oracle-focus'));
    picked.classList.add('oracle-focus');
    picked.scrollIntoView({ behavior: reduce.matches ? 'instant' : 'smooth', block: 'center' });
    setTimeout(() => picked.classList.remove('oracle-focus'), 1500);
    if (picked.classList.contains('sealed')) {
      revealVision(picked);
    } else {
      openAlbum('futuro', Number(picked.dataset.vision || 0));
    }
  };
}

if (resealBtn) {
  resealBtn.onclick = () => {
    futureTimers.forEach(clearTimeout);
    futureTimers = [];
    visionCards.forEach(c => {
      c.classList.remove('revealed', 'just-revealed', 'oracle-focus');
      c.classList.add('sealed');
    });
    updateFutureProgress(false);
    chime([329.63, 246.94], 'sine');
  };
}
