import { fonts } from './batang.js';

const grid = document.querySelector('#samples');
const all = document.querySelector('#all');
const saved = document.querySelector('#saved');
const wide = document.querySelector('#wide');
const size = document.querySelector('#size');
const selected = new Set();
let onlySaved = false;
try {
  const ids = JSON.parse(localStorage.getItem('batang-favorites') || '[]');
  for (const [, id] of fonts) if (ids.includes(id)) selected.add(id);
} catch { /* Selection still works without storage. */ }

function update() {
  all.setAttribute('aria-pressed', !onlySaved);
  saved.setAttribute('aria-pressed', onlySaved);
  saved.textContent = '★ 선택 ' + selected.size;
  document.querySelector('#empty').hidden = !onlySaved || selected.size > 0;
  for (const card of grid.children) {
    const chosen = selected.has(Number(card.dataset.id));
    card.hidden = onlySaved && !chosen;
    const star = card.querySelector('.star');
    star.setAttribute('aria-pressed', chosen);
    star.textContent = chosen ? '★' : '☆';
  }
}

function showSelection(filter) {
  onlySaved = filter;
  update();
  window.scrollTo(0, 0);
}
all.onclick = () => showSelection(false);
saved.onclick = () => showSelection(true);
wide.onclick = () => wide.setAttribute('aria-pressed', grid.classList.toggle('wide'));
size.oninput = () => {
  grid.style.setProperty('--size', size.value + 'px');
  document.querySelector('output').value = size.value + 'px';
};

const sample = document.querySelector('template').content.querySelector('article');
const formula = sample.querySelector('.formula');
if (window.katex) {
  katex.render(String.raw`T \approx 2\pi\sqrt{\frac{L}{g}}`, formula, { displayMode: true });
} else {
  formula.textContent = 'T ≈ 2π √(L/g)';
}

// Only request the large Korean font files as their samples approach the viewport.
const observer = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    observer.unobserve(target);
    const [, id, url, weight] = fonts[target.dataset.index];
    const face = new FontFace('Batang' + id, 'url("' + url + '")', {
      unicodeRange: 'U+1100-11FF, U+3130-318F, U+AC00-D7AF'
    });
    const status = target.querySelector('small');
    face.load().then(() => {
      document.fonts.add(face);
      status.textContent = weight;
      target.classList.add('ready');
    }).catch(() => {
      status.textContent = '글꼴 로드 실패';
      target.classList.add('failed');
    });
  }
}, { rootMargin: '800px' });

fonts.forEach(([name, id], index) => {
  const card = sample.cloneNode(true);
  card.dataset.index = index;
  card.dataset.id = id;
  card.style.setProperty('--sample', 'Batang' + id);
  card.querySelector('.rank').textContent = String(index + 1).padStart(2, '0');
  const link = card.querySelector('a');
  link.textContent = name + ' ↗';
  link.href = 'https://noonnu.cc/font_page/' + id;
  card.querySelector('small').textContent = '불러오는 중…';
  const star = card.querySelector('.star');
  star.setAttribute('aria-label', name + ' 선택');
  star.onclick = () => {
    if (selected.has(id)) selected.delete(id);
    else selected.add(id);
    try { localStorage.setItem('batang-favorites', JSON.stringify([...selected])); } catch {}
    update();
  };
  grid.append(card);
  observer.observe(card);
});
update();
