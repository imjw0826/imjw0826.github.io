const byId = id => document.getElementById(id);
const dialog = document.querySelector('dialog');
const password = byId('password');
const error = dialog.querySelector('[role=alert]');

byId('write').onclick = () => {
  password.value = '';
  error.textContent = '';
  dialog.showModal();
};
byId('cancel').onclick = () => dialog.close();
dialog.querySelector('form').onsubmit = event => {
  event.preventDefault();
  if (password.value !== '3233') {
    error.textContent = '비밀번호가 올바르지 않습니다.';
    password.select();
    return;
  }
  dialog.close();
  // A local UI gate only. No publishing credentials are kept here.
  sessionStorage.setItem('open-editor', '1');
  location.assign('blog.html?write');
};

if (writing) {
  if (sessionStorage.getItem('open-editor')) {
    sessionStorage.removeItem('open-editor');
    startEditor();
  } else {
    location.replace('blog.html');
  }
}

function startEditor() {
  document.title = '글쓰기 — Jungwon Im';
  byId('blog-intro').hidden = true;
  const toggle = byId('preview-toggle');
  const editor = byId('editor');
  const post = byId('draft-post');
  toggle.hidden = false;
  byId('blog-list').hidden = true;
  editor.hidden = false;
  const source = byId('source');
  const status = byId('status');
  const key = 'blog-draft-v1';
  const draft = JSON.parse(localStorage.getItem(key) || '{}');
  source.value = draft.text || '';
  const photos = draft.photos || {};

  // Keep long data URLs outside the editable text as Markdown references.
  function usedPhotos() {
    return Object.entries(photos).filter(([name]) => source.value.includes('][' + name + ']'));
  }

  function markdown(preview = false) {
    const refs = usedPhotos().map(([name, url]) =>
      '[' + name + ']: ' + (preview ? '#' + name : url));
    return [source.value, ...refs].join('\n\n');
  }

  function save() {
    clearTimeout(saveTimer);
    saveTimer = null;
    try {
      localStorage.setItem(key, JSON.stringify({ text: source.value, photos: Object.fromEntries(usedPhotos()) }));
      status.textContent = '이 브라우저에 임시 저장됨';
    } catch {
      status.textContent = '저장 공간 부족 · .md 파일로 저장하세요';
    }
    if (!parser || !window.katex || !window.texmath) {
      status.textContent += ' · 미리보기 도구를 불러오지 못했습니다.';
    }
  }

  let saveTimer;
  function update() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(save, 300);
    resizeSource();
    if (!post.hidden) renderPreview();
  }

  function resizeSource() {
    if (editor.hidden) return;
    const y = window.scrollY;
    source.style.height = 'auto';
    source.style.height = source.scrollHeight + 'px';
    window.scrollTo(0, y);
  }

  function renderPreview() {
    const preview = byId('preview');
    renderMarkdown(preview, markdown(true));
    const heading = preview.querySelector(':scope > h1:first-child');
    byId('draft-title').textContent = heading?.textContent.trim() || '제목 없음';
    heading?.remove();
    byId('draft-date').textContent = new Date().toLocaleDateString('sv-SE');
    for (const image of preview.querySelectorAll('img[src^="#photo-"]')) {
      const url = photos[image.getAttribute('src').slice(1)];
      if (url) image.src = url;
    }
  }

  let editScroll = 0;
  toggle.onclick = () => {
    if (post.hidden) {
      editScroll = window.scrollY;
      renderPreview();
      editor.hidden = true;
      post.hidden = false;
      toggle.textContent = '편집';
      window.scrollTo(0, 0);
    } else {
      post.hidden = true;
      editor.hidden = false;
      toggle.textContent = '미리보기';
      resizeSource();
      source.focus({ preventScroll: true });
      window.scrollTo(0, editScroll);
    }
  };
  window.addEventListener('resize', resizeSource);
  document.fonts.ready.then(resizeSource);

  function insert(text, selection, length) {
    const start = source.selectionStart;
    source.setRangeText(text, start, source.selectionEnd, 'end');
    source.focus();
    if (length) source.setSelectionRange(start + selection, start + selection + length);
    update();
  }

  const selected = () => source.value.slice(source.selectionStart, source.selectionEnd);
  byId('math').onclick = () => {
    const formula = selected() || 'E = mc^2';
    insert('$' + formula + '$', 1, formula.length);
  };
  byId('link').onclick = () => {
    const label = selected() || '링크';
    const url = 'https://example.com';
    insert('[' + label + '](' + url + ')', label.length + 3, url.length);
  };

  function addPhoto(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onerror = () => { status.textContent = '사진을 읽지 못했습니다.'; };
    reader.onload = () => {
      const name = 'photo-' + Date.now();
      photos[name] = reader.result;
      insert('![사진][' + name + ']', 2, 2);
    };
    reader.readAsDataURL(file);
  }
  byId('photo').onclick = () => byId('file').click();
  byId('file').onchange = event => {
    addPhoto(event.target.files[0]);
    event.target.value = '';
  };
  source.onpaste = event => {
    const photo = event.clipboardData.files[0];
    if (photo?.type.startsWith('image/')) {
      event.preventDefault();
      addPhoto(photo);
    }
  };
  byId('download').onclick = () => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([markdown()], { type: 'text/markdown;charset=utf-8' }));
    link.download = (source.value.match(/^# (.+)/m)?.[1].trim() || 'post') + '.md';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };
  window.addEventListener('pagehide', () => {
    if (saveTimer) save();
  });
  source.oninput = update;
  update();
  source.focus({ preventScroll: true });
}
