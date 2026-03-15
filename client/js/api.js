const API_BASE = window.location.origin.replace(/\/$/, '') + '/api';

function getToken() {
  return localStorage.getItem('gh_token');
}

function setToken(token) {
  if (!token) {
    localStorage.removeItem('gh_token');
  } else {
    localStorage.setItem('gh_token', token);
  }
}

function getUser() {
  const raw = localStorage.getItem('gh_user');
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function setUser(user) {
  if (!user) {
    localStorage.removeItem('gh_user');
  } else {
    localStorage.setItem('gh_user', JSON.stringify(user));
  }
}

async function apiRequest(path, options) {
  const token = getToken();
  const headers = Object.assign(
    { 'Content-Type': 'application/json' },
    options && options.headers ? options.headers : {}
  );

  if (token) {
    headers.Authorization = 'Bearer ' + token;
  }

  const res = await fetch(API_BASE + path, {
    ...options,
    headers
  });

  const isJson = res.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await res.json() : null;

  if (!res.ok) {
    const message = (data && data.message) || 'Request failed';
    throw new Error(message);
  }

  return data;
}

async function apiGetGames() {
  return apiRequest('/games');
}

async function apiRegister(payload) {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

async function apiLogin(payload) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

async function apiPostScore(payload) {
  return apiRequest('/scores', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

async function apiGetLeaderboard(gameId) {
  return apiRequest('/leaderboard/' + encodeURIComponent(gameId));
}

async function apiGetProfile() {
  return apiRequest('/profile');
}

async function apiUpdateProfile(payload) {
  return apiRequest('/profile', {
    method: 'PATCH',
    body: JSON.stringify(payload)
  });
}

async function apiGetProfileHistory(page = 1) {
  return apiRequest('/profile/history?page=' + encodeURIComponent(String(page)));
}

async function apiClearProfileHistory() {
  return apiRequest('/profile/history', { method: 'DELETE' });
}

async function apiGetProfileFavorites() {
  return apiRequest('/profile/favorites');
}

async function apiAddFavorite(gameId) {
  return apiRequest('/profile/favorites', {
    method: 'POST',
    body: JSON.stringify({ gameId })
  });
}

async function apiRemoveFavorite(gameId) {
  return apiRequest('/profile/favorites/' + encodeURIComponent(gameId), {
    method: 'DELETE'
  });
}

