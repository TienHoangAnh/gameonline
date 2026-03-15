function ghShowToast(message) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.remove('hidden');
  el.classList.add('show');
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.classList.add('hidden'), 200);
  }, 2200);
}

function openGame(slug) {
  // mỗi game nằm trong thư mục riêng: /games/<slug>/<slug>.html
  window.location.href = `/games/${slug}/${slug}.html`;
}

function initCategoryDropdown() {
  const select = document.getElementById('filter-category');
  if (!select || select.closest('.gh-select-wrap')) return;

  const wrap = document.createElement('div');
  wrap.className = 'gh-select-wrap';
  select.parentNode.insertBefore(wrap, select);
  wrap.appendChild(select);
  select.classList.add('gh-select-native');

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'gh-select-trigger';
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-haspopup', 'listbox');
  const selectedOpt = select.options[select.selectedIndex];
  trigger.textContent = selectedOpt ? selectedOpt.textContent : 'Tất cả danh mục';

  const list = document.createElement('div');
  list.className = 'gh-select-list';
  list.setAttribute('role', 'listbox');
  list.hidden = true;
  for (let i = 0; i < select.options.length; i++) {
    const opt = select.options[i];
    const item = document.createElement('div');
    item.className = 'gh-select-option' + (select.value === opt.value ? ' active' : '');
    item.setAttribute('role', 'option');
    item.dataset.value = opt.value;
    item.textContent = opt.textContent;
    list.appendChild(item);
  }

  wrap.appendChild(trigger);
  wrap.appendChild(list);

  function updateTrigger() {
    const opt = select.options[select.selectedIndex];
    trigger.textContent = opt ? opt.textContent : 'Tất cả danh mục';
    list.querySelectorAll('.gh-select-option').forEach((el) => {
      el.classList.toggle('active', el.dataset.value === select.value);
    });
  }

  function openList() {
    list.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    wrap.classList.add('open');
  }
  function closeList() {
    list.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    wrap.classList.remove('open');
  }

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    if (list.hidden) openList();
    else closeList();
  });

  list.querySelectorAll('.gh-select-option').forEach((item) => {
    item.addEventListener('click', () => {
      select.value = item.dataset.value;
      updateTrigger();
      select.dispatchEvent(new Event('change', { bubbles: true }));
      closeList();
    });
  });

  document.addEventListener('click', () => closeList());
  wrap.addEventListener('click', (e) => e.stopPropagation());
}

async function renderGames() {
  const grid = document.getElementById('game-grid');
  const select = document.getElementById('filter-category');
  if (!grid || !select) return;

  grid.innerHTML = '<div class="gh-loading"></div>';

  try {
    const token = typeof getToken === 'function' ? getToken() : null;
    const [games, favorites] = await Promise.all([
      apiGetGames(),
      token ? apiGetProfileFavorites().catch(() => []) : Promise.resolve([])
    ]);
    const favSet = new Set(favorites || []);

    function applyFilter() {
      const cat = select.value;
      const filtered = games.filter((g) => cat === 'all' || g.category === cat);

      grid.innerHTML = '';

      filtered.forEach((g) => {
        const card = document.createElement('article');
        card.className = 'gh-game-card';

        if (token) {
          const favBtn = document.createElement('button');
          favBtn.type = 'button';
          favBtn.className = 'gh-fav-btn' + (favSet.has(g.slug) ? ' active' : '');
          favBtn.setAttribute('aria-label', 'Yêu thích');
          favBtn.innerHTML = favSet.has(g.slug) ? '♥' : '♡';
          favBtn.addEventListener('click', async (e) => {
            e.preventDefault();
            e.stopPropagation();
            try {
              if (favSet.has(g.slug)) {
                await apiRemoveFavorite(g.slug);
                favSet.delete(g.slug);
                favBtn.classList.remove('active');
                favBtn.innerHTML = '♡';
              } else {
                await apiAddFavorite(g.slug);
                favSet.add(g.slug);
                favBtn.classList.add('active');
                favBtn.innerHTML = '♥';
              }
              if (typeof ghShowToast === 'function') ghShowToast(favSet.has(g.slug) ? 'Đã thêm vào yêu thích.' : 'Đã bỏ khỏi yêu thích.');
            } catch (err) {
              if (typeof ghShowToast === 'function') ghShowToast(err.message || 'Thao tác thất bại.');
            }
          });
          card.appendChild(favBtn);
        }

        const thumb = document.createElement('div');
        thumb.className = 'gh-game-thumb';
        thumb.textContent = g.name;
        card.appendChild(thumb);

        const title = document.createElement('div');
        title.className = 'gh-game-title';
        title.textContent = g.name;
        card.appendChild(title);

        const meta = document.createElement('div');
        meta.className = 'gh-game-meta';
        meta.innerHTML = `<span class="gh-tag">${g.category}</span>`;
        card.appendChild(meta);

        const btn = document.createElement('button');
        btn.className = 'btn primary';
        btn.textContent = 'Play';
        btn.addEventListener('click', () => openGame(g.slug));
        card.appendChild(btn);

        grid.appendChild(card);
      });

      if (!filtered.length) {
        grid.innerHTML = '<p>No games found for this category.</p>';
      }
    }

    select.addEventListener('change', applyFilter);
    applyFilter();
  } catch (err) {
    console.error(err);
    grid.innerHTML = '<p>Failed to load games.</p>';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initCategoryDropdown();
  if (document.getElementById('game-grid')) {
    renderGames();
  }
});

