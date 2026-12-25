// Keep raw HTML disabled for both drafts and published posts.
const parser = window.markdownit?.({ linkify: true });
if (parser && window.texmath && window.katex) {
  parser.use(texmath, {
    engine: katex,
    delimiters: ['dollars', 'brackets'],
    katexOptions: { trust: false, maxSize: 20 }
  });
}

function renderMarkdown(container, text) {
  if (!parser) {
    container.textContent = text;
    return;
  }
  container.innerHTML = parser.render(text);
  container.querySelectorAll('pre code').forEach(block => window.hljs?.highlightElement(block));
  container.querySelectorAll('a').forEach(link => {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  });
}
