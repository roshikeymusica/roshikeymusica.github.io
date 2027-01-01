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
const message = discord.querySelector('.message');

const verbs = { 1: '방송 중', 2: '듣는 중', 3: '보는 중', 5: '경쟁 중' };
const platforms = {
  desktop: 'PC', xbox: 'Xbox', ps4: 'PS4', ps5: 'PS5', switch: 'Switch',
  android: 'Android', samsung: 'Android', ios: 'iOS', meta_quest: 'Meta Quest',
};

function make(tag, className, text = '') {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

function imageUrl(id, appId) {
  if (!id) return '';
  const rest = id.slice(id.indexOf(':') + 1);
  if (id.startsWith('mp:')) return `https://media.discordapp.net/${rest}`;
  if (id.startsWith('spotify:')) return `https://i.scdn.co/image/${rest}`;
  if (id.startsWith('youtube:')) return `https://i.ytimg.com/vi/${rest}/hqdefault.jpg`;
  if (id.startsWith('twitch:')) return `https://static-cdn.jtvnw.net/previews-ttv/live_user_${rest}-320x180.jpg`;
  if (/^\d+$/.test(id) && appId) return `https://cdn.discordapp.com/app-assets/${appId}/${id}.png`;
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

const isWeb = (url) => /^https?:\/\//i.test(url || '');

// 주소가 있으면 눌러서 열 수 있게 감싸.
function maybeLink(element, url) {
  if (!isWeb(url)) return element;
  const link = make('a', '');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener';
  link.append(element);
  return link;
}

// 큰 그림이랑 그 구석에 붙는 작은 그림. 작은 그림만 있으면 그걸 크게 보여줘.
function artwork({ application_id, assets = {} }) {
  const pictures = [
    [imageUrl(assets.large_image, application_id), assets.large_text, assets.large_url],
    [imageUrl(assets.small_image, application_id), assets.small_text, assets.small_url],
  ].filter(([src]) => src);
  if (!pictures.length) return null;

  const art = make('div', 'art');
  for (const [src, text, url] of pictures) {
    const image = make('img', '');
    image.alt = text || '';
    image.title = text || '';
    image.referrerPolicy = 'no-referrer';
    const item = maybeLink(image, url);
    image.onerror = () => {
      item.remove();
      if (!art.children.length) art.remove();
    };
    image.src = src;
    art.append(item);
  }
  return art;
}

function activityCard(activity) {
  const card = make('div', 'activity');
  const about = make('div', 'about');
  about.append(make('p', 'name', `${activity.name} ${verbs[activity.type] || '하는 중'}`));
  card.append(about);

  const art = artwork(activity);
  if (art) card.prepend(art);

  // 디스코드처럼 인원수는 state 뒤에 붙여. 그림 설명은 마우스를 못 올리는 폰에서도 보이게 글로 적고, 겹치는 글은 한 번만.
  const { details, state, assets = {}, party, platform } = activity;
  const [now, max] = party?.size || [];
  const people = now ? `(${max ? `${now}/${max}` : now}명)` : '';
  const seen = new Set([activity.name]);
  for (const [text, url, extra] of [
    [details, activity.details_url],
    [state, activity.state_url, people],
    [assets.large_text, assets.large_url],
    [assets.small_text, assets.small_url],
    [platforms[platform] && `${platforms[platform]}에서`],
  ]) {
    const fresh = text && !seen.has(text) ? text : '';
    if (!fresh && !extra) continue;
    seen.add(text);
    const line = make('p', '');
    if (fresh) line.append(maybeLink(document.createTextNode(fresh), url));
    if (extra) line.append(fresh ? ` ${extra}` : extra);
    about.append(line);
  }

  const { start, end } = activity.timestamps || {};
  if (start || end) {
    if (start && end > start) {
      const bar = make('div', 'bar');
      bar.append(make('i', ''));
      about.append(bar);
    }
    const time = make('p', 'time');
    Object.assign(time.dataset, { start: start || '', end: end > (start || 0) ? end : '' });
    about.append(time);
  }

  const buttons = make('div', 'buttons');
  if (activity.type === 2 && activity.name === 'Spotify' && activity.sync_id) {
    buttons.append(linkButton('Spotify에서 듣기', `https://open.spotify.com/track/${encodeURIComponent(activity.sync_id)}`));
  }
  if (isWeb(activity.url)) buttons.append(linkButton('방송 보러 가기', activity.url));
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
    if (!start) {
      time.textContent = `${clock(end - Date.now())} 남음`;
      continue;
    }
    const passed = Math.min(Math.max(Date.now() - start, 0), end - start);
    time.textContent = `${clock(passed)} / ${clock(end - start)}`;
    time.previousElementSibling.firstChild.style.width = `${(passed / (end - start)) * 100}%`;
  }
}
setInterval(tick, 1000);

// 게임이 두 번 잡히면(VRChat이 그래) 이름만 있는 쪽은 빼.
const hasInfo = ({ details, state, assets, party }) => Boolean(details || state || assets || party?.size);
function withoutRepeats(activities) {
  return activities.filter((one) => hasInfo(one)
    || !activities.some((other) => other.name === one.name && other.type === one.type && hasInfo(other)));
}

// 커스텀 이모지는 설정하고 몇 초 뒤에 Lanyard 데이터에서 빠져. 그럴 땐 emoji.txt에 적어둔 걸로 채워.
const savedEmoji = new Map();
let lastCustom;
fetch('emoji.txt', { cache: 'no-cache' })
  .then((file) => (file.ok ? file.text() : ''))
  .then((text) => {
    for (const line of text.split('\n')) {
      if (line.trim().startsWith('#')) continue;
      const [, state, animated, name, id] = line.match(/^(.*)\|\s*<(a?):(\w+):(\d+)>\s*$/) || [];
      if (id) savedEmoji.set(state.trim(), { name, id, animated: Boolean(animated) });
    }
    showMessage(lastCustom);
  })
  .catch(() => {});

// 직접 적은 상태 메시지. 커스텀 이모지는 그림으로, 못 불러오면 :이름:으로 보여줘.
function showMessage(custom) {
  lastCustom = custom;
  const { state } = custom || {};
  const emoji = custom?.emoji || (state && savedEmoji.get(state.trim()));
  const parts = [];
  if (emoji?.id) {
    const image = make('img', 'emoji');
    image.alt = image.title = `:${emoji.name}:`;
    image.referrerPolicy = 'no-referrer';
    image.onerror = () => image.replaceWith(image.alt);
    image.src = `https://cdn.discordapp.com/emojis/${emoji.id}.webp?size=64${emoji.animated ? '&animated=true' : ''}`;
    parts.push(image);
  } else if (emoji?.name) {
    parts.push(emoji.name);
  }
  if (state) parts.push(parts.length ? ` ${state}` : state);
  message.replaceChildren(...parts);
  message.hidden = !parts.length;
}

const statusNames = { online: '온라인', idle: '자리 비움', dnd: '방해 금지', offline: '오프라인', streaming: '방송 중' };
let lastActivities = '';
function showDiscord(data) {
  let status = data?.discord_status;
  if (!Object.hasOwn(statusNames, status)) {
    discord.hidden = true;
    return;
  }
  const online = status !== 'offline';
  const all = online ? data.activities || [] : [];
  // 방송 중인지는 상태가 아니라 활동(type 1)으로 알려줘.
  if (all.some(({ type }) => type === 1)) status = 'streaming';
  discord.dataset.status = status;
  discord.querySelector('.state').textContent = `디스코드 ${statusNames[status]}`;

  // 직접 적은 상태 메시지(type 4)는 위에 따로, 나머지는 카드로 보여줘.
  const custom = all.find(({ type }) => type === 4);
  const activities = withoutRepeats(all.filter(({ type }) => type !== 4));
  const now = JSON.stringify([custom, activities]);
  if (now !== lastActivities) {
    lastActivities = now;
    showMessage(custom);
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
