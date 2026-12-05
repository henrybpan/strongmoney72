(() => {
  const VISIBLE_WHEN_COLLAPSED = 3;
  const SEARCH_DELAY_MS = 150;

  const list = document.getElementById('letter-list');
  const input = document.getElementById('letter-search');
  const toggle = document.getElementById('letters-toggle');
  const status = document.getElementById('letters-status');
  if (!list || !input || !toggle || !status) return;

  const rows = [...list.querySelectorAll('.letter-card')];
  let expanded = false;
  let index = null;
  let loading = null;
  let timer = 0;

  const showCollapsed = () => {
    rows.forEach((row, i) => { row.hidden = !expanded && i >= VISIBLE_WHEN_COLLAPSED; });
    toggle.hidden = rows.length <= VISIBLE_WHEN_COLLAPSED;
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.textContent = expanded ? 'Show only the latest 3' : `Show all ${rows.length} letters`;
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
          index = new Map(data.map((entry) => [entry.f, `${entry.d} ${entry.t}`.toLowerCase()]));
          return index;
        })
        .catch((error) => {
          loading = null;
          throw error;
        });
    }
    return loading;
  };

  const search = (query) => {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    let found = 0;
    rows.forEach((row) => {
      const text = index.get(row.dataset.file) || '';
      const match = terms.every((term) => text.includes(term));
      row.hidden = !match;
      if (match) found += 1;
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
    if (expanded) rows[VISIBLE_WHEN_COLLAPSED].querySelector('a').focus({ preventScroll: true });
  });

  showCollapsed();
})();
