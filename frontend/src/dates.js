export function dateKey(date = new Date()) {
  const part = value => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${part(date.getMonth() + 1)}-${part(date.getDate())}`;
}

export function asDate(key) {
  return new Date(`${key}T12:00:00`);
}

export function shiftDay(key, offset) {
  const date = asDate(key);
  date.setDate(date.getDate() + offset);
  return dateKey(date);
}

export function weekStart(key) {
  const weekday = asDate(key).getDay();
  return shiftDay(key, -((weekday + 6) % 7));
}

export function formatDay(key, options) {
  return new Intl.DateTimeFormat('ru-RU', options).format(asDate(key));
}

export function displayDate(key) {
  return formatDay(key, { day: 'numeric', month: 'long' });
}

export function monthKey(key) {
  return key.slice(0, 7) + '-01';
}

export function shiftMonth(key, count) {
  const date = asDate(monthKey(key));
  date.setMonth(date.getMonth() + count);
  return dateKey(date);
}

export function monthDays(key) {
  const first = monthKey(key);
  const next = shiftMonth(first, 1);
  const start = weekStart(first);
  const end = shiftDay(weekStart(shiftDay(next, -1)), 6);
  const days = [];
  for (let day = start; day <= end; day = shiftDay(day, 1)) days.push(day);
  return days;
}

export function weekNumber(key) {
  const thursday = asDate(shiftDay(key, 3));
  const first = Date.UTC(thursday.getFullYear(), 0, 1);
  const day = Date.UTC(thursday.getFullYear(), thursday.getMonth(), thursday.getDate());
  return Math.ceil(((day - first) / 86400000 + 1) / 7);
}
