import { asDate, dateKey, displayDate, formatDay, monthDays, monthKey, shiftDay, weekNumber, weekStart } from './dates.js';
import { button, dayData, escape, itemData, labels } from './ui.js';
import { icon } from './visuals.js';
import { clockText, durationText, effectiveRewards, focusTotals, habitStats, habitStreak, projectSections, projectsFor, safeLink, stopwatchSeconds, wallet, wordsFor } from './journal-data.js';

const weekdays = ['ПН','ВТ','СР','ЧТ','ПТ','СБ','ВС'];
const cap = text => text[0].toLocaleUpperCase('ru-RU') + text.slice(1);
const monthLabel = day => cap(formatDay(day, {month:'long',year:'numeric'}).replace(/\s*г\.$/, ''));
const segment = (action,title,active,data) => button(action,title,{style:active ? 'primary' : 'outline',data:`${data} aria-pressed="${active}"`});

function monthHeading(month) {
  return `<div class="month-controls">
    ${button('month-offset','',{symbol:'left',style:'outline icon-button small',data:'data-offset="-1"',title:'Предыдущий месяц'})}
    <strong>${monthLabel(month)}</strong>
    ${button('month-offset','',{symbol:'right',style:'outline icon-button small',data:'data-offset="1"',title:'Следующий месяц'})}
  </div>`;
}

function dayStatus(tasks) {
  const done = tasks.filter(task => task.done).length;
  return tasks.length && done === tasks.length ? 'complete' : done ? 'partial' : '';
}

function dayDots(tasks) {
  const types = [...new Set(tasks.map(task => task.category === 'creative' ? 'creative' : task.category === 'training' ? 'training' : 'tasks'))];
  return `<span class="day-dots" aria-hidden="true">${types.map(type => `<i class="${type}"></i>`).join('')}</span>`;
}

function calendarDays(month, day, forDay, resting) {
  return monthDays(month).map((key,index) => {
    const tasks = forDay(key);
    const status = dayStatus(tasks);
    return `<button type="button" class="calendar-date ${status} ${resting(key) ? 'resting' : ''} ${monthKey(key) !== month ? 'outside' : ''}"
      data-action="open-day" ${dayData(key)} aria-pressed="${key === day}" aria-label="${displayDate(key)}, задач: ${tasks.length}">
      <span>${asDate(key).getDate()}</span>${dayDots(tasks)}</button>${index % 7 === 6 ? `<small>W${weekNumber(shiftDay(key,-6))}</small>` : ''}`;
  }).join('');
}

export function monthCard(month, day, forDay, resting) {
  const tasks = forDay(day);
  const complete = monthDays(month).filter(key => monthKey(key) === month && dayStatus(forDay(key)) === 'complete').length;
  const reset = button('go-today','Сегодня',{style:'outline'});
  return `<aside class="right-agenda">
    <section class="card month-card" aria-label="Календарь месяца">
      ${monthHeading(month)}
      <p class="month-total"><strong>${complete}</strong> · закрыто дней за месяц</p>
      <div class="month-grid">${weekdays.map(name => `<small>${name}</small>`).join('')}<span></span>${calendarDays(month,day,forDay,resting)}</div>
      <p class="month-legend"><span><i class="tasks"></i> задачи</span><span><i class="creative"></i> контент</span><span><i class="training"></i> тренировки</span>
      <span><i class="complete-dot"></i> всё закрыто</span><span><i class="partial-dot"></i> частично</span><span><i class="rest-dot"></i> отдых</span></p>
    </section>
    <section class="card agenda-card" aria-label="Дела выбранного дня">
      <h2>${displayDate(day)} <small>${formatDay(day,{weekday:'long'})}</small></h2>
      <div class="agenda-links">${reset}<a class="button outline" href="#week">Неделя</a></div>
      <div class="agenda-list">${tasks.map(task => `<div class="agenda-row"><time>${task.time || '–'}</time><div>
      <button type="button" class="agenda-task ${task.done ? 'is-done' : ''}" data-action="edit-task" ${dayData(day)} ${itemData(task.id)}>
        <span class="agenda-icon ${task.category}">${icon(task.done ? 'check' : task.category === 'creative' ? 'film' : 'today',16)}</span>
        <span><strong>${escape(task.title)}</strong><small>${labels[task.category]}${task.end ? ` · до ${task.end}` : ''}</small></span></button>
      </div></div>`).join('') || '<p class="empty-inline">На этот день дел нет.</p>'}</div>
      ${button('new-task', `Задача на ${displayDate(day)}`, {symbol:'plus',style:'outline agenda-add',data:dayData(day)})}
    </section>
  </aside>`;
}

export function weekStrip(day, forDay, local = false) {
  const monday = weekStart(day);
  return `<section class="card week-strip"><div class="card-heading"><h2 class="caps">Эта неделя</h2>${local ? '' : '<a class="button outline" href="#week">Открыть</a>'}</div>
    <div class="week-strip-days">${weekdays.map((label,index) => {
      const key = shiftDay(monday,index);
      const tasks = forDay(key);
      return `<button type="button" class="${dayStatus(tasks)}" data-action="${local ? 'local-day' : 'open-day'}" ${dayData(key)} aria-pressed="${day === key}"><small>${label}</small><strong>${asDate(key).getDate()}</strong><i></i>${dayDots(tasks)}</button>`;
    }).join('')}</div>
  </section>`;
}

export function focusCards(state, day, range) {
  const { today, sessions, todaySeconds, weekSeconds } = focusTotals(state, day);
  const clock = state.focusClock;
  const log = range === 'week' ? sessions : today;
  const breakdown = Object.entries(labels).map(([category, label]) => ({
    category, label, seconds: sessions.filter(item => item.category === category).reduce((sum,item) => sum + item.seconds,0)
  })).filter(item => item.seconds);
  return `<section class="card focus-timer" aria-label="Таймер фокуса">
    <div class="card-heading"><div><h2>Таймер фокуса</h2><p>Сегодня: ${durationText(todaySeconds)} · за неделю: ${durationText(weekSeconds)}</p></div>
      <select aria-label="Раздел таймера" data-focus-category ${clock ? 'disabled' : ''}>${Object.entries(labels).map(([key,title]) =>
        `<option value="${key}" ${key === (clock?.category ?? state.focusCategory ?? 'study') ? 'selected' : ''}>${title}</option>`).join('')}</select>
    </div>
    <div class="clock-face"><time data-stopwatch>${clockText(stopwatchSeconds(clock))}</time>
      <span>${clock?.started ? 'Идёт' : clock ? 'На паузе' : 'Готов к старту'}</span></div>
    <div class="focus-buttons">
      ${button('focus-stop','',{symbol:'stop',style:'focus-control',title:'Завершить фокус'})}
      ${button('focus-toggle','',{symbol:clock?.started ? 'pause' : 'play',style:'focus-control',title:clock?.started ? 'Пауза' : clock ? 'Продолжить фокус' : 'Начать фокус'})}
      ${button('focus-log','Вручную',{symbol:'plus',style:'primary'})}
    </div>
  </section>
  <section class="card focus-history"><h2 class="caps">Время в фокусе · эта неделя</h2>
    <strong class="focus-total">${durationText(weekSeconds)}</strong>
    <div class="focus-breakdown">${breakdown.map(item => `<span class="${item.category}" style="flex-grow:${item.seconds}" title="${item.label}"></span>`).join('')}</div>
    <p class="focus-legend">${breakdown.map(item => `<span>${item.label} ${Math.round(item.seconds / weekSeconds * 100)}%</span>`).join('')}</p>
    <div class="focus-history-tabs">
      ${segment('focus-range','Сегодня',range !== 'week','data-range="day"')}
      ${segment('focus-range','Неделя',range === 'week','data-range="week"')}
      ${button('focus-log','Добавить время',{symbol:'plus',style:'outline'})}
    </div>
    <div class="focus-entries">${log.slice().reverse().map(item => `<div><span>${escape(item.title || labels[item.category])}</span>
      <strong>${durationText(item.seconds)}</strong>${button('focus-log','',{symbol:'edit',style:'icon-button small',title:'Редактировать время',data:itemData(item.id)})}</div>`).join('') || '<p class="empty-inline">Здесь появятся сеансы фокуса.</p>'}</div>
  </section>`;
}

function habitButtons(habit, day) {
  const mark = habit.marks[day];
  const options = [['done',habit.title,'Выполнено'],['missed','−','Не выполнено'],['rest','○','Не было в планах']];
  return `<div class="habit-pill">${options.map(([value,title,description]) => button('habit-mark',title,{
    style:`outline habit-${value}`, title:`${habit.title}: ${description}`, data:`${itemData(habit.id)} ${dayData(day)} data-mark="${value}" aria-pressed="${mark === value}"`
  })).join('')}</div>`;
}

export function habitCard(state, day, full = false) {
  const habits = state.habits ?? [];
  const count = habits.filter(habit => habit.marks[day] === 'done').length;
  return `<section class="card habit-card"><div class="card-heading"><div><h2 class="caps">${full ? 'Сегодня' : 'Привычки'}</h2><p>${full ? displayDate(day) : `${count}/${habits.length}`}</p></div>
    ${button('habit-edit','Добавить',{symbol:'plus',style:'outline',title:'Добавить привычку'})}</div>
    <div class="habit-pills">${habits.map(habit => habitButtons(habit,day)).join('') || '<p class="empty-inline">Добавь привычку, которую хочешь отслеживать.</p>'}</div>
    ${full ? '<p class="form-hint">− не выполнено · ○ не было в планах</p>' : '<a class="button outline" href="#habits">Трекер за месяц</a>'}
  </section>`;
}

export function sectionHero(title, script, description, stamp, stats = [], theme = 'lilac') {
  return `<header class="section-hero ${theme}"><p class="caps">Мой дневник</p><p class="script-greeting">${script}</p>
    <h1>${title}</h1><p class="section-summary">${description}</p><span class="seal">${icon(stamp,34)}</span>
    ${stats.length ? `<div class="section-stats">${stats.map(([value,label]) => `<div><strong>${value}</strong><span>${label}</span></div>`).join('')}</div>` : ''}
  </header>`;
}

export function habitsView(state, day, month) {
  const habits = state.habits ?? [];
  const stats = habitStats(habits,day);
  const days = monthDays(month).filter(key => monthKey(key) === month);
  return `${sectionHero('Привычки','mes habitudes','Отмечай привычки по дням. День отдыха сохраняет серию.','list',[
    [`${stats.done}/${habits.length}`,'сегодня'],[`${stats.rate}%`,'за месяц'],[stats.best,'лучшая серия']
  ],'rose')}${habitCard(state,day,true)}
    <section class="card habit-tracker"><div class="card-heading"><h2 class="caps">Трекер</h2>${monthHeading(month)}</div>
    ${habits.length ? `<div class="habit-table"><table><thead><tr><th>Привычка</th>${days.map(key => `<th scope="col">${asDate(key).getDate()}</th>`).join('')}</tr></thead>
    <tbody>${habits.map(habit => `<tr><th scope="row">${button('habit-edit',habit.title,{data:itemData(habit.id)})}<small>${habitStreak(habit,day)} подряд</small></th>
    ${days.map(key => `<td>${button('habit-cycle',{'done':'✓','missed':'−','rest':'○'}[habit.marks[key]] || '·',{
      style:`mark-cell ${habit.marks[key] ?? ''}`,data:`${itemData(habit.id)} ${dayData(key)}`,
      title:`${habit.title}, ${displayDate(key)}: ${{'done':'выполнено','missed':'не выполнено','rest':'не было в планах'}[habit.marks[key]] || 'без отметки'}`
    })}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '<p class="empty-inline">Месячный трекер появится, когда добавишь привычки.</p>'}
    </section>`;
}

export function rewardShop(state) {
  const rewards = effectiveRewards(state);
  const { available } = wallet(state);
  return `<section class="card rewards-shop" id="rewards-shop"><div class="card-heading"><div><h2 class="caps">Магазин наград</h2>
    <p>Доступно баллов: <strong>${available}</strong></p></div>${button('reward-edit','Своя награда',{symbol:'plus',style:'outline',data:'data-kind="treat"'})}</div>
    <div class="card-heading"><h3 class="caps">Вишлист · вещи за баллы</h3>${button('reward-edit','Вещь',{symbol:'plus',style:'outline',data:'data-kind="item"'})}</div>
    <div class="wishlist">${rewards.map(item => {
      const data = itemData(item.id);
      const left = item.price - item.saved;
      return `<article class="wish-card">
        <div class="wish-image ${!item.image && item.asset ? `gallery-art gallery-${escape(item.asset)}` : ''}">${item.image ? `<img alt="" src="${escape(item.image)}">` : item.asset ? '' : icon(item.kind === 'item' ? 'bag' : 'heart',42)}</div>
        <div class="wish-copy"><div class="card-heading"><h4>${escape(item.title)}</h4>${!item.redeemed ? button('reward-edit','',{symbol:'edit',style:'icon-button small',title:'Редактировать награду',data}) : ''}</div>
        <strong>✦ ${item.price}</strong><p>${item.redeemed ? 'Получено' : `В копилке ${item.saved} из ${item.price}`}</p>
        <progress value="${item.redeemed ? item.price : item.saved}" max="${item.price}" aria-label="Баллы в копилке"></progress>
        ${item.redeemed ? '' : `<div class="wish-actions">
          ${left && available ? button('reward-save','+10',{style:'outline',data:`${data} data-amount="10"`}) + button('reward-save','+ всё',{style:'outline',data:`${data} data-amount="all"`}) : ''}
          ${item.saved ? button('reward-return','Вернуть',{style:'outline',data}) : ''}
          ${left <= available ? button('reward-redeem','Получить',{style:'primary',data}) : `<span>ещё ${left - available}</span>`}
        </div>`}</div></article>`;
    }).join('') || '<p class="empty-inline">Добавь награду или вещь, на которую хочешь накопить.</p>'}</div>
  </section>`;
}

export function wordOfDay(state, day) {
  const words=wordsFor(state,'fr');
  if (!words.length) return '';
  const item=words[(asDate(day).getDate()-1)%words.length];
  return `<section class="card word-of-day"><div class="card-heading"><h2 class="caps">${icon('sparkle',16)} Слово дня</h2><a class="button outline" href="#french">Словарь</a></div>
    <div><strong>${escape(item.word)}</strong>${button('word-speak','',{symbol:'sound',style:'outline icon-button small',data:`${itemData(item.id)} data-lang="fr"`,title:'Произнести слово дня'})}</div>
    <p>${escape(item.meaning)}</p></section>`;
}

export function wordPage(state, lang, view) {
  const words = wordsFor(state,lang);
  const known = words.filter(word => word.known).length;
  const isFrench = lang === 'fr';
  const tabs = isFrench ? [['today','Сегодня'],['words','Слова'],['grammar','Грамматика'],['reading','Чтение и речь'],['progress','Прогресс']]
    : [['words','Слова'],['reading','Библиотека'],['grammar','TOEFL'],['progress','Прогресс']];
  const inner = [['dictionary',isFrench ? 'Словарь' : 'Активный словарь'],['active','В актив и письмо'],['cards','Карточки'],['practice','Тренировка слов'],['games','Игры']];
  const tools = `<div class="lesson-cards">
    <article class="lesson-green"><h3>Слова в актив</h3><p>Вспомни перевод, затем используй слово в своём предложении.</p>
      ${button('word-quiz','Начать',{symbol:'play',style:'outline',data:`data-lang="${lang}" data-mode="practice"`})}</article>
    <article class="lesson-violet"><h3>Мини-текст</h3><p>Напиши 3–5 предложений и используй слова из словаря.</p>
      ${button('word-writing','Написать',{symbol:'edit',style:'outline',data:`data-lang="${lang}"`})}</article></div>`;
  let content = tools;
  if (view.wordTab === 'words') {
    content = `<div class="sub-tabs">${inner.map(([key,title]) => segment('word-inner',title,view.wordInner === key,`data-tab="${key}"`)).join('')}</div>`;
    if (view.wordInner === 'dictionary') content += `<div class="card-heading"><h2 class="caps">Слова и выражения</h2>${button('word-edit','Новое слово',{symbol:'plus',style:'outline',data:`data-lang="${lang}"`})}</div>
      <div class="word-list">${words.map(word => `<div class="word-row"><div><strong>${escape(word.word)}</strong><span>${escape(word.meaning)}</span></div>
        <span>${escape(word.topic)}</span>${button('word-speak','',{symbol:'sound',style:'icon-button small',title:`Произнести ${word.word}`,data:`${itemData(word.id)} data-lang="${lang}"`})}
        ${button('word-edit','',{symbol:'edit',style:'icon-button small',title:`Редактировать ${word.word}`,data:`${itemData(word.id)} data-lang="${lang}"`})}</div>`).join('') || '<p class="empty-inline">Словарь пока пуст.</p>'}</div>`;
    else if (view.wordInner === 'cards' || view.wordInner === 'practice') content += `<div class="lesson-cards"><article class="lesson-green"><h3>${view.wordInner === 'cards' ? 'Карточки' : 'Тренировка слов'}</h3>
      <p>${words.length - known} слов на повторение.</p>${button('word-quiz','Начать',{symbol:'play',style:'outline',data:`data-lang="${lang}" data-mode="${view.wordInner}"`})}</article></div>`;
    else if (view.wordInner === 'games') content += `<div class="lesson-cards"><article class="lesson-green"><h3>Выбери перевод</h3><p>Четыре варианта и три попытки. Попробуй набрать серию верных ответов.</p>
      ${button('word-quiz','Играть',{symbol:'play',style:'outline',data:`data-lang="${lang}" data-mode="game"`})}</article>
      <article class="lesson-blue"><h3>Верно / неверно</h3><p>За минуту оцени несколько пар слов из словаря.</p>
      ${button('word-quiz','Играть',{symbol:'play',style:'outline',data:`data-lang="${lang}" data-mode="truth"`})}</article></div>`;
    else content += tools;
  } else if (view.wordTab === 'grammar' || view.wordTab === 'reading') {
    content = `<div class="card-heading"><h2 class="caps">${tabs.find(([key]) => key === view.wordTab)?.[1]}</h2>${button('word-writing','Новая запись',{symbol:'plus',style:'outline',data:`data-lang="${lang}"`})}</div>
      ${(state.writing ?? []).filter(item => item.lang === lang).map(item => `<button type="button" class="writing-note" data-action="word-writing" data-lang="${lang}" ${itemData(item.id)}><strong>${escape(item.title)}</strong><p>${escape(item.note)}</p></button>`).join('') || '<p class="empty-inline">Здесь будут твои тексты и заметки к занятиям.</p>'}`;
  } else if (view.wordTab === 'progress') {
    content = `<h2 class="caps">Словарный запас</h2><p class="focus-total">${known}/${words.length}</p><progress value="${known}" max="${words.length || 1}" aria-label="Активные слова"></progress>`;
  }
  const hero = isFrench ? `<header class="language-heading"><h1>Французский</h1><span>Слов: ${words.length} · на повторение: ${words.length - known}</span></header>`
    : sectionHero('English · TOEFL','english','Слова в активе, письмо и устная практика.','words',[[words.length,'слов в словаре'],[known,'уже активные'],[(state.writing ?? []).filter(item=>item.lang==='en').length,'записей']]);
  return `${hero}
    ${isFrench ? '' : `<section class="lesson-banner"><div><strong>Занятие на 20 минут</strong><p>Карточки, новые слова и короткий текст</p></div>${button('word-quiz','Начать занятие',{symbol:'play',style:'primary',data:'data-lang="en" data-mode="cards"'})}</section>`}
    <div class="editorial-tabs">${tabs.map(([key,title]) => segment('word-tab',title,view.wordTab===key,`data-tab="${key}"`)).join('')}</div>
    <section class="card language-panel">${content}</section>`;
}

export function projectView(state, page, tab, extra = '') {
  const section = projectSections[page];
  const all = projectsFor(state).filter(item => item.page===page);
  const completed=all.filter(item=>item.done).length;
  return `${sectionHero(section.title,section.script,section.description,section.stamp,[[all.length,'записей'],[completed,page==='care'?'любимых':'завершено']],page === 'knitting' ? 'lemon' : page==='care' ? 'lilac' : 'sage')}
    <div class="editorial-tabs">${section.lists.map(([name,key]) => segment('project-tab',name,tab===key,`data-tab="${key}"`)).join('')}</div>
    ${extra}${tab==='calculator' ? knittingCalculator() : ['math','practice'].includes(tab) ? '' : projectPanel(state,page,tab)}`;
}

function knittingCalculator() {
  return `<section class="card"><h2 class="caps">Плотность вязания</h2><form class="gauge-form" data-gauge-form>
    <label class="field"><span>Петель в образце</span><input name="stitches" type="number" min="1" max="3000" required></label>
    <label class="field"><span>Ширина образца, см</span><input name="sample" type="number" min="0.1" max="1000" step="0.1" required></label>
    <label class="field"><span>Ширина изделия, см</span><input name="target" type="number" min="0.1" max="10000" step="0.1" required></label>
    <button class="button primary" type="submit">Рассчитать</button><output aria-live="polite"></output>
  </form></section>`;
}

export function projectPanel(state, page, tab) {
  const section=projectSections[page];
  const entries = projectsFor(state).filter(item => item.page===page && item.tab===tab);
  return `<section class="card project-panel"><div class="card-heading"><h2 class="caps">${section.lists.find(([,key])=>key===tab)?.[0]}</h2>
      ${button('project-edit','Добавить',{symbol:'plus',style:'outline',data:`data-page="${page}" data-tab="${tab}"`})}</div>
      ${page==='care' ? '<label class="field project-search"><span>Поиск в списке</span><input type="search" data-project-search placeholder="Название или тег"></label>' : ''}
      <div class="project-grid">${entries.map(item => {
        const url = safeLink(item.link);
        const markLabel=page==='care' ? (item.done ? '★ В любимых' : '☆ В любимые') : tab==='shopping' ? (item.done ? 'Куплено ✓' : 'Отметить покупку') : item.done ? 'Готово ✓' : 'Отметить готовым';
        return `<article class="project-entry ${page==='care'&&item.done ? 'favorite-entry' : ''}">
          ${item.image ? `<img class="project-image" src="${escape(item.image)}" alt="">` : item.asset ? `<div class="project-image gallery-art gallery-${escape(item.asset)}" aria-hidden="true"></div>` : ''}
          <div class="card-heading"><h3>${escape(item.title)}</h3>
          ${button('project-edit','',{symbol:'edit',style:'icon-button small',title:'Редактировать запись',data:itemData(item.id)})}</div>
          ${item.tags ? `<p class="project-tags">${item.tags.split(',').map(tag=>`<span class="tag">${escape(tag.trim())}</span>`).join('')}</p>` : ''}
          ${item.note ? `<p class="note-preview">${escape(item.note)}</p>` : ''}${url ? `<a href="${escape(url)}" target="_blank" rel="noopener noreferrer">Открыть ссылку ↗</a>` : ''}
          <div class="plan-tabs">${page==='knitting'&&tab==='plans' ? button('knit-start','Начать проект',{style:'primary',data:itemData(item.id)})
            : button('project-check',markLabel,{style:item.done ? 'primary' : 'outline',data:itemData(item.id)})}
          ${page==='knitting'&&tab==='projects' ? `${button('project-row','−',{style:'outline',title:'Убрать ряд',data:`${itemData(item.id)} data-amount="-1"`})}<span>${item.count} рядов</span>${button('project-row','+',{style:'outline',title:'Добавить ряд',data:`${itemData(item.id)} data-amount="1"`})}` : ''}</div></article>`;
      }).join('') || '<p class="empty-inline">В этом разделе пока нет записей.</p>'}</div>
    </section>`;
}
