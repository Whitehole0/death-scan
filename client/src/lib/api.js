const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      credentials: 'include',
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('Could not reach the account service. Check that the backend is running.');
  }

  if (response.status === 204) return null;

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = payload?.error?.message || payload?.message || 'The request could not be completed.';
    const error = new Error(message);
    error.status = response.status;
    error.code = payload?.error?.code;
    throw error;
  }

  return payload;
}

export const authApi = {
  currentUser: async (signal) => {
    const result = await request('/api/auth/me', { signal });
    return result.user;
  },
  login: (credentials) => request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  }),
  register: (details) => request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(details),
  }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
};

const queryString = (values = {}) => {
  const query = new URLSearchParams();
  Object.entries(values).forEach(([key, value]) => { if (value !== '' && value !== undefined && value !== null) query.set(key, value); });
  const result = query.toString();
  return result ? `?${result}` : '';
};
const json = (method, data) => ({ method, body: JSON.stringify(data) });

export const catalogApi = {
  genres: () => request('/api/genres'),
  series: (params) => request(`/api/series${queryString(params)}`),
  seriesBySlug: (slug) => request(`/api/series/${encodeURIComponent(slug)}`),
  chapters: (slug, params) => request(`/api/series/${encodeURIComponent(slug)}/chapters${queryString(params)}`),
  chapter: (id) => request(`/api/chapters/${encodeURIComponent(id)}`),
};

export const libraryApi = {
  bookmarks: (params = { page: 1, limit: 50 }) => request(`/api/me/bookmarks${queryString(params)}`),
  progress: (params = { page: 1, limit: 50 }) => request(`/api/me/progress${queryString(params)}`),
  addBookmark: (id) => request(`/api/me/bookmarks/${encodeURIComponent(id)}`, json('PUT', {})),
  removeBookmark: (id) => request(`/api/me/bookmarks/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  saveProgress: (id, data) => request(`/api/me/progress/${encodeURIComponent(id)}`, json('PUT', data)),
};

export const adminApi = {
  genres: () => request('/api/admin/genres'),
  createGenre: (data) => request('/api/admin/genres', json('POST', data)),
  series: () => request('/api/admin/series?page=1&limit=50'),
  createSeries: (data) => request('/api/admin/series', json('POST', data)),
  setSeriesPublished: (id, published) => request(`/api/admin/series/${id}/${published ? 'publish' : 'unpublish'}`, json('POST', {})),
  createChapter: (id, data) => request(`/api/admin/series/${id}/chapters`, json('POST', data)),
  setChapterPublished: (id, published) => request(`/api/admin/chapters/${id}/${published ? 'publish' : 'unpublish'}`, json('POST', {})),
};
