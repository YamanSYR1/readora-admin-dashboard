import { CURRENCY } from '@/constants/app';
//تنسيق دوال الارقام والاسماء والتواريخ

const currencyFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: CURRENCY });

export const formatCurrency = (value) => currencyFormatter.format(Number(value) || 0);

export const formatDecimal = (value, digits = 2) => (Number(value) || 0).toFixed(digits);

// بشيل الشرطة السفلية من اسماء
export const humanize = (value) =>
  String(value ?? '')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());

//بياخد اول حرفين من اسم الادمن ليحطو صورة افتار
export const getInitials = (name = '') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  return parts
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
};

// بحط شرطة سفلية
export const toSnakeCase = (value) => value.replace(/[A-Z]/g, (char) => `_${char.toLowerCase()}`);

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
});
// بعمل تحويل من تاريخ ل string
export const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : dateFormatter.format(date);
};
//بحسب الفرق بالثواني
export const formatRelativeTime = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  const diffSeconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSeconds < 60) return 'Just now';
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return dateFormatter.format(date);
};