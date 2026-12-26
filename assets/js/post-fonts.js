import { fonts } from './batang.js';

export function setup(params) {
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = 'assets/css/post-fonts.css';
  document.head.append(css);

  const panel = document.createElement('aside');
  panel.lang = 'ko';
  panel.id = 'font-picker';
  panel.setAttribute('aria-label', '한글 글꼴 미리보기');
  panel.innerHTML = `
    <span role="status"></span>
    <button aria-label="이전 글꼴">←</button>
    <select aria-label="한글 글꼴"></select>
    <button aria-label="다음 글꼴">→</button>
    <a class="switch-post"></a>
    <a href="fonts.html?cards" title="카드 비교">목록</a>`;
  document.body.append(panel);
  const [prev, next] = panel.querySelectorAll('button');
  const select = panel.querySelector('select');
  const status = panel.querySelector('span');
  const toggle = panel.querySelector('.switch-post');
  toggle.textContent = params.has('sample') ? '기존 글' : '예시 글';
  select.add(new Option('현재 · Noto Sans KR', '0'));
  fonts.forEach(([name], i) => select.add(new Option(String(i + 1).padStart(2, '0') + ' · ' + name, i + 1)));
  const faces = new Map();
  const post = document.querySelector('.post-shell');

  async function change(index) {
    select.selectedIndex = index;
    params.set('font', index);
    history.replaceState(null, '', '?' + params);
    const other = new URLSearchParams(params);
    if (other.has('sample')) other.delete('sample');
    else other.set('sample', '1');
    toggle.href = '?' + other;
    status.textContent = '';
    if (!index) {
      post.style.removeProperty('--reading');
      return;
    }
    const [name, id, url] = fonts[index - 1];
    if (!faces.has(id)) {
      const face = new FontFace('Batang' + id, 'url("' + url + '")', {
        unicodeRange: 'U+1100-11FF, U+3130-318F, U+AC00-D7AF',
        weight: '400 500'
      });
      faces.set(id, face);
    }
    const face = faces.get(id);
    status.textContent = name + ' 불러오는 중…';
    try {
      await face.load();
      if (select.selectedIndex !== index) return;
      document.fonts.add(face);
      post.style.setProperty('--reading', "'Sentient', " + face.family + ", 'Reading Korean', Georgia, serif");
      status.textContent = '';
    } catch {
      faces.delete(id);
      if (select.selectedIndex !== index) return;
      post.style.removeProperty('--reading');
      status.textContent = name + ' 로드 실패 · 기본 서체로 표시 중';
    }
  }
  const step = n => change((select.selectedIndex + n + select.length) % select.length);
  prev.onclick = () => step(-1);
  next.onclick = () => step(1);
  select.onchange = () => change(select.selectedIndex);
  document.addEventListener('keydown', event => {
    if (event.target === select || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft') step(-1);
    if (event.key === 'ArrowRight') step(1);
  });
  const initial = Number(params.get('font'));
  change(Number.isInteger(initial) && initial >= 0 && initial <= fonts.length ? initial : 1);
}
