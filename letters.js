(() => {
  const VISIBLE_WHEN_COLLAPSED = 3;
  const SNIPPET_RADIUS = 80;
  const SEARCH_DELAY_MS = 150;

  const list = document.getElementById('letter-list');
  const input = document.getElementById('letter-search');
  const toggle = document.getElementById('letters-toggle');
  const status = document.getElementById('letters-status');
  if (!list || !input || !toggle || !status) return;

  const cards = [...list.querySelectorAll('.letter-card')];
  const original = new Map(cards.map((card) => [card, card.querySelector('.letter-card-text').textContent]));
  let expanded = false;
  let index = null;
  let loading = null;
  let timer = 0;

  const textOf = (card) => card.querySelector('.letter-card-text');

  const restoreText = (card) => { textOf(card).textContent = original.get(card); };

  const showCollapsed = () => {
    const cutoff = cards.length - VISIBLE_WHEN_COLLAPSED;
    cards.forEach((card, i) => {
      card.hidden = !expanded && i < cutoff;
      restoreText(card);
    });
    toggle.hidden = cards.length <= VISIBLE_WHEN_COLLAPSED;
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.textContent = expanded ? 'Show only the latest 3' : `Show all ${cards.length} letters`;
    status.textContent = '';
  };

  const loadIndex = () => {
    if (index) return Promise.resolve(index);
    if (!loading) {
      loading = fetch('letters/search.json')
        .then((response) => {
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          return response.json();
        })
        .then((data) => {
          index = new Map(data.map((entry) => [entry.f, `${entry.d} ${entry.t}`]));
          return index;
        })
        .catch((error) => {
          loading = null;
          throw error;
        });
    }
    return loading;
  };

  const snippet = (text, term) => {
    const at = text.toLowerCase().indexOf(term);
    const start = Math.max(0, at - SNIPPET_RADIUS);
    const end = Math.min(text.length, at + term.length + SNIPPET_RADIUS);
    const fragment = document.createDocumentFragment();
    const mark = document.createElement('mark');
    mark.textContent = text.slice(at, at + term.length);
    fragment.append(
      `${start > 0 ? '…' : ''}${text.slice(start, at)}`,
      mark,
      `${text.slice(at + term.length, end)}${end < text.length ? '…' : ''}`,
    );
    return fragment;
  };

  const search = (query) => {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    let found = 0;
    cards.forEach((card) => {
      const text = index.get(card.dataset.file) || '';
      const lower = text.toLowerCase();
      const match = terms.every((term) => lower.includes(term));
      card.hidden = !match;
      if (match) {
        found += 1;
        textOf(card).replaceChildren(snippet(text, terms[0]));
      } else {
        restoreText(card);
      }
    });
    toggle.hidden = true;
    status.textContent = found === 1 ? '1 letter matches.' : `${found} letters match.`;
  };

  const run = () => {
    const query = input.value.trim();
    if (!query) {
      showCollapsed();
      return;
    }
    status.textContent = 'Searching…';
    loadIndex()
      .then(() => {
        if (input.value.trim() === query) search(query);
      })
      .catch(() => {
        status.textContent = 'Search could not load. Check your connection and try again.';
      });
  };

  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(run, SEARCH_DELAY_MS);
  });
  input.addEventListener('focus', () => { loadIndex().catch(() => {}); }, { once: true });

  toggle.addEventListener('click', () => {
    expanded = !expanded;
    showCollapsed();
    if (expanded) cards[0].querySelector('a').focus({ preventScroll: true });
  });

  showCollapsed();
})();
