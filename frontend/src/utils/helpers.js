import { format, parseISO } from 'date-fns';

export const formatDate = (iso, pattern = 'MMMM d, yyyy') => {
  if (!iso) return '';
  try {
    return format(parseISO(iso), pattern);
  } catch {
    return iso;
  }
};

export const formatDateTime = (iso) => formatDate(iso, 'MMM d, yyyy · h:mm a');

export const truncate = (str, len = 150) =>
  str && str.length > len ? str.slice(0, len).trimEnd() + '…' : str;

export const getErrorMessage = (error) => {
  const data = error?.response?.data;
  // Show field-level errors first — they are more specific than the generic message
  if (data?.errors) {
    return Object.values(data.errors).flat().join(' ');
  }
  if (data?.message) return data.message;
  return error?.message || 'An unexpected error occurred.';
};

export const buildSearchParams = (obj) => {
  const params = new URLSearchParams();
  Object.entries(obj).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') params.set(k, v);
  });
  return params.toString();
};
