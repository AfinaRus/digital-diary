import ICAL from 'ical.js';
import { dateKey, shiftDay } from './dates.js';
import { newId } from './store.js';

function localParts(time) {
  const part = value => String(value).padStart(2, '0');
  if (time.isDate) return { date: `${time.year}-${part(time.month)}-${part(time.day)}`, time: '' };
  const zoned = time.toJSDate();
  return { date: dateKey(zoned), time: `${part(zoned.getHours())}:${part(zoned.getMinutes())}` };
}

export function importCalendar(contents, today = dateKey()) {
  const calendar = new ICAL.Component(ICAL.parse(contents));
  if (calendar.name !== 'vcalendar') throw new Error('Выбери файл календаря в формате .ics.');
  for (const zone of calendar.getAllSubcomponents('vtimezone')) {
    ICAL.TimezoneService.register(new ICAL.Timezone(zone));
  }

  const events = calendar.getAllSubcomponents('vevent').map(component => new ICAL.Event(component));
  const exceptions = new Map();
  for (const event of events) {
    if (!event.isRecurrenceException()) continue;
    if (!exceptions.has(event.uid)) exceptions.set(event.uid, []);
    exceptions.get(event.uid).push(event);
  }
  const from = shiftDay(today, -30);
  const until = shiftDay(today, 365);
  const result = new Map();

  function add(event, start, end, occurrence) {
    if (event.component.getFirstPropertyValue('status') === 'CANCELLED') return;
    const externalId = `${event.uid}|${occurrence?.toString() ?? 'single'}`;
    const starts = localParts(start);
    const ends = localParts(end);
    result.set(externalId, {
      id: newId(), externalId, title: event.summary?.trim() || 'Событие календаря', category: 'other',
      date: starts.date, time: starts.time, end: ends.date === starts.date && ends.time > starts.time ? ends.time : '',
      kind: 'fixed', done: false, note: [event.location, event.description].filter(Boolean).join('\n')
    });
  }

  for (const event of events) {
    if (event.isRecurrenceException() || !event.startDate || !event.uid) continue;
    if (!event.isRecurring()) {
      add(event, event.startDate, event.endDate, null);
      continue;
    }

    for (const exception of exceptions.get(event.uid) ?? []) event.relateException(exception);
    const iterator = event.iterator();
    for (let count = 0; count < 50000; count++) {
      const occurrence = iterator.next();
      if (!occurrence) break;
      const key = localParts(occurrence).date;
      if (key > until) break;
      const { item, startDate, endDate } = event.getOccurrenceDetails(occurrence);
      const actualDay = localParts(startDate).date;
      if (actualDay >= from && actualDay <= until) add(item, startDate, endDate, occurrence);
    }
  }
  return [...result.values()];
}
