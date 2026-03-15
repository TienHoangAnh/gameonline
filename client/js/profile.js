function showToast(message) {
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

function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

let gamesMap = {};

async function initProfile() {
  if (!getToken()) {
    window.location.href = '/login.html?redirect=' + encodeURIComponent('/profile.html');
    return;
  }

  try {
    const [profile, favorites, games] = await Promise.all([
      apiGetProfile(),
      apiGetProfileFavorites(),
      apiGetGames()
    ]);

    games.forEach((g) => { gamesMap[g.slug] = g.name; });

    const emailEl = document.getElementById('profile-email');
    const phoneEl = document.getElementById('profile-phone');
    const genderEl = document.getElementById('profile-gender');
    const dobEl = document.getElementById('profile-dob');
    const addressEl = document.getElementById('profile-address');

    if (emailEl) emailEl.value = profile.email || '';
    if (phoneEl) phoneEl.value = profile.phone || '';
    if (genderEl) genderEl.value = profile.gender || '';
    if (dobEl) dobEl.value = profile.dateOfBirth ? profile.dateOfBirth.slice(0, 10) : '';
    if (addressEl) addressEl.value = profile.address || '';

    const form = document.getElementById('profile-form');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await apiUpdateProfile({
            phone: phoneEl.value.trim(),
            gender: genderEl.value,
            dateOfBirth: dobEl.value || null,
            address: addressEl.value.trim()
          });
          showToast('Đã lưu thông tin.');
        } catch (err) {
          showToast(err.message || 'Lưu thất bại.');
        }
      });
    }

    const historyEl = document.getElementById('profile-history');
    if (historyEl) {
      async function renderHistoryPage(page) {
        historyEl.innerHTML = '<p class="gh-muted">Đang tải...</p>';
        const data = await apiGetProfileHistory(page);
        const { items, total, totalPages } = data;

        if (!items.length) {
          historyEl.innerHTML = '<p class="gh-muted">Chưa có lịch sử chơi.</p>';
          return;
        }

        let html = `
          <ul class="gh-history-list">
            ${items.map((h) => `
              <li class="gh-history-item">
                <a href="/games/${h.gameId}/${h.gameId}.html" class="gh-history-game">${gamesMap[h.gameId] || h.gameId}</a>
                <span class="gh-history-score">${h.score}</span>
                <span class="gh-history-date">${formatDate(h.createdAt)}</span>
              </li>
            `).join('')}
          </ul>`;

        if (totalPages > 1) {
          html += '<div class="gh-history-pagination">';
          for (let i = 1; i <= totalPages; i++) {
            const active = i === page ? ' active' : '';
            html += `<button type="button" class="gh-pagination-btn${active}" data-page="${i}">${i}</button>`;
          }
          html += '</div>';
        }

        historyEl.innerHTML = html;

        historyEl.querySelectorAll('.gh-pagination-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const p = parseInt(btn.dataset.page, 10);
            if (p >= 1 && p <= totalPages) renderHistoryPage(p);
          });
        });
      }

      renderHistoryPage(1);

      const clearHistoryBtn = document.getElementById('btn-clear-history');
      if (clearHistoryBtn) {
        clearHistoryBtn.onclick = async () => {
          if (!confirm('Bạn có chắc muốn xóa toàn bộ lịch sử chơi? Thao tác không thể hoàn tác.')) return;
          try {
            const res = await apiClearProfileHistory();
            showToast(`Đã xóa ${res.deleted || '0'} bản ghi lịch sử chơi.`);
            if (res.deleted > 0) {
              renderHistoryPage(1);
            } else {
              showToast('Không có bản ghi lịch sử chơi để xóa.');
            }
          } catch (err) {
            showToast(err.message || 'Xóa thất bại.');
          }
        };
      }
    }

    const favEl = document.getElementById('profile-favorites');
    if (favEl) {
      if (!favorites.length) {
        favEl.innerHTML = '<p class="gh-muted">Chưa có game yêu thích.</p>';
      } else {
        favEl.innerHTML = `
          <ul class="gh-fav-list">
            ${favorites.map((slug) => `
              <li class="gh-fav-item">
                <a href="/games/${slug}/${slug}.html" class="gh-fav-game">${gamesMap[slug] || slug}</a>
                <button type="button" class="btn ghost gh-fav-remove" data-slug="${slug}">Bỏ thích</button>
              </li>
            `).join('')}
          </ul>`;
        favEl.querySelectorAll('.gh-fav-remove').forEach((btn) => {
          btn.addEventListener('click', async () => {
            try {
              await apiRemoveFavorite(btn.dataset.slug);
              showToast('Đã bỏ game khỏi yêu thích.');
              initProfile();
            } catch (err) {
              showToast(err.message || 'Thao tác thất bại.');
            }
          });
        });
      }
    }
  } catch (err) {
    if (err.message && err.message.includes('401')) {
      window.location.href = '/login.html?redirect=' + encodeURIComponent('/profile.html');
      return;
    }
    console.error(err);
    showToast('Tải trang thất bại.');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('profile-form')) {
    initProfile();
  }
});
