// A small aside on the research page. Keep it readable on touch screens too.
const trigger = document.querySelector('.confetti-trigger');
const phrases = trigger.dataset.phrases.split('|');
const aside = document.createElement('span');
aside.id = 'research-examples';
aside.textContent = ' (' + phrases.join(', ') + ')';
aside.hidden = true;
trigger.after(aside);
trigger.setAttribute('aria-controls', aside.id);
trigger.setAttribute('aria-expanded', 'false');
trigger.addEventListener('click', () => {
  aside.hidden = !aside.hidden;
  trigger.setAttribute('aria-expanded', String(!aside.hidden));
});

trigger.addEventListener('pointerenter', (event) => {
  if (event.pointerType !== 'mouse' || !aside.hidden ||
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.querySelector('.confetti-piece')) return;

  const rect = trigger.getBoundingClientRect();
  phrases.forEach((phrase, index) => {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    piece.setAttribute('aria-hidden', 'true');
    piece.textContent = phrase;
    document.body.append(piece);
    const direction = index % 2 ? 1 : -1;
    const x = rect.left + rect.width / 2 + direction * 100 - piece.offsetWidth / 2;
    piece.style.left = Math.max(0, Math.min(x, innerWidth - piece.offsetWidth)) + 'px';
    piece.style.top = rect.top + (index < 2 ? -35 : rect.height + 14) + 'px';
    const shift = index < 2 ? '-24px' : '24px';
    const fade = piece.animate([
      { opacity: 0, transform: 'translateY(0)' },
      { opacity: 1, offset: .15 },
      { opacity: 1, offset: .75 },
      { opacity: 0, transform: 'translateY(' + shift + ')' }
    ], 2200);
    fade.onfinish = () => piece.remove();
  });
});
