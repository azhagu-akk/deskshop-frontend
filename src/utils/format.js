import { DEFAULT_CURRENCY } from '../constants/index.js';

export const formatCurrency = (amount, currency = DEFAULT_CURRENCY) => {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return '—';
  }
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(Number(amount));
};

export const parseApiError = (error, fallback = 'Something went wrong. Please try again.') => {
  if (!error) return fallback;
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. The server took too long to respond.';
  }
  if (error.message === 'Network Error') {
    return import.meta.env.DEV
      ? 'Unable to reach the server. Make sure the backend is running on http://localhost:5000.'
      : 'Unable to reach the server right now. Please check your connection and try again.';
  }
  return error.message || fallback;
};
