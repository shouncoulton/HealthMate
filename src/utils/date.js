const pad = (n) => String(n).padStart(2, '0');
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const toYMD = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const fromYMD = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const formatLong = (s) =>
  fromYMD(s).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

export const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

export const daysEndingAt = (end, n) => Array.from({ length: n }, (_, i) => toYMD(addDays(end, i - (n - 1))));

export const shortDay = (s) => DAYS[fromYMD(s).getDay()];

export const formatShort = (s) => {
  const d = fromYMD(s);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
};
