// Tiny auth helper. Stores token in memory + localStorage.
// For a real app consider httpOnly cookies; localStorage is vulnerable to XSS.

const TOKEN_KEY = 'gfp_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
  const res = await fetch(path, { ...options, headers });
  if (res.status === 401) {
    setToken(null);
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = body.error || body.errors?.[0]?.msg || `request failed (${res.status})`;
    throw new Error(msg);
  }
  return body;
}

export async function login(email, password) {
  const body = await apiFetch('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  setToken(body.token);
  return body.user;
}

export function logout() {
  setToken(null);
}
