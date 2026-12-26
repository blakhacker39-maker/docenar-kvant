/* Планы занятий и обезличенная сводка текущего браузера. */
(function(){
  'use strict';
  const Q=window.QB,{h,icon,link,button}=Q;
  const {text,rich,title,pane,list,detail,paragraph:p,print,handbook}=Q.handbook;
  const modules=Q.TOC.list;
  const plans=Object.fromEntries(Q.TEACHING.map(a=>[a.id,a]));
  const items=[
    ['lesson','План занятия','time'],['plans','Все занятия','list'],['map','Программа','book'],
    ['assessment','Оценивание','check'],['session','На устройстве','pie'],['support','Как проводить','help'],
    ['pilot','Апробация','note','pilot.html']
  ];
  const short=q=>/^demo(?:-|$)/.test(q);
  const readId=q=>q.match(/^(?:(?:plan|demo)-)?(m\d\d)$/)?.[1];
  const resolve=q=>readId(q)||short(q)||q==='start'?'lesson':items.slice(0,-1).some(([k])=>q===k)?q:'lesson';
  const box=(...nodes)=>h('div',{class:'guide-stack'},nodes);
  const row=(...nodes)=>h('div',{class:'guide-actions noprint'},nodes);
  function plan(m,quick){
    const board=(id,key='hook')=>'modules/'+id+'.html?board=1'+(quick?'&show=10':'')+'#'+key;
    const a=plans[m.id],n=m.id.slice(1),intro=Q.demos[m.n-1];
    const tabs=h('nav',{class:'plan-duration noprint','aria-label':'Продолжительность'},[
      ['#'+m.id,'Урок · 45 мин'],['#demo-'+m.id,'Показ · 10 мин']
    ].map(([url,t],i)=>h('a',{href:url,'aria-current':i===Number(quick)?'page':null,text:t})));
    const cover=h('header',{class:'guide-hero'},[
      h('img',{class:'plan-cover',src:'assets/atlas/'+m.id+'.webp',alt:'',width:1000,height:640}),
      h('div',{class:'hero-title'},[
        text('span',(quick?'Показ · 10 мин':'Урок · 45 мин')+' · Занятие '+n,'guide-kicker'),
        text('h2',m.subject),
        p(quick?m.question:a.goal),
        row(link(board(m.id,quick?'lab':'hook'),'Показать классу','view','btn show-class'),
          link('modules/'+m.id+'.html#hook','Открыть занятие','open','link-btn'))
      ])
    ]);
    const actions=quick?[
      ['hook','Вопрос группе',intro[0]],['lab','Демонстрация',intro[1]],['sum','Обсуждение',intro[2]]
    ]:Q.STEPS.map(([key,label],i)=>[key,label,[
      a.forecast,a.reading.join(' → ')+'.',a.worked,a.observation,
      'Предложите решить семь заданий. Сначала соберите ответы, затем обсудите один неверный вариант и попросите объяснить исправление.',
      a.writing,'Задайте вопрос ещё раз. «'+m.question+'» Попросите обосновать ответ наблюдением и назвать границу применимости модели.'
    ][i]]);
    const minutes=quick?[2,5,3]:a.minutes;
    const line=h('ol',{class:'plan-steps'});
    let elapsed=0;
    actions.forEach(([key,label,task],i)=>{
      const at=elapsed;
      elapsed+=minutes[i];
      const action=link(board(m.id,key),'К шагу','arrow','link-btn noprint');
      action.setAttribute('aria-label','К шагу «'+label+'» на экране класса');
      line.append(h('li',{'data-step':key},[
        text('span',at+'–'+elapsed+' мин','plan-at'),
        h('div',{},[text('h4',label),p(task)]),action
      ]));
    });
    const method=quick?detail('Что понадобится',
      p('Откройте модель на общем экране и приготовьте лист для прогноза. Каждый записывает свой ответ до показа. Обсудите по одному аргументу за каждую версию.'),
      list(a.prior)):detail('Цель и задачи',text('h4','Задачи занятия'),list(a.tasks),text('h4','Что вспомнить до начала'),list(a.prior));
    const nav=h('div',{class:'plan-bar'},[
      tabs,link(quick?'#demos':'#plans','Выбрать занятие','list','link-btn noprint'),print()
    ]);
    const under=h('div',{class:'plan-note noprint'},[icon('view'),
      p('Показ начинается с чистой страницы. Записи и ключи скрыты. Чтобы вернуться сюда, нажмите «Завершить показ».')]);
    return box(nav,cover,under,method,pane(quick?'Ход показа':'Ход занятия',line),
      !quick&&detail('Критерии и ожидаемые результаты',text('h4','В объяснении важно увидеть'),p(a.criteria),text('h4','Самопроверка учащегося'),list(a.results)),
      detail('Подсказки преподавателю',list(a.notes),text('h4','Без экрана'),p(a.offscreen)),
      row(m.n>1&&link('#'+(quick?'demo-':'')+modules[m.n-2].id,'Предыдущее','left','btn'),
        m.n<modules.length&&link('#'+(quick?'demo-':'')+modules[m.n].id,'Следующее занятие','arrow','btn'),
        link('#map','Место в программе','book','link-btn')));
  }
  function catalogue(quick){
    const filter=h('input',{type:'search',class:'guide-search',id:'topic-query',placeholder:'Например, 06 или атом',autocomplete:'off'});
    const status=h('div',{role:'status',class:'guide-count'});
    const parts=Q.TOC.parts.map(part=>h('section',{class:'part-plans'},[
      text('h3',part.n+' · '+part.title),h('div',{class:'class-grid'})
    ]));
    const normalized=s=>String(s).toLowerCase().replace(/ё/g,'е').trim();
    const records=modules.map(m=>{
      const card=h('a',{class:'class-card',href:'#'+(quick?'demo-':'')+m.id},[
        h('img',{alt:'',src:'assets/atlas/'+m.id+'.webp',loading:'lazy',width:1000,height:640}),
        h('div',{},[text('span','Занятие '+m.id.slice(1)),text('b',m.subject)]),icon('caret')
      ]);
      parts[m.part-1].lastChild.append(card);
      return {card,number:m.n,terms:normalized([m.subject,m.title,m.program,m.question].join(' '))};
    });
    const update=()=>{
      const q=normalized(filter.value);
      let count=0;
      for(const {card,number,terms} of records){
        const match=/^\d+$/.test(q)?number===Number(q):q.split(/\s+/).every(w=>terms.includes(w));
        card.hidden=!match;if(match)count++;
      }
      for(const el of parts)el.hidden=!el.querySelector('.class-card:not([hidden])');
      status.textContent=count?'Найдено '+count+' из '+modules.length:'По этой фразе занятий нет. Введите номер или одно слово из темы.';
    };
    filter.oninput=update;
    filter.onkeydown=e=>{if(e.key==='Enter')records.find(a=>!a.card.hidden)?.card.click();};
    update();
    return box(title(quick?'Показы на 10 минут':'Занятия на 45 минут',link(quick?'#plans':'#demos',quick?'Уроки на 45 минут':'Показы на 10 минут','time','link-btn noprint')),
      h('div',{class:'guide-filter noprint'},[h('label',{for:'topic-query',text:'Номер занятия или тема'}),filter,status]),...parts);
  }
  function program(){
    return box(title('Карта программы',print()),
      p('Планы рассчитаны на 22 академических часа. Четыре модуля соответствуют темам 5–8 программы по физике для XI класса. Для колледжа темы и время можно соотнести со своим календарным планом.'),
      ...Q.TOC.parts.map((a,i)=>{
        const group=pane(a.n+' · '+a.title,p(a.topic+' · '+a.hours+' '+(a.hours===2?'часа':'часов'),'guide-count'));
        for(const m of modules.filter(m=>m.part===i+1)){
          const topic=m.program.split(' · ').at(-1);
          group.append(h('section',{class:'program-topic'},[
            link('#'+m.id,m.id.slice(1)+' · '+m.subject,'arrow','link-btn'),
            p(topic),detail('Результаты занятия',list(m.results))
          ]));
        }
        return group;
      }),pane('Основание',
        p('Учебная программа по учебному предмету «Физика» для X–XI классов учреждений общего среднего образования (базовый уровень). Утверждена постановлением Министерства образования Республики Беларусь от 29 июля 2025 г. № 132.'),
        link('about.html#sources','Литература и материалы','book','link-btn noprint')));
  }
  function assessment(){
    return box(title('Как оценивать работу',print()),
      p('Начните с двух вопросов. Чем учащийся объясняет результат и какое наблюдение подтверждает его слова? Верный ответ сам по себе этого ещё не показывает.'),
      pane('Прогноз и проверка',
        p('Дайте время на самостоятельный прогноз. После опыта попросите назвать, что изменилось, что осталось постоянным и почему пришлось пересмотреть или подтвердить прогноз.'),
        p('Ошибочный прогноз полезен для обсуждения. Его не следует включать в отметку.')),
      pane('Практика',p('Учитывайте отдельно верные ответы с первой попытки, исправленные решения и задания без верного ответа. Первую попытку программа запоминает, даже если учащийся позже исправил ошибку.'),
        p('Новые задания для повторения учитываются отдельно. Верное решение после подсказки стоит проверить на другой ситуации.')),
      pane('Письменное объяснение',
        p('В каждом плане есть критерии именно для этой задачи. После самостоятельной записи учащийся сверяет ход рассуждения с разбором и выбирает уровень.'),
        h('dl',{class:'assessment-levels'},[
          text('dt','2'),text('dd','Есть обоснованный ответ, показана связь с законом или наблюдением, учтены условия задачи.'),
          text('dt','1'),text('dd','Выбрана подходящая идея, но пропущен важный шаг или не хватает объяснения.'),
          text('dt','0'),text('dd','Объяснение пока не опирается на подходящую модель или противоречит результату опыта.')
        ]),
        p('Кнопка «Проверить ход мысли» сравнивает текст с примерами рассуждений и задаёт уточняющий вопрос. Она может ошибиться. Итоговую самооценку выбирает учащийся.')),
      row(link('#session','Посмотреть сводку','pie','btn'),link('pilot.html','Входная и выходная диагностика','note','link-btn')));
  }
  function session(){
    const header=title('Работа на этом устройстве',print());
    const notice=p('Здесь видна только работа в этом браузере. Если устройством пользуется несколько человек, их записи могут быть смешаны.','guide-deck');
    const actions=row(button('Мой прогресс',Q.openData,'pie'),button('Обновить',()=>location.reload(),'repeat','link-btn'));
    if(Q.board)return box(header,p('Завершите показ, чтобы вернуться к своим записям.'));
    const data=Q.store.all();
    const rows=[];
    const rendered=[];
    const attempts=(v,correct)=>typeof v!=='number'?'—':v===correct?'верно':'ошибка';
    for(const m of modules){
      const st=data.mods[m.id];
      if(!st)continue;
      const scores=m.qids.map(k=>st.quiz[k]).filter(r=>r?.first!=null);
      const completed=Q.STEPS.filter(([key])=>st.steps[key]).length;
      const first=scores.filter(q=>q.first).length;
      const fixed=scores.filter(q=>!q.first&&q.ok).length;
      const marked=m.results.filter((_,i)=>st.self[i]===0).length;
      const self=st.transfer?.self,level=[0,1,2].includes(self)?self:'—';
      const before=attempts(st.predict?.first,m.predict);
      const after=attempts(st.lab.answer??st.predict?.final,m.predict);
      if(!scores.length&&!completed&&level==='—'&&!marked&&before==='—'&&after==='—')continue;
      rows.push([m.n,m.subject,completed,before,after,scores.length,first,fixed,scores.length-first-fixed,m.q-scores.length,level,marked]);
      const item=h('section',{class:'guide-panel session-topic'},[
        link('modules/'+m.id+'.html#sum',m.id.slice(1)+' · '+m.subject,'open','link-btn'),
        h('dl',{class:'result-grid'},[
          ['Шаги',completed+' из 7'],['Прогноз',before],['После опыта',after],['Самооценка',level==='—'?level:level+' из 2'],
          ['Сразу верно',first],['Исправлено',fixed],['Есть ошибка',scores.length-first-fixed],['Без ответа',m.q-scores.length]
        ].map(([label,value])=>h('div',{},[text('dt',label),text('dd',String(value))]))),
        marked>0&&p('Отмечено «Пока нет» в самопроверке — '+marked+'.')
      ]);
      rendered.push(item);
    }
    if(!rows.length)return box(header,notice,pane('Нет заполненных занятий',
      p('Здесь появится сводка после работы в обычном режиме. Показы для класса не оставляют записей.'),
      row(link('index.html#map','Выбрать занятие','book','btn pri'))),actions);
    const download=button('Скачать CSV',()=>{
      const captions=['№','Занятие','Шаги из 7','Прогноз','После опыта','Попытка в заданиях из 7','Верно сразу','Исправлено','Есть ошибка','Не отвечено','Самооценка из 2','Отметки «Пока нет»'];
      const csv=[captions,...rows].map(cols=>cols.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(';')).join('\r\n');
      const url=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));
      const a=h('a',{download:'kvant-summary.csv',href:url});
      document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
    },'save','btn pri');
    actions.prepend(download);
    return box(header,notice,actions,p('Выгружаются только названия занятий и показатели. Тексты ответов остаются в журнале. Прочерк означает, что данных пока нет.','guide-count'),
      ...rendered,link('#assessment','Как читать результаты','help','link-btn'));
  }
  function support(){
    return box(title('Как провести занятие',print()),p('Выберите тему, длительность и способ работы. Для первого знакомства попробуйте один опыт вместе с группой.'),
      pane('На большом экране',list([
        'Подключите экран с видеопроектором или откройте ресурс на мультиборде. Проверьте с последнего ряда, читаются ли подписи.',
        'Откройте план занятия и нажмите «Показать классу». Учащиеся записывают прогноз в тетради. Показывайте изменения по одному.',
        'Для паузы нажмите кнопку остановки у модели. Чтобы изменить размер текста, откройте «Меню» и выберите «Крупно для доски».',
        'Попросите двоих объяснить результат разными словами. Выберите «Завершить показ», чтобы вернуться в план.'
      ],'ol'),row(link('#demo','Показать фотоэффект','view','btn pri'),link('#demos','Выбрать другой показ','list','link-btn'))),
      pane('В паре',p('Пусть один участник меняет условия, а другой записывает, что остаётся постоянным. После первого сравнения они меняются ролями. Сначала каждый формулирует вывод сам, затем пара согласует объяснение.'),
        p('Если выводы расходятся, повторите одно измерение и сравните условия. Сильной паре предложите найти пример, для которого модель уже не годится.')),
      pane('Самостоятельно',p('Отправьте ссылку на занятие из обычного режима. Учащийся может возвращаться к теории и примеру, повторять отдельные задачи и выбирать, что ещё нужно отработать.'),
        p('Для переноса между устройствами используйте «Мой прогресс». Передавайте файл только между своими устройствами. В него входят и черновики.'),
        row(link('index.html#help','Инструкция учащемуся','help','link-btn'))),
      detail('Как подготовиться к печати',p('Кнопка «Печать» в плане выводит сценарий и методические заметки. В меню занятия выберите «Распечатать». Можно напечатать рабочий лист, практику или конспект. Чтобы получить отдельный лист с ответами, в обычном режиме включите «Показать ключи» и выберите «Ключи к листу». Перед показом закройте ключи.')),
      detail('Если времени мало',p('Сохраните вопрос, сравнение и вывод. На самостоятельную работу перенесите решение по шагам и практику. Вернитесь в следующий раз к одной часто встречавшейся ошибке.')),
      Q.libraryLink(),
      detail('Если нет сети',p(window.KV_FILE?'Вы открыли полную копию. Для моделей и проверки заданий сеть не нужна.':'Скачайте файл до занятия и откройте в браузере на компьютере для показа. Модели и проверка заданий работают без подключения к сети. Личные записи на сайте в файл не попадут.'),Q.offlineLink()));
  }
  const pages={plans:()=>catalogue(false),map:program,assessment,session,support};
  const ui=handbook({name:'Преподавателю',items,resolve:q=>q==='demos'?'plans':resolve(q),
    render:(part,fragment)=>{
      if(part==='lesson')return plan(Q.TOC.byId[readId(fragment)]||modules[0],short(fragment));
      if(fragment==='demos')return catalogue(true);
      return pages[part]();
    }
  });
  ui.bar.append(link('index.html#map','Оглавление','left','link-btn'));
})();
