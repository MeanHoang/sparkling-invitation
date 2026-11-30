// Scroll-story renderer: envelope intro, 4 full-screen scenes driven by scroll, confetti, balloons, music.
// No dependencies. Depends on templates.js and the helpers in app.js (parseDateTime, esc, downloadIcs).

function renderStory(host, invitation, { embed }) {
  if (host._cleanupStory) host._cleanupStory();

  const type = TYPES[invitation.type] || TYPES.birthday;
  const themeKey = THEMES[invitation.theme] ? invitation.theme : 'confetti';
  const title = invitation.title || type.titleTemplate.replace('{host}', invitation.host || '...');
  const when = parseDateTime(invitation.date, invitation.time);
  const mapsUrl = invitation.address ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(invitation.address) : '';
  const phone = (invitation.contact || '').replace(/[^\d+]/g, '');
  const isBirthday = invitation.type === 'birthday';

  const titleWords = title.split(/\s+/).filter(Boolean)
    .map((word, index) => `<span class="w" style="--i:${index}">${esc(word)}</span>`).join(' ');
  const noteWords = (invitation.note || '').split(/\s+/).filter(Boolean)
    .map((word) => `<span class="nw">${esc(word)}</span>`).join(' ');
  const weekday = when ? when.toLocaleDateString('vi-VN', { weekday: 'long' }) : '';
  const monthYear = when ? `Tháng ${when.getMonth() + 1}, ${when.getFullYear()}` : '';

  host.innerHTML = `
  <div class="story${embed ? ' ready' : ''}" data-theme="${themeKey}" data-type="${invitation.type}" data-mode="day">
    <canvas class="confetti-canvas" aria-hidden="true"></canvas>
    <div class="balloons" aria-hidden="true">${buildBalloons(themeKey)}</div>
    <div class="topbar">
      <button type="button" class="chip" data-act="mode" aria-label="Đổi sáng tối">🌙</button>
      ${embed ? '' : '<button type="button" class="chip pulse" data-act="music" aria-label="Bật nhạc">🎵 Bật nhạc</button>'}
    </div>

    ${embed ? '' : `
    <div class="envelope-screen" data-act="open" role="button" tabindex="0" aria-label="Mở thiệp">
      <div class="envelope">
        <div class="letter"><span>${type.emoji}</span></div>
        <div class="env-back"></div>
        <div class="env-front"></div>
        <div class="env-flap"></div>
        <div class="seal">${type.emoji}</div>
      </div>
      <p class="env-text">Bạn có một lời mời</p>
      <p class="env-sub">Chạm để mở thiệp</p>
    </div>`}

    <section class="scene s-hero" data-scene>
      <div class="stick">
        <p class="kicker">${esc(type.kicker)}</p>
        <h1 class="title">${titleWords}</h1>
        <div class="hero-object" ${isBirthday ? 'data-act="blow" role="button" tabindex="0" aria-label="Thổi nến"' : ''}>${buildHeroSvg(invitation.type)}</div>
        <p class="hint">${isBirthday ? 'Chạm vào bánh để thổi nến · ' : ''}Cuộn xuống ↓</p>
        <p class="toast" aria-live="polite"></p>
      </div>
    </section>

    <section class="scene s-when" data-scene>
      <div class="stick">
        <p class="kicker">Thời gian</p>
        <div class="daynum" data-target="${when ? when.getDate() : ''}">${when ? '0' : '--'}</div>
        <p class="monthyear">${esc(monthYear)}</p>
        <p class="weekday">${esc(weekday)}</p>
        <div class="timechip">🕕 ${esc(invitation.time || '--:--')}</div>
        <div class="countdown" aria-live="off"></div>
      </div>
    </section>

    <section class="scene s-where" data-scene>
      <div class="stick">
        <p class="kicker">Địa điểm</p>
        <h2 class="place">${esc(invitation.place)}</h2>
        <p class="address">${esc(invitation.address)}</p>
        <svg class="route" viewBox="0 0 300 120" aria-hidden="true">
          <path class="route-line" d="M10 104 C 70 104, 70 28, 140 50 S 235 104, 276 40" pathLength="100" />
          <g class="route-pin" transform="translate(276 40)"><text font-size="30" text-anchor="middle" y="-4">📍</text></g>
        </svg>
        ${mapsUrl ? `<a class="btn solid" href="${mapsUrl}" target="_blank" rel="noopener">Mở bản đồ</a>` : ''}
      </div>
    </section>

    <section class="scene s-final" data-scene>
      <div class="stick">
        <p class="kicker">Lời nhắn</p>
        <p class="note">${noteWords}</p>
        <h2 class="closing">${esc(type.closing)}</h2>
        <div class="actions-row">
          ${phone ? `<a class="btn solid" href="tel:${phone}">Xác nhận tham dự</a>` : ''}
          ${when ? '<button type="button" class="btn" data-act="ics">Thêm vào lịch</button>' : ''}
          <button type="button" class="btn" data-act="share">Chia sẻ</button>
        </div>
        ${embed ? '' : '<a class="made" href="' + location.pathname + '">Tạo thiệp của bạn</a>'}
      </div>
    </section>
  </div>`;

  const story = host.querySelector('.story');
  const scenes = [...story.querySelectorAll('[data-scene]')];
  const confetti = createConfetti(story.querySelector('.confetti-canvas'));
  const music = createMusic(isBirthday);
  const stopCountdown = startCountdown(story.querySelector('.countdown'), when);

  const onScroll = () => updateScenes(scenes, story, when);
  const onClick = (event) => runActionOfClickedButton(event, { story, confetti, music, invitation, title, when, embed });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  story.addEventListener('click', onClick);
  story.addEventListener('keydown', (event) => {
    if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('[role="button"]')) {
      event.preventDefault();
      event.target.click();
    }
  });
  if (!embed) document.body.style.overflow = 'hidden';
  onScroll();

  host._cleanupStory = () => {
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
    stopCountdown();
    confetti.stop();
    music.stop();
    document.body.style.overflow = '';
  };
}

// ---------- interactions ----------

function runActionOfClickedButton(event, { story, confetti, music, invitation, title, when, embed }) {
  const target = event.target.closest('[data-act]');
  if (!target) return;
  const act = target.dataset.act;

  if (act === 'open') openEnvelope(story, confetti);
  if (act === 'blow') blowCandles(story, confetti);
  if (act === 'mode') toggleMode(story, target);
  if (act === 'music') toggleMusic(music, target);
  if (act === 'ics') downloadIcs(invitation, title, when);
  if (act === 'share') shareCard(title, embed);
}

function openEnvelope(story, confetti) {
  if (story.classList.contains('opening')) return;
  story.classList.add('opening');
  setTimeout(() => {
    story.classList.add('ready');
    document.body.style.overflow = '';
    confetti.burst(window.innerWidth / 2, window.innerHeight * 0.45, 160);
  }, 1100);
}

function blowCandles(story, confetti) {
  if (story.classList.contains('blown')) return;
  story.classList.add('blown');
  const rect = story.querySelector('.hero-object').getBoundingClientRect();
  confetti.burst(rect.left + rect.width / 2, rect.top + rect.height * 0.3, 200);
  const toast = story.querySelector('.toast');
  toast.textContent = '🎉 Chúc mừng sinh nhật!';
  toast.classList.add('show');
}

function toggleMode(story, button) {
  const night = story.dataset.mode !== 'night';
  story.dataset.mode = night ? 'night' : 'day';
  button.textContent = night ? '☀️' : '🌙';
}

function toggleMusic(music, button) {
  button.classList.remove('pulse');
  if (music.isPlaying()) {
    music.stop();
    button.textContent = '🎵 Bật nhạc';
  } else {
    music.start();
    button.textContent = '🔇 Tắt nhạc';
  }
}

async function shareCard(title, embed) {
  const url = embed ? window.parent.location.href : location.href;
  if (navigator.share && !embed) {
    try {
      await navigator.share({ title, url });
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
  } catch (error) {
    // Clipboard blocked (e.g. inside an iframe); nothing else to do.
  }
}

// ---------- scroll-driven scenes ----------

function updateScenes(scenes, story, when) {
  const viewportHeight = window.innerHeight;
  scenes.forEach((scene) => {
    const rect = scene.getBoundingClientRect();
    const scrollable = Math.max(1, rect.height - viewportHeight);
    const progress = Math.min(1, Math.max(0, -rect.top / scrollable));
    scene.style.setProperty('--p', progress.toFixed(4));
    scene.classList.toggle('in', rect.top < viewportHeight * 0.6 && rect.bottom > 0);
  });

  const whenScene = story.querySelector('.s-when');
  const dayEl = story.querySelector('.daynum');
  if (when && dayEl) {
    const p = Number(whenScene.style.getPropertyValue('--p')) || 0;
    dayEl.textContent = Math.round(Math.min(1, p * 2.2) * Number(dayEl.dataset.target));
  }

  const finalScene = story.querySelector('.s-final');
  const finalProgress = Number(finalScene.style.getPropertyValue('--p')) || 0;
  const words = finalScene.querySelectorAll('.nw');
  words.forEach((word, index) => word.classList.toggle('lit', index / words.length < finalProgress * 1.8 + 0.05));
}

function startCountdown(el, when) {
  if (!el || !when) return () => {};
  const tick = () => {
    const diff = when.getTime() - Date.now();
    if (diff <= 0) {
      el.textContent = 'Sự kiện đã diễn ra 🎉';
      return;
    }
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    el.innerHTML = `Còn <b>${days}</b> ngày <b>${hours}</b> giờ <b>${minutes}</b> phút`;
  };
  tick();
  const timer = setInterval(tick, 30000);
  return () => clearInterval(timer);
}

// ---------- confetti ----------

function createConfetti(canvas) {
  const context = canvas.getContext('2d');
  const colors = ['#ff4d6d', '#ffd43b', '#51cf66', '#339af0', '#b197fc', '#ffffff', '#ff922b'];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let pieces = [];
  let frame = 0;

  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener('resize', resize);

  function burst(x, y, count) {
    if (reduceMotion) return;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 4 + Math.random() * 9;
      pieces.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 6,
        size: 6 + Math.random() * 7,
        rotation: Math.random() * 6,
        spin: (Math.random() - 0.5) * 0.4,
        color: colors[i % colors.length],
      });
    }
    if (!frame) frame = requestAnimationFrame(loop);
  }

  function loop() {
    context.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach((piece) => {
      piece.vy += 0.22;
      piece.vx *= 0.99;
      piece.x += piece.vx;
      piece.y += piece.vy;
      piece.rotation += piece.spin;
      context.save();
      context.translate(piece.x, piece.y);
      context.rotate(piece.rotation);
      context.fillStyle = piece.color;
      context.fillRect(-piece.size / 2, -piece.size / 4, piece.size, piece.size / 2);
      context.restore();
    });
    pieces = pieces.filter((piece) => piece.y < canvas.height + 20);
    frame = pieces.length ? requestAnimationFrame(loop) : 0;
    if (!pieces.length) context.clearRect(0, 0, canvas.width, canvas.height);
  }

  function stop() {
    cancelAnimationFrame(frame);
    window.removeEventListener('resize', resize);
  }

  return { burst, stop };
}

// ---------- music (synthesised with Web Audio, no audio file) ----------

function createMusic(isBirthday) {
  // [frequency in Hz, length in beats]; 0 Hz = rest.
  const happyBirthday = [
    [261.63, 0.75], [261.63, 0.25], [293.66, 1], [261.63, 1], [349.23, 1], [329.63, 2],
    [261.63, 0.75], [261.63, 0.25], [293.66, 1], [261.63, 1], [392.0, 1], [349.23, 2],
    [261.63, 0.75], [261.63, 0.25], [523.25, 1], [440.0, 1], [349.23, 1], [329.63, 1], [293.66, 1],
    [466.16, 0.75], [466.16, 0.25], [440.0, 1], [349.23, 1], [392.0, 1], [349.23, 2], [0, 2],
  ];
  const arpeggio = [261.63, 329.63, 392.0, 523.25, 392.0, 329.63].map((frequency) => [frequency, 0.5]);
  const melody = isBirthday ? happyBirthday : arpeggio;
  const beatSeconds = isBirthday ? 0.42 : 0.35;

  let audioContext = null;
  let timer = 0;
  let index = 0;
  let playing = false;

  function start() {
    if (playing) return;
    audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
    audioContext.resume();
    playing = true;
    step();
  }

  function step() {
    if (!playing) return;
    const [frequency, beats] = melody[index];
    if (frequency) playNote(frequency, beats * beatSeconds);
    index = (index + 1) % melody.length;
    timer = setTimeout(step, beats * beatSeconds * 1000);
  }

  function playNote(frequency, seconds) {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const now = audioContext.currentTime;
    oscillator.type = 'triangle';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.15, seconds * 0.95));
    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + seconds);
  }

  function stop() {
    playing = false;
    clearTimeout(timer);
  }

  return { start, stop, isPlaying: () => playing };
}

// ---------- drawings (inline SVG, no image files) ----------

function buildBalloons(themeKey) {
  const colors = THEMES[themeKey].balloons;
  if (!colors.length) return '';
  let html = '';
  for (let i = 0; i < 9; i++) {
    const color = colors[i % colors.length];
    const left = 4 + ((i * 37) % 90);
    const duration = 16 + (i % 5) * 3;
    const delay = -((i * 2.3) % 14);
    const size = 36 + (i % 3) * 14;
    html += `<svg class="balloon" style="left:${left}%;width:${size}px;animation-duration:${duration}s;animation-delay:${delay}s" viewBox="0 0 40 62">
      <ellipse cx="20" cy="22" rx="16" ry="20" fill="${color}"/>
      <ellipse cx="14" cy="14" rx="4" ry="6" fill="#fff" opacity=".35"/>
      <path d="M20 42 l-3 5 h6z" fill="${color}"/>
      <path d="M20 47 q-6 6 0 14" stroke="#ffffff" stroke-opacity=".6" fill="none"/>
    </svg>`;
  }
  return html;
}

function buildHeroSvg(typeKey) {
  if (typeKey === 'party') {
    return `<svg viewBox="0 0 200 230" class="obj" aria-hidden="true">
      <line x1="100" y1="0" x2="100" y2="52" stroke="#ffffff" stroke-opacity=".7" stroke-width="3"/>
      <circle cx="100" cy="120" r="68" fill="#dfe6ea"/>
      <g stroke="#9aa7b0" stroke-width="2" fill="none">
        <ellipse cx="100" cy="120" rx="68" ry="24"/><ellipse cx="100" cy="120" rx="68" ry="46"/>
        <ellipse cx="100" cy="120" rx="24" ry="68"/><ellipse cx="100" cy="120" rx="46" ry="68"/>
        <line x1="32" y1="120" x2="168" y2="120"/>
      </g>
      <circle cx="76" cy="92" r="14" fill="#fff" opacity=".6"/>
      <g class="sparkle" fill="#ffe066"><path d="M168 56l4 10 10 4-10 4-4 10-4-10-10-4 10-4z"/><path d="M26 160l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/></g>
    </svg>`;
  }
  if (typeKey === 'announcement') {
    return `<svg viewBox="0 0 200 230" class="obj" aria-hidden="true">
      <path d="M52 92 L150 40 V170 L52 128z" fill="#ffd43b"/>
      <rect x="22" y="90" width="38" height="40" rx="10" fill="#ff6b6b"/>
      <rect x="56" y="128" width="22" height="50" rx="8" fill="#ff6b6b" transform="rotate(-12 56 128)"/>
      <g class="waves" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round">
        <path d="M166 80 q18 25 0 50"/><path d="M182 62 q32 43 0 86"/>
      </g>
    </svg>`;
  }
  if (typeKey === 'wedding') {
    return `<svg viewBox="0 0 200 230" class="obj" aria-hidden="true">
      <circle cx="78" cy="130" r="52" fill="none" stroke="#d9b45a" stroke-width="11"/>
      <circle cx="122" cy="130" r="52" fill="none" stroke="#f3d98b" stroke-width="11"/>
      <path d="M100 52 l14 -16 l14 16 l-14 22z" fill="#a5d8ff" stroke="#ffffff" stroke-width="3"/>
      <g class="sparkle" fill="#ffffff"><path d="M30 60l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/><path d="M170 190l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/></g>
    </svg>`;
  }
  const candle = (x) => `
    <rect x="${x - 4}" y="74" width="8" height="30" rx="3" fill="#fff"/>
    <rect x="${x - 4}" y="82" width="8" height="5" fill="#ff6b6b"/><rect x="${x - 4}" y="94" width="8" height="5" fill="#ff6b6b"/>
    <path class="flame" d="M${x} 72 q-8 -10 0 -22 q8 12 0 22z" fill="#ffd43b"/>`;
  return `<svg viewBox="0 0 200 230" class="obj" aria-hidden="true">
    <ellipse cx="100" cy="214" rx="90" ry="10" fill="#000" opacity=".18"/>
    <rect x="18" y="150" width="164" height="60" rx="14" fill="#ff8fab"/>
    <rect x="36" y="104" width="128" height="52" rx="12" fill="#ffc2d1"/>
    <rect x="36" y="104" width="128" height="12" rx="6" fill="#ffffff"/>
    <g fill="#ffffff"><circle cx="52" cy="118" r="7"/><circle cx="80" cy="120" r="8"/><circle cx="108" cy="118" r="7"/><circle cx="136" cy="120" r="8"/><circle cx="154" cy="117" r="6"/></g>
    <g fill="#ffffff" opacity=".9"><circle cx="40" cy="168" r="6"/><circle cx="72" cy="176" r="6"/><circle cx="104" cy="168" r="6"/><circle cx="136" cy="176" r="6"/><circle cx="162" cy="168" r="6"/></g>
    ${candle(70)}${candle(100)}${candle(130)}
  </svg>`;
}
