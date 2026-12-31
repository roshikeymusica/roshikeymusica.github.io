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
