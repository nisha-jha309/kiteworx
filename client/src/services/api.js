import axios from 'axios';

const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');
const MEDIA_ORIGIN = (import.meta.env.VITE_MEDIA_ORIGIN || '').replace(/\/+$/, '');

// Extract CSRF cookie value (non-HttpOnly double-submit cookie set by server on login/me).
// NEVER stores authentication tokens in localStorage!
let inMemoryCsrfToken = '';

export const setCsrfToken = (token) => {
    inMemoryCsrfToken = token || '';
};

const readCsrfCookie = () => {
    if (inMemoryCsrfToken) return inMemoryCsrfToken;
    if (typeof document === 'undefined') return '';
    const match = document.cookie.match(/(?:^|;\s*)kwx_csrf_token=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : '';
};

export const resolveMediaUrl = (url) => {
    if (!url) return '';
    if (/^https?:\/\//i.test(url) || url.startsWith('data:')) return url;
    if (url.startsWith('/uploads') && MEDIA_ORIGIN) return `${MEDIA_ORIGIN}${url}`;
    return url;
};

export const publicApi = axios.create({
    baseURL: API_BASE,
    headers: { 'Content-Type': 'application/json' },
    timeout: 12000,
});

export const adminApi = axios.create({
    baseURL: API_BASE,
    withCredentials: true,
    headers: { 'Content-Type': 'application/json' },
    timeout: 30000,
});

adminApi.interceptors.request.use((config) => {
    const method = (config.method || 'get').toLowerCase();
    if (['post', 'put', 'patch', 'delete'].includes(method)) {
        const csrf = readCsrfCookie();
        if (csrf) {
            config.headers['X-CSRF-Token'] = csrf;
        }
    }
    return config;
});

adminApi.interceptors.response.use(
    (res) => res,
    (err) => {
        if (err.response?.status === 401 && typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('kwx:session-expired'));
        }
        return Promise.reject(err);
    }
);

export const submitEnquiry = (payload) => publicApi.post('/enquiries', payload);

export const getPublicSiteContent = (previewToken) =>
    publicApi.get('/public/site', {
        params: previewToken ? { previewToken } : undefined,
    });

export default publicApi;
