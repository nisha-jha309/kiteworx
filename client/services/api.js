import axios from 'axios';

const api = axios.create({
    baseURL: '/api',
    headers: { 'Content-Type': 'application/json' },
});

export const submitEnquiry = (payload) => api.post('/enquiries', payload);
export const fetchGallery = (category) =>
    api.get('/gallery', { params: category && category !== 'All' ? { category } : {} });

export default api;