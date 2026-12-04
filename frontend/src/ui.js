import { icon } from './visuals.js';

export const labels = {
  study: 'Учёба', work: 'Работа', creative: 'Творчество', voice: 'Вокал',
  training: 'Тренировки', home: 'Дом', other: 'Другое'
};
export const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);

export function button(action, label, { symbol, style = '', data = '', title } = {}) {
  const hint = title || (!label ? 'Действие' : '');
  return `<button type="button" class="button ${style}" data-action="${action}" ${hint ? `aria-label="${escape(hint)}" title="${escape(hint)}"` : ''} ${data}>${symbol ? icon(symbol, 17) : ''}${escape(label)}</button>`;
}

export const itemData = id => `data-id="${escape(id)}"`;
export const dayData = day => `data-day="${escape(day)}"`;
