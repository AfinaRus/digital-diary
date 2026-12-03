import { asDate, dateKey } from './dates.js';

const storageKey = 'moy-ritm:v1';
export const newId = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
const categories = ['study', 'creative', 'voice', 'training', 'home', 'other'];
const string = value => typeof value === 'string';
const text = value => string(value) && value.trim().length > 0;
const date = value => string(value) && /^\d{4}-\d{2}-\d{2}$/.test(value) && dateKey(asDate(value)) === value;
const time = value => string(value) && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
const optionalTime = value => value === '' || time(value);
const record = value => value && typeof value === 'object' && !Array.isArray(value);
const score = value => Number.isInteger(value) && value >= 1 && value <= 5;

function emptyState() {
  return { version: 1, tasks: [], ideas: [], goals: [], journal: {}, vocal: null };
}

function starterState(today) {
  const year = asDate(today).getFullYear();
  const nextYear = year + 1;
  const task = (title, category, values = {}) => ({
    id: newId(), title, category, date: today, time: '', end: '', kind: 'flex', done: false, note: '', ...values
  });
  const goal = (title, category, deadline, steps, start = '') => ({
    id: newId(), title, category, deadline, start,
    steps: steps.map(title => ({ id: newId(), title, done: false }))
  });

  return {
    ...emptyState(),
    tasks: [
      task('Домашнее задание', 'study'),
      task('Подготовиться к контрольной', 'study'),
      task('Выделить время на вечерний креатив', 'creative')
    ],
    goals: [
      goal('Закончить большой видеопроект', 'creative', `${year}-12-31`, [
        'Собрать материалы и уточнить идею', 'Собрать черновой монтаж', 'Доработать звук и цвет', 'Посмотреть финальную версию и экспортировать'
      ]),
      goal('Сдать зачёты до конца года', 'study', `${year}-12-31`, [
        'Составить список зачётов и требований', 'Выделить время на подготовку', 'Отметить сданные зачёты'
      ]),
      goal('Подготовиться к сессии', 'study', `${nextYear}-01-11`, [
        'Собрать темы по предметам', 'Разбить темы на короткие блоки', 'Повторить сложные вопросы'
      ], `${nextYear}-01-01`)
    ]
  };
}

export function validateData(value) {
  const task = item => record(item) && text(item.id) && text(item.title) && categories.includes(item.category)
    && date(item.date) && optionalTime(item.time) && optionalTime(item.end)
    && ['flex', 'fixed'].includes(item.kind) && typeof item.done === 'boolean' && string(item.note)
    && (item.externalId === undefined || text(item.externalId))
    && (item.kind === 'fixed' || (!item.time && !item.end))
    && (!item.end || (item.time && item.end > item.time));
  const idea = item => record(item) && text(item.id) && text(item.title) && text(item.tag) && string(item.note);
  const step = item => record(item) && text(item.id) && text(item.title) && typeof item.done === 'boolean'
    && (item.taskId === undefined || text(item.taskId));
  const uniqueList = (items, validate) => Array.isArray(items) && items.every(validate)
    && new Set(items.map(item => item.id)).size === items.length;
  const goal = item => record(item) && text(item.id) && text(item.title) && categories.includes(item.category)
    && (item.deadline === '' || date(item.deadline)) && (item.start === '' || date(item.start))
    && (!item.start || !item.deadline || item.start <= item.deadline) && uniqueList(item.steps, step);
  const journal = item => record(item) && [item.energy, item.mood].every(value => value === null || score(value))
    && string(item.focus) && string(item.reflection)
    && (item.water === undefined || (Number.isInteger(item.water) && item.water >= 0 && item.water <= 8));
  const vocal = item => record(item) && Number.isInteger(item.weekday) && item.weekday >= 0 && item.weekday <= 6
    && time(item.time) && optionalTime(item.end) && (!item.end || item.end > item.time);

  const reward = item => record(item) && text(item.title) && Number.isSafeInteger(item.price) && item.price > 0;

  if (!record(value) || value.version !== 1 || !uniqueList(value.tasks, task)
      || !uniqueList(value.ideas, idea) || !uniqueList(value.goals, goal)
      || !record(value.journal) || !Object.entries(value.journal).every(([key, item]) => date(key) && journal(item))
      || (value.vocal !== null && !vocal(value.vocal))
      || (value.reward !== undefined && !reward(value.reward))) {
    throw new Error('В файле нет корректных данных дневника.');
  }
  return value;
}

export const localDiaryAdapter = {
  async load() {
    const saved = localStorage.getItem(storageKey);
    if (saved !== null) return validateData(JSON.parse(saved));

    const state = starterState(dateKey());
    await this.save(state);
    return state;
  },

  async save(state) {
    localStorage.setItem(storageKey, JSON.stringify(state));
  }
};

// The UI uses load/save through this boundary. A future adapter can use HTTP.
export const diaryStore = localDiaryAdapter;
