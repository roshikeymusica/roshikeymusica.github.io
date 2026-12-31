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
