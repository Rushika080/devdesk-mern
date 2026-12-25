import axios from 'axios';
import toast from 'react-hot-toast';

// Same origin, so the HTTP-only cookie is sent automatically
const http = axios.create({ baseURL: '/api' });
const unwrap = (request) => request.then((res) => res.data.data);
export const errorText = (err) => err.response?.data?.error ?? 'Cannot reach the server';
export const showError = (err) => toast.error(errorText(err));

export const api = {
  get: (url, params) => unwrap(http.get(url, { params })),
  post: (url, body) => unwrap(http.post(url, body)),
  patch: (url, body) => unwrap(http.patch(url, body)),
  remove: (url) => unwrap(http.delete(url)),
};
