import { dateKey, monthKey, shiftDay, weekStart } from './dates.js';

export const wordDecks = {
  fr: [
    ['le soir', 'вечер'], ['le matin', 'утро'], ['le jardin', 'сад'], ['la lumière', 'свет'],
    ['la voix', 'голос'], ['le temps', 'время'], ['apprendre', 'учиться'], ['un voyage', 'путешествие'],
    ['ensemble', 'вместе'], ['doucement', 'мягко'], ['un livre', 'книга'], ['la fenêtre', 'окно']
  ],
  en: [
    ['to notice', 'замечать'], ['a glimpse', 'мимолётный взгляд'], ['on the other hand', 'с другой стороны'],
    ['a draft', 'черновик'], ['a purpose', 'цель'], ['to improve', 'улучшать'], ['curious', 'любопытный'],
    ['a habit', 'привычка'], ['a choice', 'выбор'], ['to revise', 'повторять материал'], ['a reaction', 'реакция'], ['to record', 'записывать']
  ]
};

export function wordsFor(state, lang) {
  return state.words?.[lang] ?? wordDecks[lang].map(([word, meaning], index) => ({
    id: `${lang}-${index}`, word, meaning, topic: 'Основное', known: false
  }));
}

const rewardExamples = [
  ['cup','Керамическая кружка',25], ['sweater','Тёплый свитер',120],
  ['yarn','Пряжа для нового проекта',60], ['camera','Плёночный фотоаппарат',250]
];

export const galleryAssets = ['cup','sweater','yarn','camera'];

export function effectiveRewards(state) {
  if (state.rewards) return state.rewards;
  if (state.reward) return [{ ...state.reward, id: 'legacy', saved: 0, redeemed: false, image: '', kind: 'item' }];
  return rewardExamples.map(([asset,title,price])=>({
    id:`reward-${asset}`,asset,title,price,saved:0,redeemed:false,image:'',kind:'item'
  }));
}

export function projectsFor(state) {
  return state.projectEntries ?? [
    { id:'knitting-sweater',title:'Свитер с круглой горловиной',note:'Пример проекта. Добавь свою схему и заметку о следующем шаге.',asset:'sweater',tab:'plans' },
    { id:'knitting-yarn',title:'Мягкая пряжа',note:'Образцы для будущих проектов.',asset:'yarn',tab:'materials' }
  ].map(item=>({...item,page:'knitting',link:'',image:'',done:false,count:0}));
}

export function booksFor(state) {
  return state.books ?? [
    ['Чайка по имени Джонатан Ливингстон','Ричард Бах'],
    ['Шинель','Николай Гоголь'],
    ['Цветы для Элджернона','Дэниел Киз'],
    ['Граф Монте-Кристо','Александр Дюма']
  ].map(([title,author],index)=>({id:`book-${index}`,title,author,status:'want',image:'',pages:0,note:'',finished:''}));
}

export function wallet(state) {
  const earned = state.tasks.filter(task => task.done).length;
  const rewards = effectiveRewards(state);
  const reserved = rewards.reduce((sum, item) => sum + (item.redeemed ? item.price : item.saved), 0);
  return { earned, available: Math.max(0, earned - reserved) };
}

export function habitStreak(habit, day) {
  let total = 0;
  let key = habit.marks[day] ? day : shiftDay(day, -1);
  while (habit.marks[key] === 'done' || habit.marks[key] === 'rest') {
    if (habit.marks[key] === 'done') total++;
    key = shiftDay(key, -1);
  }
  return total;
}

export function habitStats(habits, day) {
  const month = monthKey(day);
  const marks = habits.flatMap(habit =>
    Object.entries(habit.marks).filter(([date, mark]) => monthKey(date) === month && date <= day && mark !== 'rest').map(([, mark]) => mark)
  );
  const done = habits.filter(habit => habit.marks[day] === 'done').length;
  const best = Math.max(0, ...habits.map(habit => habitStreak(habit, day)));
  return { done, rate: marks.length ? Math.round(marks.filter(mark => mark === 'done').length / marks.length * 100) : 0, best };
}

export function focusTotals(state, day) {
  const week = weekStart(day);
  const last = shiftDay(week, 6);
  const sessions = (state.focusSessions ?? []).filter(item => item.day >= week && item.day <= last);
  const today = sessions.filter(item => item.day === day);
  const sum = entries => entries.reduce((total, item) => total + item.seconds, 0);
  return { today, sessions, todaySeconds: sum(today), weekSeconds: sum(sessions) };
}

export function clockText(seconds) {
  const pad = number => String(number).padStart(2, '0');
  return `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`;
}

export function durationText(seconds) {
  const mins = Math.floor(seconds / 60);
  if (!mins && seconds) return `${seconds} с`;
  return mins < 60 ? `${mins} мин` : `${Math.floor(mins / 60)} ч ${String(mins % 60).padStart(2,'0')} мин`;
}

export function stopwatchSeconds(clock, now = Date.now()) {
  return clock ? clock.seconds + (clock.started ? Math.max(0, Math.floor((now - clock.started) / 1000)) : 0) : 0;
}

export function practiceStreak(runs, today = dateKey()) {
  const days = new Set(runs.map(run => run.day));
  let day = days.has(today) ? today : shiftDay(today,-1);
  let length = 0;
  while (days.has(day)) {
    length++;
    day = shiftDay(day,-1);
  }
  return length;
}

export const projectSections = {
  health: { title: 'Тренировки', script: 'mon corps', description: 'План тренировок, прогулок и отдыха.', stamp: 'heart',
    lists: [['План недели','training'], ['Журнал','notes'], ['Мои тренировки','templates'],
      ['Список покупок','shopping'], ['Рецепты','recipes']] },
  knitting: { title: 'Вязание', script: 'mon tricot', description: 'Проекты, схемы и место, на котором ты остановилась.', stamp: 'yarn',
    lists: [['Проекты', 'projects'], ['Планы','plans'], ['Пряжа','materials'], ['Калькулятор','calculator']] },
  care: { title: 'Бренды и уход', script: 'mes favoris', description: 'Закладки на любимые бренды и вещи, к которым хочется вернуться.', stamp: 'bag',
    lists: [['Одежда','favorites'], ['Косметика','notes']] },
  grow: { title: 'Саморазвитие', script: 'mon esprit', description: 'Речь, история, чтение и упражнения на мышление.', stamp: 'idea',
    lists: [['Речь', 'speech'], ['История', 'history'], ['Литература', 'books'], ['Мышление и креативность', 'creative'], ['Тренажёры мозга', 'practice'], ['Счёт в уме','math']] }
};

export function safeLink(value) {
  try {
    const url = new URL(value);
    return ['https:','http:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}
