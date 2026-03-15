/**
 * Game UI helpers: page load animation, win/lose overlay
 * Include this script on game pages that need result overlay.
 */

(function () {
  'use strict';

  function hidePageLoader() {
    var loader = document.getElementById('gh-page-loader');
    if (loader) {
      loader.classList.add('hide');
      setTimeout(function () {
        loader.remove();
      }, 450);
    }
  }

  function showGameResult(isWin, scoreText, extraMessage) {
    var overlay = document.createElement('div');
    overlay.className = 'gh-result-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');

    var icon = isWin ? '🎉' : '😵';
    var title = isWin ? 'Bạn thắng!' : 'Bạn thua!';
    var boxClass = isWin ? 'win' : 'lose';

    overlay.innerHTML =
      '<div class="gh-result-box ' +
      boxClass +
      '">' +
      '<div class="gh-result-icon">' +
      icon +
      '</div>' +
      '<h2 class="gh-result-title">' +
      title +
      '</h2>' +
      '<p class="gh-result-score">' +
      (scoreText || '') +
      '</p>' +
      (extraMessage ? '<p class="gh-result-score">' + extraMessage + '</p>' : '') +
      '<div class="gh-result-actions">' +
      '<button class="btn primary gh-btn-restart">Chơi lại</button>' +
      '<button class="btn ghost gh-btn-home">Về trang chủ</button>' +
      '</div>' +
      '</div>';

    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) {
        overlay.remove();
      }
    });

    var restartBtn = overlay.querySelector('.gh-btn-restart');
    var homeBtn = overlay.querySelector('.gh-btn-home');
    if (restartBtn) {
      restartBtn.addEventListener('click', function () {
        overlay.remove();
        var btn = document.getElementById('btn-restart');
        if (btn) btn.click();
      });
    }
    if (homeBtn) {
      homeBtn.addEventListener('click', function () {
        window.location.href = '/';
      });
    }

    document.body.appendChild(overlay);
  }

  window.ghShowResult = showGameResult;
  window.ghHidePageLoader = hidePageLoader;

  if (document.readyState === 'complete') {
    hidePageLoader();
  } else {
    window.addEventListener('load', hidePageLoader);
  }
})();
