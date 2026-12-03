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
