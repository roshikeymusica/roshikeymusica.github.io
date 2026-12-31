// links.txt를 읽어서 링크 버튼을 만들어 줘. 링크를 바꿀 땐 이 파일 말고 links.txt를 고치면 돼.
const list = document.querySelector('.links');

function showLinks(text) {
  for (const line of text.split('\n')) {
    if (line.trim().startsWith('#')) continue;
    const [name, url, note] = line.split('|').map((part) => part.trim());
    if (!name || !/^https?:\/\/\S+$/i.test(url || '')) continue;

    const button = document.createElement('a');
    button.className = 'button';
    button.href = url;
    button.target = '_blank';
    button.rel = 'noopener';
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

// 디스코드 상태 (Lanyard). 온라인 여부랑 게임(활동) 이름만 쓰고, 못 받아오면 칸을 숨겨.
const discordId = '1055778099431747625';
const discord = document.querySelector('.discord');

// 게임(type 0)이랑 앱이 보내는 Rich Presence를 보여줘. 직접 적은 상태 메시지(type 4)는 빼.
const isPlaying = ({ type, application_id }) => type === 0 || (application_id && type !== 4);
const verbs = { 2: '듣는 중', 3: '보는 중' };

async function showDiscord() {
  try {
    const reply = await fetch(`https://api.lanyard.rest/v1/users/${discordId}`, { signal: AbortSignal.timeout(8000) });
    const { success, data } = await reply.json();
    if (!success || !['online', 'idle', 'dnd', 'offline'].includes(data.discord_status)) throw new Error('no status');

    const online = data.discord_status !== 'offline';
    // 이름만 써. 월드나 인스턴스가 적힌 details, state는 일부러 안 써.
    const playing = online ? data.activities.filter(isPlaying) : [];
    const lines = new Set(playing.map(({ name, type }) => `${name} ${verbs[type] || '하는 중'}`));
    discord.classList.toggle('online', online);
    discord.querySelector('.state').textContent = `디스코드 ${online ? '온라인' : '오프라인'}`;
    discord.querySelector('.game').textContent = [...lines].join('\n');
    discord.hidden = false;
  } catch {
    discord.hidden = true;
  }
}
showDiscord();
setInterval(() => document.hidden || showDiscord(), 60000);
document.addEventListener('visibilitychange', () => document.hidden || showDiscord());
