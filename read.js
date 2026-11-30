const root = document.documentElement;
let size = 19;
try {
  size = Number(localStorage.getItem('book-reading-size')) || 19;
} catch {}
function applySize() {
  size = Math.max(16, Math.min(size, 29));
  root.style.setProperty('--reading-size', `${size / 16}rem`);
}
applySize();

const shareButton = document.querySelector('[data-share-book]');
if (shareButton && (navigator.share || navigator.clipboard?.writeText)) {
  const status = document.querySelector('[data-share-status]');
  const url = document.querySelector('link[rel="canonical"]').href;
  shareButton.hidden = false;
  shareButton.addEventListener('click', async () => {
    status.textContent = '';
    try {
      if (navigator.share) {
        await navigator.share({ title: document.title, url });
      } else {
        await navigator.clipboard.writeText(url);
        status.textContent = '웹북 링크를 복사했습니다.';
      }
    } catch (error) {
      if (error.name !== 'AbortError') {
        status.textContent = '주소창에서 웹북 링크를 복사해 주세요.';
      }
    }
  });
}

for (const button of document.querySelectorAll('[data-size]')) {
  button.addEventListener('click', () => {
    size += button.dataset.size === 'up' ? 2 : -2;
    applySize();
    try { localStorage.setItem('book-reading-size', String(size)); } catch {}
  });
}

const search = document.querySelector('#question-search');
if (search) {
  const items = [...document.querySelectorAll('#question-results li')];
  const count = document.querySelector('#search-count');
  const normalize = value => value.toLowerCase().replace(/\s+/g, '');
  function filter() {
    const query = normalize(search.value);
    let visible = 0;
    for (const item of items) {
      item.hidden = !normalize(item.querySelector('a').textContent).includes(query);
      if (!item.hidden) visible++;
    }
    count.textContent = query
      ? (visible ? `검색 결과 ${visible}개` : '해당 질문이 없습니다.')
      : `전체 ${items.length}개 질문`;
  }
  document.querySelector('#question-form').addEventListener('submit', event => {
    event.preventDefault();
    filter();
  });
  search.addEventListener('input', filter);
  filter();
}
