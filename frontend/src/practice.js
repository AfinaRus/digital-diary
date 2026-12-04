import { dateKey, displayDate } from './dates.js';
import { practiceStreak, wordsFor } from './journal-data.js';
import { button, escape } from './ui.js';
import { dogPhoto } from './visuals.js';

const decimal = value => new Intl.NumberFormat('ru-RU', {minimumFractionDigits:1,maximumFractionDigits:1}).format(value / 10);
const random = max => Math.floor(Math.random() * max);

function shuffle(items) {
  const values = [...items];
  for (let i = values.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

function translations(deck, size, mode) {
  return shuffle(deck).slice(0,size).map(item => {
    const wrong = shuffle(deck.filter(word => word.meaning.trim() !== item.meaning.trim()));
    if (mode === 'truth') {
      const proposed = wrong.length && random(2) ? wrong[0].meaning : item.meaning;
      return { title:item.word, hint:proposed, answer:proposed===item.meaning ? 'Верно' : 'Неверно', options:['Верно','Неверно'], item };
    }
    const distractors = [...new Set(wrong.map(word=>word.meaning))].slice(0,3);
    return { title:item.word, answer:item.meaning, options:shuffle([item.meaning,...distractors]), item };
  });
}

export function warmupQuestions(state) {
  const math = Array.from({length:3}, () => {
    const a = random(9)+2;
    const b = random(8)+2;
    const multiply = random(2);
    const value = multiply ? a*b : a+b;
    return { title:`${a} ${multiply ? '×' : '+'} ${b}`, answer:String(value), options:shuffle([value,value+1,value-2,value+4].map(String)) };
  });
  return [...math,...translations(wordsFor(state,'fr'),2).map(item=>({...item,lang:'fr'})),...translations(wordsFor(state,'en'),2).map(item=>({...item,lang:'en'}))];
}

export function wordQuestions(state, lang, mode) {
  const words = wordsFor(state,lang);
  const review = mode === 'cards' ? words.filter(word=>!word.known) : words;
  return translations(review,mode === 'truth' ? 24 : mode === 'game' ? 14 : 8,mode);
}

export function practiceShell(state, practice) {
  if (!practice || practice.stage === 'intro') {
    const runs = state.warmups ?? [];
    const best = runs.length ? decimal(Math.min(...runs.map(run=>run.tenths))) : '—';
    const hour = new Date().getHours();
    const evening = hour >= 17 || hour < 5;
    return `<main class="warmup-screen warmup-intro"><div class="warmup-content">
      <div class="warmup-date"><span>${evening ? 'Вечер' : 'Начало дня'}</span><span>${displayDate(dateKey())}</span></div>
      <p class="script-greeting" lang="fr">${evening ? 'bonsoir' : 'bonjour'}</p><h1>Перезагрузи<br>голову</h1>
      <p class="warmup-description">Примеры, французские и английские слова на скорость</p>
      <div class="warmup-tags"><span>🔢 примеры</span><span>🇫🇷 слова</span><span>🇬🇧 words</span></div>
      <div class="warmup-stats"><div><strong>${practiceStreak(runs)}</strong><small>дней подряд</small></div><div><strong>${best}</strong><small>рекорд, сек</small></div></div>
      <div class="warmup-actions">${button('warmup-start','Начать',{style:'primary'})}${button('warmup-skip','Открыть дневник',{style:'quiet-button'})}</div>
    </div><img class="warmup-dog" src="${dogPhoto}" width="152" height="85" alt=""></main>`;
  }
  const inWarmup = practice.kind === 'warmup';
  if (practice.stage === 'done') {
    const runs = state.warmups ?? [];
    const best = runs.length ? Math.min(...runs.map(item=>item.tenths)) : practice.tenths;
    const chart = runs.slice(-14);
    return `<main class="warmup-screen"><div class="warmup-content">
      <div class="warmup-date"><span>Готово</span><span>${displayDate(dateKey())}</span></div>
      <p class="script-greeting" lang="fr">très bien</p><h1>${inWarmup ? 'Голова<br>в тонусе' : 'Раунд<br>завершён'}</h1>
      <div class="warmup-stats"><div><strong>${decimal(practice.tenths)}</strong><small>секунд</small></div><div><strong>${practice.errors}</strong><small>ошибок</small></div>
      <div><strong>${inWarmup ? practiceStreak(runs) : practice.correct}</strong><small>${inWarmup ? 'дней подряд' : 'верных ответов'}</small></div></div>
      ${inWarmup ? `<div class="warmup-chart" aria-label="Последние результаты">${chart.map(run => `<i style="height:${Math.max(14,100*best/run.tenths)}%" title="${decimal(run.tenths)} с"></i>`).join('')}</div>
      <p class="warmup-description">Рекорд — ${decimal(best)} с</p>` : ''}
      ${button('practice-close',inWarmup ? 'Открыть кабинет' : 'К словарю',{style:'primary'})}
    </div></main>`;
  }
  const question = practice.questions[practice.index];
  const cards = practice.mode === 'cards';
  const hints = cards && practice.revealed ? question.answer : question.hint;
  const game = practice.mode === 'game' || practice.mode === 'truth';
  return `<main class="warmup-screen practice-screen ${game ? 'practice-game' : ''}">
    <div class="practice-top"><span>${practice.mode === 'game' ? '♥'.repeat(Math.max(0,3-practice.errors)) : `${practice.index+1} / ${practice.questions.length}`}</span>
      <span data-practice-time>${practice.mode==='truth' ? '60 с' : ''}</span>${button('practice-close','',{symbol:'close',style:'outline icon-button',title:'Закрыть упражнение'})}</div>
    <div class="practice-body"><h1>${escape(question.title)}${!question.item ? ' = ?' : ''}</h1>
      ${hints ? `<p>${escape(hints)}</p>` : ''}
      ${question.item ? button('practice-speak','',{symbol:'sound',style:'outline icon-button',title:'Произнести слово'}) : ''}
      ${practice.feedback ? `<p class="practice-feedback" role="status">${escape(practice.feedback)}</p>` : ''}
    </div>
    <div class="practice-options">
      ${cards ? practice.revealed ? button('practice-card','Повторить',{style:'outline',data:'data-known="false"'}) +
        button('practice-card','Знаю',{style:'primary',data:'data-known="true"'}) : button('practice-reveal','Показать перевод',{style:'primary'})
      : question.options.map((option,index) => `<button type="button" class="button outline practice-option" data-action="practice-answer" data-index="${index}"><span>${index+1}</span> ${escape(option)}</button>`).join('')}
    </div>
  </main>`;
}
