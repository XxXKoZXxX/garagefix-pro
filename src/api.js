// Thin resource wrappers over apiFetch. Centralized so URL changes are trivial.
import { apiFetch } from './auth';

const base = '/api/v1';

export const api = {
  // --- auth ---
  me: () => apiFetch(`${base}/auth/me`),

  // --- dashboard ---
  dashboard: () => apiFetch(`${base}/dashboard`),

  // --- customers ---
  customers: {
    list: (search = '') => apiFetch(`${base}/customers?search=${encodeURIComponent(search)}`),
    get: (id) => apiFetch(`${base}/customers/${id}`),
    create: (body) => apiFetch(`${base}/customers`, { method: 'POST', body: JSON.stringify(body) }),
    addDoor: (id, body) =>
      apiFetch(`${base}/customers/${id}/doors`, {
        method: 'POST',
        body: JSON.stringify(body),
      }),
  },

  // --- doors ---
  doors: {
    list: (params = {}) => {
      const q = new URLSearchParams(params).toString();
      return apiFetch(`${base}/doors${q ? `?${q}` : ''}`);
    },
    get: (id) => apiFetch(`${base}/doors/${id}`),
    update: (id, body) =>
      apiFetch(`${base}/doors/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  },

  // --- tickets ---
  tickets: {
    list: (params = {}) => {
      const q = new URLSearchParams(params).toString();
      return apiFetch(`${base}/tickets${q ? `?${q}` : ''}`);
    },
    get: (id) => apiFetch(`${base}/tickets/${id}`),
    create: (body) => apiFetch(`${base}/tickets`, { method: 'POST', body: JSON.stringify(body) }),
    update: (id, body) =>
      apiFetch(`${base}/tickets/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
    addPart: (id, body) =>
      apiFetch(`${base}/tickets/${id}/parts`, { method: 'POST', body: JSON.stringify(body) }),
    removePart: (id, lineId) =>
      apiFetch(`${base}/tickets/${id}/parts/${lineId}`, { method: 'DELETE' }),
    addLabor: (id, body) =>
      apiFetch(`${base}/tickets/${id}/labor`, { method: 'POST', body: JSON.stringify(body) }),
    removeLabor: (id, lineId) =>
      apiFetch(`${base}/tickets/${id}/labor/${lineId}`, { method: 'DELETE' }),
  },

  // --- inventory ---
  inventory: {
    list: (params = {}) => {
      const q = new URLSearchParams(params).toString();
      return apiFetch(`${base}/inventory${q ? `?${q}` : ''}`);
    },
    get: (id) => apiFetch(`${base}/inventory/${id}`),
    create: (body) => apiFetch(`${base}/inventory`, { method: 'POST', body: JSON.stringify(body) }),
    update: (id, body) =>
      apiFetch(`${base}/inventory/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
    movements: (id) => apiFetch(`${base}/inventory/${id}/movements`),
    addMovement: (id, body) =>
      apiFetch(`${base}/inventory/${id}/movements`, {
        method: 'POST',
        body: JSON.stringify(body),
      }),
  },

  // --- invoices ---
  invoices: {
    list: (params = {}) => {
      const q = new URLSearchParams(params).toString();
      return apiFetch(`${base}/invoices${q ? `?${q}` : ''}`);
    },
    get: (id) => apiFetch(`${base}/invoices/${id}`),
    create: (body) => apiFetch(`${base}/invoices`, { method: 'POST', body: JSON.stringify(body) }),
    pay: (id, body) =>
      apiFetch(`${base}/invoices/${id}/payments`, { method: 'POST', body: JSON.stringify(body) }),
  },
};
