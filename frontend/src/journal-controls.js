import { dateKey, shiftDay } from './dates.js';
import { booksFor, effectiveRewards, projectSections, projectsFor, safeLink, stopwatchSeconds, wallet, wordsFor } from './journal-data.js';
import { button, escape, itemData, labels } from './ui.js';

export function journalControls(app) {
  const { get, change, apply, editor, formField, textArea, optionsField, formText, requiredText, removeConfirm, say, dialog, newId } = app;
  const replace = (list, edited) => list.some(item=>item.id===edited.id) ? list.map(item=>item.id===edited.id ? edited : item) : [...list,edited];

  function habitEditor(target) {
    const existing = (get().habits ?? []).find(item=>item.id===target.dataset.id);
    editor(existing ? 'Редактировать привычку' : 'Новая привычка',
      formField('Название','title',existing?.title,{required:true,max:100}), values => {
      const title = requiredText(values,'title','Введи название привычки.');
      return change(next=>{ next.habits = replace(next.habits ?? [],{id:existing?.id ?? newId(),title,marks:existing?.marks ?? {}}); });
    }, {extra:existing ? button('habit-delete','Удалить',{style:'danger',data:itemData(existing.id)}) : ''});
  }

  function markHabit(target, cycle) {
    const {id,day,mark} = target.dataset;
    const order = [undefined,'done','missed','rest'];
    return apply(next=>{
      const habit = next.habits?.find(item=>item.id===id);
      if (!habit) return;
      const previous = habit.marks[day];
      const value = cycle ? order[(order.indexOf(previous)+1)%order.length] : previous===mark ? undefined : mark;
      if (value) habit.marks[day]=value;
      else delete habit.marks[day];
    });
  }

  function imageUpload(file) {
    if (!file?.size) return Promise.resolve('');
    if (!['image/jpeg','image/png','image/webp','image/avif'].includes(file.type) || file.size > 400000) {
      return Promise.reject(new Error('Выбери JPG, PNG, WebP или AVIF размером до 400 КБ.'));
    }
    return new Promise((resolve,reject)=>{
      const reader = new FileReader();
      reader.onload=()=>resolve(reader.result);
      reader.onerror=()=>reject(new Error('Не удалось прочитать изображение.'));
      reader.readAsDataURL(file);
    });
  }

  function rewardEditor(target) {
    const existing = effectiveRewards(get()).find(item=>item.id===target.dataset.id);
    if (existing?.redeemed) return;
    const kind = existing?.kind ?? target.dataset.kind ?? 'item';
    editor(existing ? 'Редактировать награду' : kind==='item' ? 'Вещь в вишлист' : 'Своя награда',
      formField('Награда','title',existing?.title,{required:true,max:100})+
      formField('Стоимость в баллах','price',existing?.price ?? 10,{type:'number',required:true}) +
      '<label class="field"><span>Фото до 400 КБ</span><input type="file" name="image" accept="image/jpeg,image/png,image/webp,image/avif"></label>',
      async values=>{
        const title=requiredText(values,'title','Введи название награды.');
        const price=Number(values.get('price'));
        if (!Number.isSafeInteger(price) || price < Math.max(1,existing?.saved ?? 0)) throw new Error('Введи целую цену, не меньше суммы в копилке.');
        const image=await imageUpload(values.get('image')) || existing?.image || '';
        await change(next=>{next.rewards=replace(effectiveRewards(next),{id:existing?.id ?? newId(),title,price,image,kind,asset:existing?.asset,saved:existing?.saved ?? 0,redeemed:false}); delete next.reward;});
      }, {extra:existing ? button('reward-delete','Удалить',{style:'danger',data:itemData(existing.id)}) : ''});
  }

  function rewardAction(target, action) {
    const {id,amount} = target.dataset;
    return apply(next=>{
      const rewards=effectiveRewards(next);
      const item=rewards.find(entry=>entry.id===id);
      if (!item || item.redeemed) return;
      const available=wallet(next).available;
      if (action==='save') item.saved+=Math.min(item.price-item.saved, available, amount==='all' ? available : Number(amount));
      else if (action==='return') item.saved=0;
      else if (item.price-item.saved <= available) {
        item.redeemed=true;
        item.saved=item.price;
      }
      next.rewards=rewards;
      delete next.reward;
    });
  }

  function focusLog(target) {
    const item=(get().focusSessions ?? []).find(entry=>entry.id===target.dataset.id);
    editor(item ? 'Изменить время фокуса' : 'Добавить время в фокусе',
      optionsField('Раздел','category',Object.entries(labels),item?.category ?? get().focusCategory ?? 'study')+
      formField('Дата','day',item?.day ?? app.day(),{type:'date',required:true})+
      formField('Минут','minutes',item ? Math.ceil(item.seconds/60) : 25,{type:'number',required:true})+
      formField('Что делала','title',item?.title,{max:120}), values=>{
      const minutes=Number(values.get('minutes'));
      if (!Number.isSafeInteger(minutes) || minutes < 1 || minutes > 1440) throw new Error('Введи от 1 до 1440 минут.');
      const saved={id:item?.id ?? newId(),day:formText(values,'day'),category:formText(values,'category'),seconds:minutes*60,title:formText(values,'title')};
      return change(next=>{next.focusSessions=replace(next.focusSessions ?? [],saved);});
    },{extra:item ? button('focus-delete','Удалить',{style:'danger',data:itemData(item.id)}) : ''});
  }

  function clockToggle() {
    return apply(next=>{
      const clock=next.focusClock;
      if (!clock) next.focusClock={day:dateKey(),category:next.focusCategory ?? 'study',seconds:0,started:Date.now()};
      else if (clock.started) {
        clock.seconds=stopwatchSeconds(clock);
        clock.started=0;
      } else clock.started=Date.now();
    });
  }

  function clockStop() {
    if (!get().focusClock) return;
    return apply(next=>{
      const clock=next.focusClock;
      if (!clock) return;
      const seconds=stopwatchSeconds(clock);
      if (seconds) next.focusSessions=[...(next.focusSessions ?? []),{id:newId(),day:clock.day,category:clock.category,seconds,title:''}];
      delete next.focusClock;
    },'Сеанс фокуса завершён');
  }

  function wordEditor(target) {
    const {lang,id}=target.dataset;
    if (!['fr','en'].includes(lang)) return;
    const existing=wordsFor(get(),lang).find(item=>item.id===id);
    editor(existing ? 'Редактировать слово' : 'Новое слово',
      formField('Слово','word',existing?.word,{required:true,max:150})+
      formField('Перевод','meaning',existing?.meaning,{required:true,max:150})+
      formField('Тема','topic',existing?.topic ?? 'Основное',{max:100}), values=>{
        const word=requiredText(values,'word','Введи слово.');
        const meaning=requiredText(values,'meaning','Введи перевод.');
        const topic=formText(values,'topic') || 'Основное';
        return change(next=>{
          next.words={...next.words,[lang]:replace(wordsFor(next,lang),{id:existing?.id ?? newId(),word,meaning,topic,known:existing?.known ?? false})};
        });
    },{extra:existing ? button('word-delete','Удалить',{style:'danger',data:`${itemData(id)} data-lang="${lang}"`}) : ''});
  }

  function wordWriting(target) {
    const {lang,id}=target.dataset;
    if (!['fr','en'].includes(lang)) return;
    const existing=(get().writing ?? []).find(item=>item.id===id);
    const choices=wordsFor(get(),lang).filter(item=>!item.known).slice(0,4).map(item=>item.word);
    editor(existing ? 'Редактировать текст' : 'Мини-текст',
      (choices.length ? `<p class="dialog-description">Слова для практики: ${escape(choices.join(', '))}</p>` : '')+
      formField('Заголовок','title',existing?.title,{required:true,max:150})+
      textArea('Текст','note',existing?.note,6000), values=>{
        const title=requiredText(values,'title','Введи заголовок.');
        const note=requiredText(values,'note','Добавь текст.');
        return change(next=>{next.writing=replace(next.writing ?? [],{id:existing?.id ?? newId(),lang,title,note});});
    },{extra:existing ? button('writing-delete','Удалить',{style:'danger',data:itemData(id)}) : ''});
  }

  function bookEditor(target) {
    const existing=booksFor(get()).find(item=>item.id===target.dataset.id);
    editor(existing ? 'Редактировать книгу' : 'Добавить книгу',
      formField('Название','title',existing?.title,{required:true,max:150})+
      formField('Автор','author',existing?.author,{max:120})+
      optionsField('Статус','status',[['reading','Читаю сейчас'],['want','Хочу прочитать'],['done','Прочитано'],['abandoned','Бросила'],['recommend','Рекомендации']],existing?.status ?? 'want')+
      formField('Страниц','pages',existing?.pages || '',{type:'number'})+
      '<label class="field"><span>Обложка до 400 КБ</span><input type="file" name="image" accept="image/jpeg,image/png,image/webp,image/avif"></label>'+
      textArea('Цитата и заметка','note',existing?.note,5000), async values=>{
        const title=requiredText(values,'title','Введи название книги.');
        const pages=Number(values.get('pages') || 0);
        if (!Number.isSafeInteger(pages)||pages<0||pages>100000) throw new Error('Введи целое число страниц.');
        const status=formText(values,'status');
        const image=await imageUpload(values.get('image')) || existing?.image || '';
        await change(next=>{next.books=replace(booksFor(next),{
          id:existing?.id ?? newId(),title,status,pages,image,author:formText(values,'author'),note:formText(values,'note'),
          finished:status==='done' ? existing?.finished || dateKey() : ''
        });});
        app.bookTab(status);
      },{extra:existing ? button('book-delete','Удалить',{style:'danger',data:itemData(existing.id)}) : ''});
  }

  function projectEditor(target) {
    const existing=projectsFor(get()).find(item=>item.id===target.dataset.id);
    const page=existing?.page ?? target.dataset.page;
    const tab=existing?.tab ?? target.dataset.tab;
    if (!projectSections[page]?.lists.some(([,key])=>key===tab)) return;
    editor(existing ? 'Редактировать запись' : 'Новая запись',
      formField('Название','title',existing?.title,{required:true,max:150})+
      formField('Ссылка','link',existing?.link,{type:'url'})+
      (page==='care' ? formField('Теги через запятую','tags',existing?.tags,{max:150}) : '')+
      (page==='knitting' ? '<label class="field"><span>Фото до 400 КБ</span><input type="file" name="image" accept="image/jpeg,image/png,image/webp,image/avif"></label>' : '')+
      textArea('Заметка','note',existing?.note,3500), async values=>{
        const title=requiredText(values,'title','Введи название.');
        const link=formText(values,'link');
        if (link && !safeLink(link)) throw new Error('Введи ссылку, начинающуюся с https:// или http://.');
        const image=await imageUpload(values.get('image')) || existing?.image || '';
        return change(next=>{next.projectEntries=replace(projectsFor(next),{
          id:existing?.id ?? newId(), title,link,image,asset:existing?.asset,tags:formText(values,'tags'),note:formText(values,'note'),page,tab,done:existing?.done ?? false,count:existing?.count ?? 0
        });});
    },{extra:existing ? button('project-delete','Удалить',{style:'danger',data:itemData(existing.id)}) : ''});
  }

  function deleteFrom(target,key,title) {
    return removeConfirm(title,'Запись будет удалена из дневника.',()=>change(next=>{
      const list=key==='books' ? booksFor(next) : key==='projectEntries' ? projectsFor(next) : (next[key] ?? []);
      next[key]=list.filter(item=>item.id!==target.dataset.id);
    }));
  }

  return {
    'habit-edit':habitEditor,
    'habit-mark':target=>markHabit(target,false),
    'habit-cycle':target=>markHabit(target,true),
    'habit-delete':target=>deleteFrom(target,'habits','Удалить привычку и её отметки?'),
    'reward-edit':rewardEditor,
    'reward-save':target=>rewardAction(target,'save'),
    'reward-return':target=>rewardAction(target,'return'),
    'reward-redeem':target=>rewardAction(target,'redeem'),
    'reward-delete':target=>removeConfirm('Удалить награду?','Баллы из её копилки вернутся на баланс.',()=>change(next=>{
      next.rewards=effectiveRewards(next).filter(item=>item.id!==target.dataset.id);
      delete next.reward;
    })),
    'focus-toggle':clockToggle,
    'focus-stop':clockStop,
    'focus-log':focusLog,
    'focus-delete':target=>deleteFrom(target,'focusSessions','Удалить сеанс фокуса?'),
    'word-edit':wordEditor,
    'word-writing':wordWriting,
    'writing-delete':target=>deleteFrom(target,'writing','Удалить текст?'),
    'word-delete':target=>removeConfirm('Удалить слово?','Слово исчезнет из словаря и карточек.',()=>change(next=>{
      const {lang,id}=target.dataset;
      next.words={...next.words,[lang]:wordsFor(next,lang).filter(item=>item.id!==id)};
    })),
    'book-edit':bookEditor,
    'book-delete':target=>deleteFrom(target,'books','Удалить книгу?'),
    'project-edit':projectEditor,
    'knit-start':target=>apply(next=>{
      next.projectEntries=projectsFor(next);
      const item=next.projectEntries.find(entry=>entry.id===target.dataset.id);
      if (item) {item.tab='projects';item.done=false;}
    },'Проект перенесён в работу'),
    'project-delete':target=>deleteFrom(target,'projectEntries','Удалить запись?'),
    'project-check':target=>apply(next=>{
      next.projectEntries=projectsFor(next);
      const item=next.projectEntries.find(entry=>entry.id===target.dataset.id);
      if (item) item.done=!item.done;
    }),
    'project-row':target=>apply(next=>{
      next.projectEntries=projectsFor(next);
      const item=next.projectEntries.find(entry=>entry.id===target.dataset.id);
      if (item) item.count=Math.max(0,item.count+Number(target.dataset.amount));
    })
  };
}
