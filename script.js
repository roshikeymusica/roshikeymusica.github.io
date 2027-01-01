// links.txt를 읽어서 링크 버튼을 만들어 줘. 링크를 바꿀 땐 이 파일 말고 links.txt를 고치면 돼.
const list = document.querySelector('.links');

function showLinks(text) {
  for (const line of text.split('\n')) {
    if (line.trim().startsWith('#')) continue;
    const [name, url, ...rest] = line.split('|').map((part) => part.trim());
    if (!name || !/^https?:\/\/\S+$/i.test(url || '')) continue;

    // 주소 뒤에 '이 탭'이나 '새 탭'이라고만 적힌 칸은 설명이 아니라 여는 방법이야. 안 적으면 새 탭.
    const isTab = (part) => /^(이|새) ?탭$/.test(part);
    const sameTab = rest.find(isTab)?.startsWith('이');
    const note = rest.find((part) => part && !isTab(part));

    const button = document.createElement('a');
    button.className = 'button';
    button.href = url;
    if (!sameTab) {
      button.target = '_blank';
      button.rel = 'noopener';
    }
    button.textContent = name;
    if (note) {
      const small = document.createElement('small');
      small.textContent = note;
      button.append(small);
    }
    list.append(button);
  }
}

fetch('links.txt', { cache: 'no-cache' })
  .then((file) => (file.ok ? file.text() : ''))
  .then(showLinks)
  .catch(() => {})
  .finally(() => {
    if (!list.children.length) list.textContent = '링크를 준비하고 있어용!';
  });

// 링크 카드는 스크롤해서 화면에 들어올 때 톡 튀어나와.
const linkCard = document.querySelector('.link-card');
linkCard.classList.add('waiting');
new IntersectionObserver((entries, watcher) => {
  if (!entries.some((entry) => entry.isIntersecting)) return;
  linkCard.classList.replace('waiting', 'pop');
  watcher.disconnect();
}, { threshold: 0.2 }).observe(linkCard);

// 배경 방울을 누르면 터지고, 잠시 뒤 아래에서 새로 올라와.
const bubbles = document.querySelector('.bubbles');
bubbles.addEventListener('click', ({ target: bubble }) => {
  if (!bubble.matches('i')) return;

  const { left, top, width } = bubble.getBoundingClientRect();
  const burst = document.createElement('div');
  burst.className = 'burst';
  burst.style.cssText = `left:${left}px; top:${top}px; width:${width}px; height:${width}px`;
  const drops = 9;
  for (let n = 0; n < drops; n++) {
    const angle = ((n + Math.random() * 0.6) / drops) * Math.PI * 2;
    const far = width * 0.6 + 18 + Math.random() * 22;
    const drop = document.createElement('b');
    drop.style.setProperty('--x', `${Math.cos(angle) * far}px`);
    drop.style.setProperty('--y', `${Math.sin(angle) * far}px`);
    burst.append(drop);
  }
  bubbles.append(burst);
  setTimeout(() => burst.remove(), 700);

  const [rise] = bubble.getAnimations();
  if (rise) {
    // 1~4초 기다렸다가 맨 아래에서 다시 출발
    rise.effect.updateTiming({ delay: 1000 + Math.random() * 3000 });
    rise.currentTime = 0;
  } else {
    // "움직임 줄이기"를 켠 경우: 잠깐 사라졌다가 돌아오기
    bubble.style.visibility = 'hidden';
    setTimeout(() => (bubble.style.visibility = ''), 3000);
  }
});

// 감자를 누르면 폴짝 뛰면서 눈웃음을 짓고 하트가 나와.
const potato = document.querySelector('.potato');
const potatoBody = potato.querySelector('button');
const heartColors = ['var(--pink)', 'var(--lilac)', 'var(--sky)'];
let smileTimer;

potatoBody.addEventListener('click', () => {
  potato.classList.add('happy');
  clearTimeout(smileTimer);
  smileTimer = setTimeout(() => potato.classList.remove('happy'), 1100);

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const tilt = Math.random() < 0.5 ? -10 : 10;
  potatoBody.getAnimations().forEach((old) => old.cancel());
  potatoBody.animate([
    { scale: '1', translate: '0 0', rotate: '0deg' },
    { scale: '1.22 .72', translate: '0 0', rotate: '0deg', offset: 0.16 },
    { scale: '.88 1.14', translate: '0 -26px', rotate: `${tilt}deg`, offset: 0.42 },
    { scale: '1.16 .82', translate: '0 0', rotate: '0deg', offset: 0.66 },
    { scale: '.96 1.05', translate: '0 -3px', rotate: '0deg', offset: 0.82 },
    { scale: '1', translate: '0 0', rotate: '0deg' },
  ], { duration: 750, easing: 'ease-out' });

  for (let n = 0; n < 6; n++) {
    const heart = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    heart.setAttribute('class', 'heart');
    heart.setAttribute('viewBox', '0 0 24 22');
    heart.setAttribute('aria-hidden', 'true');
    heart.innerHTML = '<path d="M12 21C4 15 1 11 1 7a5.5 5.5 0 0 1 11-2 5.5 5.5 0 0 1 11 2c0 4-3 8-11 14Z"/>';
    heart.style.fill = heartColors[n % heartColors.length];
    potato.append(heart);

    const x = (n - 2.5) * 17 + Math.random() * 10 - 5;
    const y = -48 - Math.random() * 30;
    const turn = Math.random() * 50 - 25;
    heart.animate([
      { translate: '0 0', scale: '0', opacity: 1 },
      { translate: `${x * 0.8}px ${y * 0.75}px`, scale: '1.1', rotate: `${turn}deg`, opacity: 1, offset: 0.45 },
      { translate: `${x}px ${y}px`, scale: '.7', rotate: `${-turn}deg`, opacity: 0 },
    ], { duration: 950, delay: 90 + n * 35, easing: 'ease-out', fill: 'both' }).onfinish = () => heart.remove();
  }
});

const lessMotion = matchMedia('(prefers-reduced-motion: reduce)');

// 감자를 누르면 말도 하고, 10번 누를 때마다 감자가 우수수 떨어져.
const speech = document.querySelector('.speech');
let speechTimer;
let taps = 0;

potatoBody.addEventListener('click', () => {
  speech.textContent = "I'm a potato!";
  clearTimeout(speechTimer);
  speechTimer = setTimeout(() => (speech.textContent = ''), 2000);

  if (++taps % 10 === 0) rainPotatoes();
});

function rainPotatoes() {
  const calm = lessMotion.matches;
  const count = calm ? 10 : innerWidth < 760 ? 28 : 48;
  const rain = document.createElement('div');
  rain.className = 'rain';
  rain.setAttribute('aria-hidden', 'true');

  const falls = [];
  for (let n = 0; n < count; n++) {
    const one = potatoBody.querySelector('svg').cloneNode(true);
    const size = 38 + Math.random() * 44;
    one.style.width = `${size}px`;
    one.style.left = `calc(${((n * 0.618) % 1) * 100}% - ${size / 2}px)`;
    rain.append(one);

    if (calm) {
      // "움직임 줄이기"를 켠 경우: 떨어지지 않고 화면 아래에 가만히 나타났다가 사라져.
      one.style.bottom = `${Math.random() * 40}px`;
      continue;
    }
    one.style.top = `${-size - 10}px`;
    const turn = Math.random() * 360 - 180;
    falls.push(one.animate([
      { translate: '0 0', rotate: `${turn}deg` },
      { translate: `${Math.random() * 80 - 40}px ${innerHeight + size + 30}px`, rotate: `${turn + Math.random() * 540 - 270}deg` },
    ], { duration: 1500 + Math.random() * 1100, delay: Math.random() * 1700, easing: 'cubic-bezier(.45, .1, .8, .7)', fill: 'both' }));
  }
  document.body.append(rain);

  if (calm) {
    falls.push(rain.animate([{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], 3000));
  }
  Promise.allSettled(falls.map((fall) => fall.finished)).then(() => rain.remove());
}

// 버튼에 마우스를 올리거나 눌렀다 떼면 젤리처럼 출렁여.
function wobble(button, power) {
  if (lessMotion.matches) return;
  const sway = [1, -0.75, 0.5, -0.3, 0.15, 0];
  button.jelly = button.animate(
    [...(power < 0.15 ? [0] : []), ...sway].map((s) => ({ scale: `${1 + s * power * 0.5} ${1 - s * power}` })),
    { duration: 800, easing: 'ease-in-out' },
  );
}
document.addEventListener('pointerover', ({ target, relatedTarget, pointerType }) => {
  const button = target.closest('.button');
  if (!button || pointerType !== 'mouse' || button.contains(relatedTarget)) return;
  if (button.jelly?.playState !== 'running') wobble(button, 0.12);
});
document.addEventListener('pointerdown', ({ target }) => {
  target.closest('.button')?.jelly?.cancel();   // 누르는 동안은 납작하게
});
document.addEventListener('pointerup', ({ target }) => {
  const button = target.closest('.button');
  if (button) wobble(button, 0.18);
});

// 디스코드 상태 (Lanyard). 실시간으로 받아오고, 못 받아오면 칸을 숨겨.
const discordId = '1055778099431747625';
const discord = document.querySelector('.discord');
const activityList = discord.querySelector('.activities');

// 이름만 보여줄 활동. VRChat은 상세 정보에 월드나 인스턴스가 나와서 가려.
const nameOnly = /vrc/i;
const verbs = { 2: '듣는 중', 3: '보는 중' };

function make(tag, className, text = '') {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

function imageUrl({ application_id, assets }) {
  const id = assets?.large_image || assets?.small_image || '';
  if (id.startsWith('mp:')) return `https://media.discordapp.net/${id.slice(3)}`;
  if (id.startsWith('spotify:')) return `https://i.scdn.co/image/${id.slice(8)}`;
  if (/^\d+$/.test(id) && application_id) return `https://cdn.discordapp.com/app-assets/${application_id}/${id}.png`;
  return '';
}

function clock(ms) {
  const all = Math.max(0, Math.floor(ms / 1000));
  const [h, m, s] = [Math.floor(all / 3600), Math.floor(all / 60) % 60, all % 60];
  return `${h ? `${h}:${String(m).padStart(2, '0')}` : m}:${String(s).padStart(2, '0')}`;
}

function linkButton(text, url, hint = '') {
  const link = make('a', 'button', text);
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener';
  link.title = hint;
  return link;
}

function activityCard(activity) {
  const card = make('div', 'activity');
  const about = make('div', 'about');
  about.append(make('p', 'name', `${activity.name} ${verbs[activity.type] || '하는 중'}`));
  card.append(about);
  if (nameOnly.test(activity.name)) return card;

  const src = imageUrl(activity);
  if (src) {
    const art = make('img', 'art');
    art.alt = '';
    art.referrerPolicy = 'no-referrer';
    art.onerror = () => art.remove();
    art.src = src;
    card.prepend(art);
  }
  for (const text of [activity.details, activity.state]) {
    if (!text) continue;
    const line = make('p', '', text);
    line.title = text;
    about.append(line);
  }

  const { start, end } = activity.timestamps || {};
  if (start) {
    if (end > start) {
      const bar = make('div', 'bar');
      bar.append(make('i', ''));
      about.append(bar);
    }
    const time = make('p', 'time');
    Object.assign(time.dataset, { start, end: end > start ? end : '' });
    about.append(time);
  }

  const buttons = make('div', 'buttons');
  if (activity.type === 2 && activity.name === 'Spotify' && activity.sync_id) {
    buttons.append(linkButton('Spotify에서 듣기', `https://open.spotify.com/track/${encodeURIComponent(activity.sync_id)}`));
  }
  // 디스코드는 버튼 글자만 알려주고 주소는 안 알려줘. 그래서 진짜 버튼이 있는 디스코드 프로필로 보내.
  for (const label of activity.buttons || []) {
    buttons.append(linkButton(label, `https://discord.com/users/${discordId}`, '디스코드 프로필에서 열기'));
  }
  if (buttons.children.length) card.append(buttons);
  return card;
}

// 재생바랑 시간은 1초마다 움직여.
function tick() {
  for (const time of activityList.querySelectorAll('.time')) {
    const start = Number(time.dataset.start);
    const end = Number(time.dataset.end);
    if (!end) {
      time.textContent = `${clock(Date.now() - start)} 지남`;
      continue;
    }
    const passed = Math.min(Math.max(Date.now() - start, 0), end - start);
    time.textContent = `${clock(passed)} / ${clock(end - start)}`;
    time.previousElementSibling.firstChild.style.width = `${(passed / (end - start)) * 100}%`;
  }
}
setInterval(tick, 1000);

let lastActivities = '';
function showDiscord(data) {
  const status = data?.discord_status;
  if (!['online', 'idle', 'dnd', 'offline'].includes(status)) {
    discord.hidden = true;
    return;
  }
  const online = status !== 'offline';
  discord.classList.toggle('online', online);
  discord.querySelector('.state').textContent = `디스코드 ${online ? '온라인' : '오프라인'}`;

  // 직접 적은 상태 메시지(type 4)만 빼고 다 보여줘.
  const activities = online ? (data.activities || []).filter(({ type }) => type !== 4) : [];
  const now = JSON.stringify(activities);
  if (now !== lastActivities) {
    lastActivities = now;
    activityList.replaceChildren(...activities.map(activityCard));
    tick();
  }
  discord.hidden = false;
}

let socket;
let retryTimer;
let hideTimer;
let retryWait = 1000;

function connectDiscord() {
  clearTimeout(retryTimer);
  let heartbeat;
  const mine = (socket = new WebSocket('wss://api.lanyard.rest/socket'));
  mine.onmessage = ({ data }) => {
    const { op, t, d } = JSON.parse(data);
    if (op === 1) {
      mine.send(JSON.stringify({ op: 2, d: { subscribe_to_id: discordId } }));
      heartbeat = setInterval(() => mine.send(JSON.stringify({ op: 3 })), d.heartbeat_interval);
    } else if (t === 'INIT_STATE' || t === 'PRESENCE_UPDATE') {
      clearTimeout(hideTimer);
      hideTimer = undefined;
      retryWait = 1000;
      showDiscord(d);
    }
  };
  // 끊기면 다시 연결하고, 10초 넘게 안 되면 칸을 숨겨.
  mine.onclose = () => {
    clearInterval(heartbeat);
    hideTimer ??= setTimeout(() => (discord.hidden = true), 10000);
    retryTimer = setTimeout(connectDiscord, retryWait);
    retryWait = Math.min(retryWait * 2, 60000);
  };
}
connectDiscord();
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && socket.readyState === WebSocket.CLOSED) connectDiscord();
});
