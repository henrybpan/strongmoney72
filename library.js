(() => {
  const BOOK_LINK = 'https://link.amazon/B00Cyr5Dq';
  const COVERS = 'assets/library/covers/';

  const BOOKS = [
    { slug: 'strong-money', title: 'Strong Money', subtitle: 'A Personal Guide to Financial Freedom', author: 'James Pan', spineAuthor: 'Pan', w: 74, h: 640, bg: '#0e0e0c', fg: '#d2a84a', font: 'sans', upper: true, cover: 'assets/strong-money-cover.jpg', own: true },
    { slug: 'almanack', title: 'Poor Charlie’s Almanack', subtitle: 'The Wit and Wisdom of Charles T. Munger', author: 'Edited by Peter D. Kaufman', spineAuthor: 'Munger', w: 150, h: 868, bg: '#6c2d19', fg: '#f3e6c4', font: 'serif' },
    { slug: 'intelligent-investor', title: 'The Intelligent Investor', subtitle: 'Revised Edition, updated with new commentary by Jason Zweig', author: 'Benjamin Graham & Jason Zweig', spineAuthor: 'Graham', w: 120, h: 610, bg: '#8e260d', fg: '#f6efe2', font: 'sans', upper: true },
    { slug: 'manias-panics-crashes', title: 'Manias, Panics, and Crashes', author: 'Charles P. Kindleberger', spineAuthor: 'Kindleberger', w: 62, h: 590, bg: '#d4aa75', fg: '#4f3129', font: 'serif', upper: true },
    { slug: 'money-masters', title: 'The Money Masters', author: 'John Train', spineAuthor: 'Train', w: 56, h: 573, bg: '#c9c5ad', fg: '#141412', font: 'serif', upper: true },
    { slug: 'die-with-zero', title: 'Die with Zero', author: 'Bill Perkins', spineAuthor: 'Perkins', w: 58, h: 587, bg: '#0274ca', fg: '#fde047', font: 'sans', upper: true },
    { slug: 'stock-market-genius', title: 'You Can Be a Stock Market Genius', author: 'Joel Greenblatt', spineAuthor: 'Greenblatt', w: 70, h: 601, bg: '#077009', fg: '#faf8f0', font: 'serif', upper: true },
    { slug: 'midas-touch', title: 'The Midas Touch', author: 'John Train', spineAuthor: 'Train', w: 66, h: 682, bg: '#acb390', fg: '#141412', font: 'sans', upper: true },
    { slug: 'dear-fellow-shareholders', title: 'Dear Fellow Shareholders…', author: 'Martin J. Whitman', spineAuthor: 'Whitman', w: 72, h: 606, bg: '#3b3a36', fg: '#ece8dc', font: 'serif', noCover: true },
    { slug: 'buffettology', title: 'Buffettology', author: 'Mary Buffett & David Clark', spineAuthor: 'Buffett & Clark', w: 83, h: 680, bg: '#d6d8cc', fg: '#141412', font: 'serif' },
    { slug: 'moneyball', title: 'Moneyball', author: 'Michael Lewis', spineAuthor: 'Lewis', w: 77, h: 688, bg: '#f2f6f6', fg: '#b3121b', font: 'sans', upper: true },
    { slug: 'margin-of-safety', title: 'Margin of Safety', author: 'Seth A. Klarman', spineAuthor: 'Klarman', w: 60, h: 642, bg: '#aca690', fg: '#141412', font: 'serif', upper: true },
    { slug: 'millionaire-next-door', title: 'The Millionaire Next Door', author: 'Thomas J. Stanley & William D. Danko', spineAuthor: 'Stanley & Danko', w: 64, h: 638, bg: '#d0cfce', fg: '#141412', font: 'serif', upper: true },
    { slug: 'quest-for-value', title: 'The Quest for Value', author: 'G. Bennett Stewart III', spineAuthor: 'Stewart', w: 94, h: 642, bg: '#cbb592', fg: '#141412', font: 'serif', italic: true },
    { slug: 'richer-wiser-happier', title: 'Richer, Wiser, Happier', author: 'William Green', spineAuthor: 'Green', w: 95, h: 677, bg: '#044272', fg: '#faf8f0', font: 'sans', upper: true },
    { slug: 'one-up-on-wall-street', title: 'One Up on Wall Street', author: 'Peter Lynch with John Rothchild', spineAuthor: 'Lynch', w: 92, h: 620, bg: '#332d29', fg: '#e8c25a', font: 'serif', upper: true },
  ];

  const shelf = document.getElementById('shelf');
  const dialog = document.getElementById('book-dialog');
  if (!shelf || !dialog) return;

  const label = document.getElementById('shelf-label');
  const count = document.getElementById('library-count');
  const media = document.getElementById('book-dialog-media');
  const title = document.getElementById('book-dialog-title');
  const subtitle = document.getElementById('book-dialog-sub');
  const author = document.getElementById('book-dialog-author');
  const link = document.getElementById('book-dialog-link');

  const coverSrc = (book) => book.cover || `${COVERS}${book.slug}.jpg`;
  const byline = (book) => `${book.title} · ${book.author}`;

  let current = 0;
  let opener = null;

  const buildSpine = (book, tag) => {
    const spine = document.createElement(tag);
    spine.className = `spine spine-${book.font}${book.upper ? ' spine-upper' : ''}${book.italic ? ' spine-italic' : ''}`;
    spine.style.setProperty('--w', book.w);
    spine.style.setProperty('--h', book.h);
    spine.style.setProperty('--bg', book.bg);
    spine.style.setProperty('--fg', book.fg);
    const charWidth = book.upper ? 0.78 : 0.62;
    const room = (book.h * 0.72) / ((book.title.length + book.spineAuthor.length * 0.6) * charWidth);
    spine.style.setProperty('--fs', Math.min(book.w * 0.38, room).toFixed(1));
    const name = document.createElement('span');
    name.className = 'spine-title';
    name.textContent = book.title;
    const by = document.createElement('span');
    by.className = 'spine-author';
    by.textContent = book.spineAuthor;
    spine.append(name, by);
    return spine;
  };

  const createSpine = (book, index) => {
    const spine = buildSpine(book, 'button');
    spine.type = 'button';
    spine.setAttribute('aria-label', `${book.title} by ${book.author}`);
    const preview = () => { label.textContent = byline(book); };
    spine.addEventListener('mouseenter', preview);
    spine.addEventListener('focus', preview);
    spine.addEventListener('click', () => {
      opener = spine;
      open(index);
    });
    return spine;
  };

  const render = (index) => {
    const book = BOOKS[index];
    current = index;
    if (book.noCover) {
      const spine = buildSpine(book, 'div');
      spine.classList.add('spine-large');
      spine.setAttribute('aria-hidden', 'true');
      media.replaceChildren(spine);
    } else {
      const img = document.createElement('img');
      img.src = coverSrc(book);
      img.alt = `Cover of ${book.title}`;
      media.replaceChildren(img);
    }
    title.textContent = book.title;
    subtitle.textContent = book.subtitle || '';
    subtitle.hidden = !book.subtitle;
    author.textContent = book.author;
    if (book.own) {
      link.href = BOOK_LINK;
      link.textContent = 'Check it out here ↗';
    } else {
      link.href = `https://openlibrary.org/search?q=${encodeURIComponent(`${book.title} ${book.author}`)}`;
      link.textContent = 'Look it up ↗';
    }
  };

  const open = (index) => {
    render(index);
    if (!dialog.open) dialog.showModal();
  };

  const step = (delta) => render((current + delta + BOOKS.length) % BOOKS.length);

  shelf.replaceChildren(...BOOKS.map(createSpine));
  count.textContent = `${BOOKS.length} volumes`;

  dialog.querySelector('[data-step="-1"]').addEventListener('click', () => step(-1));
  dialog.querySelector('[data-step="1"]').addEventListener('click', () => step(1));
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') step(-1);
    if (event.key === 'ArrowRight') step(1);
  });
  dialog.addEventListener('close', () => {
    const spine = shelf.children[current];
    (spine || opener)?.focus({ preventScroll: true });
    spine?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });

  const nav = document.querySelector('.shelf-nav');
  const syncNav = () => { nav.hidden = shelf.scrollWidth <= shelf.clientWidth + 1; };
  window.addEventListener('resize', syncNav);
  window.addEventListener('load', syncNav);
  syncNav();

  document.querySelectorAll('[data-shelf]').forEach((button) => {
    button.addEventListener('click', () => {
      shelf.scrollBy({ left: Number(button.dataset.shelf) * shelf.clientWidth * 0.8, behavior: 'smooth' });
    });
  });
})();
