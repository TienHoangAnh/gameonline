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

async function handleLoginPage() {
  const btn = document.getElementById('btn-login');
  if (!btn) return;

  btn.addEventListener('click', async () => {
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();
    try {
      const res = await apiLogin({ email, password });
      setToken(res.token);
      setUser(res.user);
      showToast('Đăng nhập thành công!');
      const redirect = new URLSearchParams(window.location.search).get('redirect') || '/';
      setTimeout(() => {
        window.location.href = redirect.startsWith('/') ? redirect : '/';
      }, 800);
    } catch (err) {
      showToast(err.message || 'Đăng nhập thất bại!');
    }
  });
}

async function handleRegisterPage() {
  const btn = document.getElementById('btn-register');
  if (!btn) return;

  btn.addEventListener('click', async () => {
    const username = document.getElementById('username').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();
    try {
      const res = await apiRegister({ username, email, password });
      setToken(res.token);
      setUser(res.user);
      showToast('Đăng ký thành công!');
      const redirect = new URLSearchParams(window.location.search).get('redirect') || '/';
      setTimeout(() => {
        window.location.href = redirect.startsWith('/') ? redirect : '/';
      }, 800);
    } catch (err) {
      showToast(err.message || 'Đăng ký thất bại!');
    }
  });
}

function initHeaderAuth() {
  const user = getUser();
  const usernameLink = document.getElementById('gh-username');
  const usernameFallback = document.getElementById('gh-username-fallback');
  const linkProfile = document.getElementById('link-profile');
  const btnLogin = document.getElementById('btn-login');
  const btnRegister = document.getElementById('btn-register');
  const btnLogout = document.getElementById('btn-logout');

  if (!btnLogin || !btnRegister || !btnLogout) return;

  if (user) {
    if (usernameLink) {
      usernameLink.textContent = user.username;
      usernameLink.style.display = '';
    }
    if (usernameFallback) usernameFallback.style.display = 'none';
    if (linkProfile && !window.location.pathname.includes('profile')) linkProfile.classList.remove('hidden');
    btnLogin.classList.add('hidden');
    btnRegister.classList.add('hidden');
    btnLogout.classList.remove('hidden');
  } else {
    if (usernameLink) usernameLink.style.display = 'none';
    if (usernameFallback) {
      usernameFallback.style.display = '';
      usernameFallback.textContent = '';
    }
    if (linkProfile) linkProfile.classList.add('hidden');
    btnLogin.classList.remove('hidden');
    btnRegister.classList.remove('hidden');
    btnLogout.classList.add('hidden');
  }

  btnLogin.onclick = () => {
    window.location.href = '/login.html';
  };
  btnRegister.onclick = () => {
    window.location.href = '/register.html';
  };
  btnLogout.onclick = () => {
    setToken(null);
    setUser(null);
    showToast('Đăng xuất thành công!');
    setTimeout(() => window.location.reload(), 600);
  };
}

document.addEventListener('DOMContentLoaded', () => {
  handleLoginPage();
  handleRegisterPage();
  initHeaderAuth();
});

