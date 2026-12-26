// Noonnu category 2, popularity order, 2026-12-26. Use the face shown in each listing.
const fonts = [
  ["마루 부리", 487, "https://hangeul.pstatic.net/hangeul_static/webfont/MaruBuri/MaruBuri-Regular.woff2", "Regular"],
  ["부크크 명조", 1084, "https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2302@1.0/BookkMyungjo-Bd.woff2", "Bold"],
  ["신야르체", 2008, "https://cdn.jsdelivr.net/gh/Project-Noonnu/2611101345@r-2/r/신야르체R.woff2", "Regular"],
  ["조선궁서체", 416, "https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_20-04@1.0/ChosunGs.woff", ""],
  ["고운바탕", 733, "https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2108@1.1/GowunBatang-Regular.woff", "Regular"],
  ["조선일보명조체", 63, "https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_one@1.0/Chosunilbo_myungjo.woff", ""],
  ["리디바탕", 324, "https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_twelve@1.0/RIDIBatang.woff", ""],
  ["우아한 세리프", 1800, "https://cdn.jsdelivr.net/gh/projectnoonnu/2604-1@1.0/GraceSerif-Bold.woff2", "Bold"],
  ["KoPub바탕", 32, "https://cdn.jsdelivr.net/gh/Project-Noonnu/2611021659@webfont-32/webfont-32/KoPubBatang-Regular.woff2", "Regular"],
  ["빛의계승자체", 442, "https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_20-07@1.0/HeirofLightBold.woff", "Bold"],
  ["을유1945", 620, "https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2102-01@1.0/Eulyoo1945-Regular.woff", "Regular"],
  ["강원교육모두체", 802, "https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2201-2@1.0/GangwonEdu_OTFBoldA.woff", "Bold"],
  ["스텔라체", 1907, "https://cdn.jsdelivr.net/gh/Project-Noonnu/2608201622@stellar-serif/stellar-serif/Stellar_Serif_Bold_Condensed.woff2", "Bold Condensed"],
  ["함초롬바탕체", 654, "https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2104@1.0/HANBatang.woff", ""],
  ["균명조", 2005, "https://cdn.jsdelivr.net/gh/Project-Noonnu/2611080026@gyunmyeongjo-regular/gyunmyeongjo-regular/GyunMyeongjo-Regular.woff2", "Regular"],
  ["제주명조", 50, "https://cdn.jsdelivr.net/gh/Project-Noonnu/2611021659@webfont-50/webfont-50/JejuMyeongjo-Regular.woff2", "Regular"],
  ["서울한강체", 60, "https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_two@1.0/SeoulHangangM.woff", "Medium"],
  ["카페24 고운밤", 342, "https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_twelve@1.1/Cafe24Oneprettynight.woff", ""],
  ["국민대학교 성곡 세리프", 1863, "https://cdn.jsdelivr.net/gh/Project-Noonnu/2607101542@kmu80sungkokserif/kmu80sungkokserif/KMU80SungkokSerif.woff2", ""],
  ["조선신명조", 418, "https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_20-04@1.1/ChosunSm.woff", ""],
];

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
