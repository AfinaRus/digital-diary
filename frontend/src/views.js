import { asDate, dateKey, displayDate, formatDay, shiftDay, weekStart } from './dates.js';
import { catTrail, icon } from './visuals.js';

export const labels = {
  study: 'Учёба', creative: 'Творчество', voice: 'Вокал',
  training: 'Тренировки', home: 'Дом', other: 'Другое'
};
export const pages = {
  today: ['Сегодня', 'today'], week: ['Неделя', 'calendar'], goals: ['Цели', 'target'],
  creative: ['Видео', 'film'], vocal: ['Вокал', 'mic']
};
export const ideaTags = ['Любой формат', 'Короткие видео', 'Влоги', 'Монтаж', 'Эксперименты'];
export const weekdayOptions = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];

export const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);

export function button(action, label, { symbol, style = '', data = '', title } = {}) {
  const hint = title || (!label ? 'Действие' : '');
  return `<button type="button" class="button ${style}" data-action="${action}" ${hint ? `aria-label="${escape(hint)}" title="${escape(hint)}"` : ''} ${data}>${symbol ? icon(symbol, 17) : ''}${escape(label)}</button>`;
}

export const itemData = id => `data-id="${escape(id)}"`;
export const dayData = day => `data-day="${escape(day)}"`;

export function tasksFor(state, day) {
  const tasks = state.tasks.filter(task => task.date === day);
  if (state.vocal && asDate(day).getDay() === state.vocal.weekday && !tasks.some(task => task.externalId === `vocal|${day}`)) {
    tasks.push({
      id: `vocal|${day}`, externalId: `vocal|${day}`, category: 'voice', title: 'Занятие по вокалу',
      kind: 'fixed', date: day, time: state.vocal.time, end: state.vocal.end, done: false, note: '', virtual: true
    });
  }
  return tasks.sort((a, b) => a.kind.localeCompare(b.kind) || (a.time || '99').localeCompare(b.time || '99'));
}

export function header(page) {
  return `<header class="topbar"><div class="topbar-inner">
    <a class="brand" href="#today"><span class="brand-icon">${icon('sparkle', 22)}</span><strong>Мой ритм<span>.</span></strong></a>
    <nav aria-label="Разделы">${Object.entries(pages).map(([key, [title, symbol]]) =>
      `<a href="#${key}" ${key === page ? 'aria-current="page"' : ''}>${icon(symbol, 17)}<span>${title}</span></a>`).join('')}</nav>
    ${button('settings', '', { symbol: 'gear', style: 'icon-button settings', title: 'Настройки и данные' })}
  </div></header>`;
}

function dateControl(day, unit = 'day') {
  const weekly = unit === 'week';
  const date = weekly ? `${displayDate(weekStart(day))} – ${displayDate(shiftDay(weekStart(day), 6))}`
    : formatDay(day, { day: 'numeric', month: 'long', weekday: 'long' });
  return `<div class="date-control">
    ${button('previous', '', { symbol: 'left', style: 'icon-button', title: weekly ? 'Предыдущая неделя' : 'Предыдущий день' })}
    <button type="button" class="date-title" data-action="pick-date" aria-label="Выбрать дату, ${escape(date)}">${icon('calendar', 16)}${escape(date[0].toLocaleUpperCase('ru-RU') + date.slice(1))}</button>
    ${button('next', '', { symbol: 'right', style: 'icon-button', title: weekly ? 'Следующая неделя' : 'Следующий день' })}
  </div>`;
}

function category(key) {
  return `<span class="tag ${key}">${labels[key]}</span>`;
}

export function taskRows(tasks) {
  return tasks.map(task => `<div class="task-row ${task.done ? 'is-done' : ''}">
    <button type="button" class="task-check" data-action="check-task" ${itemData(task.id)} ${dayData(task.date)} role="checkbox" aria-checked="${task.done}" aria-label="${escape(task.title)}">${task.done ? icon('check', 14) : ''}</button>
    <div class="task-copy"><span class="task-title">${escape(task.title)}</span>${task.time ? `<span class="task-time">${icon('clock', 13)} ${task.time}${task.end ? `–${task.end}` : ''}</span>` : ''}</div>
    ${category(task.category)}
    ${button('edit-task', '', { symbol: 'more', style: 'icon-button small', data: `${itemData(task.id)} ${dayData(task.date)}`, title: `Редактировать: ${task.title}` })}
  </div>`).join('');
}

function taskGroup(tasks, day, fixed) {
  const rows = tasks.filter(task => (task.kind === 'fixed') === fixed);
  const title = fixed ? 'По расписанию' : 'Гибкие задачи';
  return `<section class="task-group"><div class="group-title"><h3>${icon(fixed ? 'clock' : 'today', 17)} ${title}</h3><span>${rows.length}</span></div>
    ${rows.length ? taskRows(rows) : `<p class="empty-inline">${fixed ? 'На этот день свободное расписание.' : 'Гибких задач пока нет.'}</p>`}
    ${button('new-task', fixed ? 'Добавить событие' : 'Добавить задачу', { symbol: 'plus', style: 'text-button', data: `${dayData(day)} data-kind="${fixed ? 'fixed' : 'flex'}"` })}
  </section>`;
}

export function todayView(state, day) {
  const tasks = tasksFor(state, day);
  const finished = tasks.filter(task => task.done).length;
  const progress = tasks.length ? finished / tasks.length : 0;
  const note = state.journal[day] ?? {};
  const hour = new Date().getHours();
  const greeting = hour < 6 ? 'Доброй ночи!' : hour < 12 ? 'Доброе утро!' : hour < 18 ? 'Добрый день!' : 'Добрый вечер!';
  const isToday = day === dateKey();
  return `<div class="page-heading today-heading">
    <div><p class="kicker">${icon('sparkle', 15)} ${isToday ? 'Мой дневник' : 'План на день'}</p><h1>${isToday ? greeting : displayDate(day)}</h1></div>
    ${dateControl(day)}
  </div>
  <section class="hero">
    <div class="hero-copy"><span class="hero-label">${icon('target', 17)} Фокус дня</span>
      <h2>${note.focus ? escape(note.focus) : 'Одно главное дело'}</h2>
      <p>${note.focus ? 'Главное дело на эту дату' : 'Выбери, чему хочешь уделить время.'}</p>
      ${button('focus', note.focus ? 'Изменить фокус' : 'Выбрать фокус', { symbol: 'edit', style: 'hero-button' })}
    </div>
    <div class="hero-art">
      ${catTrail(progress)}
      <div class="hero-progress"><span>${icon('paw', 16)} Котик идёт за вкусняшками</span><strong>${finished} из ${tasks.length}</strong></div>
      <progress value="${finished}" max="${tasks.length || 1}" aria-label="Выполненные задачи"></progress>
    </div>
  </section>
  <div class="dashboard">
    <section class="card plan-card">
      <div class="card-heading"><div><h2>План на день</h2><p>${finished} из ${tasks.length} задач выполнено</p></div>
      ${button('new-task', 'Новая задача', { symbol: 'plus', style: 'primary', data: dayData(day) })}</div>
      ${taskGroup(tasks, day, true)}${taskGroup(tasks, day, false)}
    </section>
    <aside class="sidebar">
      <section class="card state-card"><div class="card-heading"><div><h2>Как ты?</h2><p>Отметь своё состояние.</p></div><span class="tile-icon lilac">${icon('smile', 23)}</span></div>
      ${scoreRow('energy', 'Энергия', 'bolt', note.energy)}${scoreRow('mood', 'Настроение', 'smile', note.mood)}</section>
      <section class="card reflection-card"><div class="card-heading"><div><h2>Итог дня</h2><p>Что получилось сегодня?</p></div><span class="tile-icon sage">${icon('note', 22)}</span></div>
      ${note.reflection ? `<p class="note-preview">${escape(note.reflection)}</p>` : ''}
      ${button('reflection', note.reflection ? 'Изменить запись' : 'Добавить запись', { symbol: note.reflection ? 'edit' : 'plus', style: 'outline' })}</section>
    </aside>
  </div>`;
}

function scoreRow(field, name, symbol, selected) {
  return `<div class="score-row"><h3>${icon(symbol, 15)} ${name}</h3><div class="scores" role="group" aria-label="${name}">
    ${Array.from({ length: 5 }, (_, i) => button('score', i + 1, {
      data: `data-field="${field}" data-score="${i + 1}" aria-pressed="${selected === i + 1}"`, title: `${name}: ${i + 1} из 5`
    })).join('')}</div></div>`;
}

function pageHeading(title, description, actions = '') {
  return `<div class="page-heading"><div><h1>${title}</h1><p>${description}</p></div><div class="heading-actions">${actions}</div></div>`;
}

export function weekView(state, day) {
  const monday = weekStart(day);
  const days = Array.from({ length: 7 }, (_, index) => shiftDay(monday, index));
  return `${pageHeading('Неделя', 'Пары, встречи и гибкие дела на семь дней.',
    button('import-calendar', 'Импорт .ics', { symbol: 'calendar', style: 'outline' }) + dateControl(day, 'week'))}
    <div class="week-grid">${days.map(key => {
      const tasks = tasksFor(state, key);
      return `<section class="card week-day ${key === dateKey() ? 'current' : ''}">
        <div class="card-heading"><button class="day-link" type="button" data-action="open-day" ${dayData(key)}><strong>${formatDay(key, { weekday: 'long' })}</strong><span>${displayDate(key)}</span></button>
        ${button('new-task', '', { symbol: 'plus', style: 'icon-button', title: `Добавить задачу на ${displayDate(key)}`, data: dayData(key) })}</div>
        ${tasks.length ? taskRows(tasks) : '<p class="empty-inline">Свободный день</p>'}
      </section>`;
    }).join('')}</div>`;
}

export function goalView(state) {
  return `${pageHeading('Цели', 'Большие планы состоят из маленьких шагов.',
    button('new-goal', 'Новая цель', { symbol: 'plus', style: 'primary' }))}
    <div class="goal-grid">${state.goals.map(goal => {
      const done = goal.steps.filter(step => step.done).length;
      return `<section class="card goal-card"><div class="card-heading">
        <div>${category(goal.category)}<h2>${escape(goal.title)}</h2>
        ${goal.deadline ? `<p>${goal.start ? `${displayDate(goal.start)} – ` : 'До '}${displayDate(goal.deadline)} ${asDate(goal.deadline).getFullYear()}</p>` : ''}</div>
        ${button('edit-goal', '', { symbol: 'more', style: 'icon-button', data: itemData(goal.id), title: 'Редактировать цель' })}
      </div>
      <div class="goal-progress"><span>${done} из ${goal.steps.length} шагов</span><progress value="${done}" max="${goal.steps.length || 1}" aria-label="Выполненные шаги"></progress></div>
      <div class="steps">${goal.steps.map(step => {
        const task = state.tasks.find(item => item.id === step.taskId);
        const data = `${itemData(goal.id)} data-step="${escape(step.id)}"`;
        return `<div class="goal-step ${step.done ? 'is-done' : ''}">
          <button type="button" class="task-check" data-action="check-step" ${data} role="checkbox" aria-label="${escape(step.title)}" aria-checked="${step.done}">${step.done ? icon('check', 14) : ''}</button>
          <div class="task-copy"><span class="task-title">${escape(step.title)}</span>${task ? `<button class="day-link step-date" type="button" data-action="open-day" ${dayData(task.date)}>${displayDate(task.date)}</button>` : ''}</div>
          ${!step.done && !task ? button('plan-step', '', { symbol: 'calendar', title: 'Добавить шаг в план дня', style: 'icon-button small', data }) : ''}
        </div>`;
      }).join('')}</div></section>`;
    }).join('') || '<section class="card empty-card">Добавь свою первую цель.</section>'}</div>`;
}

const prompts = {
  'Короткие видео': [
    'Покажи знакомое действие за 15 секунд и добавь неожиданный финальный кадр.',
    'Сними мини-историю без слов: три кадра, один цвет и одна эмоция.',
    'Сделай ролик из пяти деталей одного места. Последний кадр раскрывает, где ты.'
  ],
  'Влоги': [
    'Сними маленькую паузу в своём дне. Свяжи три короткие сцены закадровым голосом.',
    'Возьми одно занятие и покажи его в формате «перед», «во время» и «после».',
    'Собери портрет дня из бытовых звуков и добавь одну фразу в конце.'
  ],
  'Монтаж': [
    'Смонтируй одну сцену в двух темпах и сравни, как меняется её настроение.',
    'Соедини два разных места переходом по движению или похожей форме.',
    'Подбери три разных звуковых дорожки для одной сцены.'
  ],
  'Эксперименты': [
    'Придумай историю от лица обычного предмета. Сними всё с его точки зрения.',
    'Сними сцену, где меняется только освещение, и передай этим поворот сюжета.',
    'Сделай раскадровку для видео, в котором никто ни разу не появляется в кадре.'
  ]
};

export function randomIdea(filter, previous) {
  const options = filter === ideaTags[0]
    ? Object.entries(prompts).flatMap(([tag, titles]) => titles.map(title => ({ title, tag })))
    : prompts[filter].map(title => ({ title, tag: filter }));
  const candidates = options.filter(idea => idea.title !== previous?.title);
  return candidates[Math.floor(Math.random() * candidates.length)];
}

export function creativeView(state, filter, generated) {
  const ideas = state.ideas.filter(idea => filter === ideaTags[0] || filter === idea.tag);
  return `${pageHeading('Видео', 'Банк идей для роликов, монтажа и вечернего креатива.',
    button('new-idea', 'Новая идея', { symbol: 'plus', style: 'primary' }))}
    <section class="card prompt-card"><div><span class="hero-label">${icon('sparkle', 18)} Генератор идей</span>
      <h2>${generated ? escape(generated.title) : 'С чего начать следующий ролик?'}</h2></div>
      <div class="heading-actions">${button('generate', generated ? 'Ещё идея' : 'Подкинуть идею', { symbol: 'shuffle', style: 'primary' })}
      ${generated ? button('save-generated', 'В банк идей', { symbol: 'plus', style: 'outline' }) : ''}</div>
    </section>
    <div class="filter-row" role="group" aria-label="Формат видео">${ideaTags.map((tag, index) => button('filter', tag, {
      style: 'outline', data: `data-index="${index}" aria-pressed="${tag === filter}"`
    })).join('')}</div>
    <div class="goal-grid">${ideas.map(idea => `<section class="card goal-card"><div class="card-heading">
      <div><span class="tag creative">${escape(idea.tag)}</span><h2>${escape(idea.title)}</h2></div>
      ${button('edit-idea', '', { symbol: 'more', style: 'icon-button', title: 'Редактировать идею', data: itemData(idea.id) })}
    </div>${idea.note ? `<p class="note-preview">${escape(idea.note)}</p>` : ''}</section>`).join('') || '<section class="card empty-card">Здесь появятся сохранённые идеи.</section>'}</div>`;
}

export function vocalView(state) {
  const tasks = state.tasks.filter(task => task.category === 'voice' && !task.externalId?.startsWith('vocal|'))
    .sort((a, b) => a.date.localeCompare(b.date));
  return `${pageHeading('Вокал', 'Еженедельное занятие и время для самостоятельной практики.',
    button('new-task', 'Добавить практику', { symbol: 'plus', style: 'primary', data: 'data-category="voice"' }))}
    <div class="dashboard">
    <section class="card plan-card"><div class="card-heading"><div><h2>Моя практика</h2></div></div>
      ${tasks.length ? tasks.map(task => `<div class="practice"><button class="day-link step-date" type="button" data-action="open-day" ${dayData(task.date)}>${displayDate(task.date)}</button>${taskRows([task])}</div>`).join('') : '<p class="empty-inline">Запланируй распевку, разбор песни или запись.</p>'}
    </section>
    <section class="card state-card"><div class="card-heading"><div><h2>Занятие</h2>
      <p>${state.vocal ? `${weekdayOptions[state.vocal.weekday]}, ${state.vocal.time}${state.vocal.end ? `–${state.vocal.end}` : ''}` : 'Выбери день и время занятия.'}</p></div><span class="tile-icon lilac">${icon('mic', 23)}</span></div>
      ${button('vocal-slot', state.vocal ? 'Изменить расписание' : 'Настроить занятие', { symbol: 'calendar', style: 'outline' })}
    </section></div>`;
}
