/* DOCENAR • КВАНТ — страница модуля: шаги занятия, задания, обратная связь */
(function () {
  'use strict';
  var QB = window.QB, h = QB.h, P = QB.P;

  function figure(id, cap) {
    var f = QB.figs[id]; if (!f) return null;
    var fig = h('figure', { class: 'fig' });
    fig.innerHTML = f.svg();
    var svg = fig.querySelector('svg');
    if (svg) { svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', f.alt); }
    if (svg && QB.zoomDiagram) {
      const btn=QB.button('Увеличить',()=>QB.zoomDiagram(svg,'Схема',f.alt),'zoom','fig-enlarge');
      btn.setAttribute('aria-label','Увеличить схему');
      btn.setAttribute('aria-haspopup','dialog');
      fig.append(btn);
    }
    fig.appendChild(h('figcaption', { html: cap || f.cap }));
    return fig;
  }
  QB.figure = figure;
  function list(items, cls, tag) { return h(tag || 'ul', { class: cls }, items.map(function (t) { return h('li', { html: t }); })); }
  QB.exerciseFigure=figure;

  /* ================= шаги ================= */
  var B = {};
  const {icon,link,button} = QB;
  const plates = [
    ['Вакуумный фотоэлемент', 'Свет падает на пластину слева. Золотистыми точками обозначены вылетевшие из неё электроны. Кольцо справа служит вторым электродом.'],
    ['Лампа накаливания', 'Внутри колбы светится нить из вольфрама. Электрический ток нагревает её до температуры в несколько тысяч кельвинов.'],
    ['Задерживающее поле', 'Освещённая пластина слева соединена с положительным полюсом источника. Электрическое поле тормозит электроны на пути к кольцу. Вольтметр показывает модуль разности потенциалов.'],
    ['Измерение напряжения', 'Цвет источника и показания вольтметра составляют одну пару данных. Для определения постоянной Планка потребуются измерения на нескольких известных частотах. Показана часть установки.'],
    ['Солнечный парус', 'Тонкая отражающая плёнка растянута на каркасе. Чем больше площадь освещённого паруса при том же наклоне, тем больше фотонов он отражает за секунду.'],
    ['Опыт с золотой фольгой', 'На пути α-частиц стоит тонкий лист золота. На экране возникают вспышки в местах попадания частиц. Чтобы различить редкие отклонения, на рисунке их доля увеличена.'],
    ['Переход в атоме водорода', 'В модели Бора электрон переходит с третьего уровня на второй. Испускается фотон красного света. Показаны только два уровня. Извилистая линия обозначает излучение.'],
    ['Стеклянная призма', 'Узкий пучок белого света входит слева. В стекле волны разных длин преломляются по-разному. Из непрерывного спектра выделено несколько лучей.'],
    ['Лазерный резонатор', 'Активная среда находится между двумя зеркалами. Через полупрозрачное зеркало справа выходит узкий пучок. В реальном приборе свет не виден сбоку в чистом воздухе.'],
    ['Два изотопа хлора', 'Оранжевые шарики обозначают протоны, бирюзовые — нейтроны. У хлора-35 и хлора-37 одинаковый заряд ядра. Числа над символом элемента показывают число нуклонов.'],
    ['Ядро и свободные частицы', 'Слева связано ядро гелия-4, справа те же два протона и два нейтрона по отдельности. Наклон весов условно показывает разницу масс покоя. Это мысленное сравнение.'],
    ['Энергия связи на нуклон', 'По горизонтали растёт число нуклонов, по вертикали — удельная энергия связи. Кривая поднимается от лёгких ядер к области железа и никеля, затем постепенно опускается.'],
    ['Превращение азота', 'Слева показаны α-частица и ядро азота-14. Справа — продукты реакции, ядро кислорода-17 и протон. Маленькие числа обозначают массовые числа.'],
    ['Излучение в электрическом поле', 'Верхняя пластина заряжена отрицательно, нижняя положительно. α-частицы отклоняются вверх, электроны вниз. Направление γ-лучей не меняется. Кривизна показана условно.'],
    ['Часы распада', 'Песочные часы напоминают об измерении времени. В отличие от потока песка, число распадов за равные интервалы в среднем убывает вместе с числом оставшихся ядер.'],
    ['Случайный исход', 'При броске каждой игровой кости вероятность выпадения шестёрки равна одной шестой. Отбирая выпавшие шестёрки, можно смоделировать случайный распад.'],
    ['Дозиметр с выносным датчиком', 'На экране показана мощность дозы в микрозивертах в час. Это пример показания виртуального прибора. Для решения о реальной опасности нужны измерения и рекомендации соответствующих служб.'],
    ['Активная зона реактора', 'Среди топливных элементов находятся стержни, поглощающие нейтроны. На схеме показан фрагмент активной зоны. Размеры и количество стержней условны.'],
    ['Солнце', 'Энергия выделяется в солнечном ядре, глубоко под видимой поверхностью. Дуги над поверхностью напоминают о плазме в магнитном поле Солнца.'],
    ['Следы в магнитном поле', 'След оставляют заряженные частицы, взаимодействуя с веществом детектора. По направлению изгиба и радиусу следа в известном поле можно судить о знаке заряда и импульсе.'],
    ['Орбиталь 2p атома водорода', 'Каждая точка показывает одно возможное положение электрона при измерении. Две области высокой плотности разделены узловой плоскостью. Точки не образуют траекторию.'],
    ['Три прибора из кабинета', 'Слева внизу светится газоразрядная трубка, за ней видна колба фотоэлемента, справа — стрелочный прибор. Для каждой части расследования приготовлены отдельные данные.']
  ];
  const pad = n => String(n).padStart(2,'0');
  const draft = st => st.draft || (st.draft = {});
  function atlas(m) {
    const [name, description] = plates[m.n-1];
    const image = () => h('img',{src:'../assets/atlas/'+m.id+'.webp',width:1000,height:640,
      fetchpriority:'high',alt:name,decoding:'async',draggable:'false'});
    const enlarge = h('button',{type:'button',class:'instrument','aria-label':'Увеличить иллюстрацию. '+name,
      'aria-haspopup':'dialog',onclick:() => QB.dialog(name,h('figure',{class:'plate'},[
        h('div',{class:'plate-screen'},image()),h('figcaption',{text:description})
      ]),'plate-dialog')},[image(),h('span',{class:'loupe'},icon('zoom'))]);
    return h('div',{class:'prologue'},[
      h('div',{class:'opener'},[
        h('small',{text:'Занятие '+pad(m.n)+'  ·  '+ (m.time||'45 минут')}),
        h('h2',{text:m.title}),
        h('p',{html:m.question})
      ]),enlarge
    ]);
  }
  function savePrediction(m,st,mark) {
    const pr=m.hook.predict, d=draft(st);
    const section=h('div',{class:'prediction card'});
    const name=h('h3',{id:'forecast-title',text:'Ваш прогноз',tabindex:'-1'});
    const tag=h('span',{class:'muted',text:'Без оценки'});
    const prompt=h('p',{id:'forecast-q',html:pr.q});
    const area=h('div'), error=h('p',{class:'input-error',role:'alert'});
    section.append(h('div',{class:'row'},[name,tag]),prompt,area);
    const saved=fromAction=>{
      tag.replaceChildren(icon('check'),QB.store.ok?'Записан':'До закрытия вкладки');
      tag.classList.add('recorded');
      const prd=st.predict;
      area.replaceChildren(h('div',{class:'choice-note'},[
        h('div',{html:pr.o[prd.first]}),prd.why && h('p',{text:prd.why})
      ]),h('div',{class:'save-links'},[
        h('p',{text:prd.late?'Идея записана после опыта. На шаге 4 можно вернуться к наблюдениям.':'На шаге 4 вы сможете проверить своё предположение.'}),
        link('#theory','К теории','arrow','btn pri next-action')
      ]));
      if (fromAction) {
        name.focus({preventScroll:true});
        section.scrollIntoView({block:'nearest',behavior:QB.reduced?'instant':'smooth'});
      }
    };
    if (pr.o[st.predict?.first] != null) { saved(false);return section; }
    const choices=h('div',{class:'answers-grid',role:'radiogroup','aria-labelledby':'forecast-q'});
    const radios=pr.o.map((text,i)=>{
      const input=h('input',{type:'radio',name:'pred',value:i,checked:i===d.pred,
        onchange(){ d.pred=i;error.textContent='';QB.store.save(); }});
      choices.append(h('label',{class:'opt'},[input,h('span',{html:text})]));
      return input;
    });
    const why=h('textarea',{class:'inp',rows:2,maxlength:2000,'aria-label':'Почему я так думаю',
      placeholder:'Какие условия кажутся вам важными?',oninput(){d.reason=why.value;QB.store.save();}});
    why.value=typeof d.reason==='string'?d.reason:'';
    const submit=button('Сохранить прогноз',()=>{
      const first=radios.findIndex(input=>input.checked);
      if(first<0) {
        error.textContent='Выберите один вариант. Здесь можно ошибиться.';
        radios[0].focus();return;
      }
      const late=!!(st.lab.observed||st.steps.lab);
      st.predict={first,why:why.value.trim(),at:Date.now(),...(late?{late:true}:{})};
      delete d.pred;delete d.reason;
      mark();if(!late)QB.badge(m.id,'predict');saved(true);
    },'check','btn pri');
    area.append(choices,error,h('div',{class:'predict-actions'},[
      h('details',{class:'reason',open:!!why.value},[h('summary',{text:'Добавить пояснение'}),why]),submit
    ]));
    return section;
  }
  B.hook=function(m,st,mark) {
    const k=m.hook;
    return h('div',{},[
      atlas(m), k.predict && savePrediction(m,st,mark),
      h('details',{class:'rev story-more'},[
        h('summary',{text:m.n===22?'Материалы расследования':'История и схема'}),
        h('div',{class:'two'},[
          h('div',{},k.text.map(html=>h('p',{html}))),figure(k.fig,k.cap)
        ])
      ]),
      h('details',{class:'rev lesson-goals'},[h('summary',{text:'Чему я научусь'}),h('div',{class:'two'},[
        h('div',{},[h('h3',{text:'Цель занятия'}),h('p',{html:m.goal}),list(m.tasks)]),
        h('div',{},[h('h3',{text:'После занятия я'}),kuu(m),
          h('p',{class:'note',html:'<b>Пригодится</b> · '+m.prior.join(' • ')+'.'})])
      ])])
    ]);
  };
  /* результаты в формате «знаю / понимаю / умею» (прил. 3 положения конкурса) */
  function kuu(m) {
    var g = { 'Знаю': [], 'Понимаю': [], 'Умею': [] };
    (m.results || []).forEach(function (r) {
      var t = r.replace(/^\s+/, ''), w = t.split(/[\s,]/)[0].toLowerCase(), rest = t.slice(w.length).replace(/^[\s,]+/, '').replace(/[;.]\s*$/, '');
      if (w === 'знаю') g['Знаю'].push(rest); else if (w === 'понимаю') g['Понимаю'].push(rest); else if (w === 'умею' || w === 'могу') g['Умею'].push(rest); else g['Умею'].push(t.replace(/[;.]\s*$/, ''));
    });
    if (!g['Знаю'].length && m.glossary && m.glossary.length) g['Знаю'].push('понятия: ' + m.glossary.map(function (x) { var w = x[0].replace(/<[^>]+>/g, ''); return /^.[a-zа-яё]/.test(w) ? w.charAt(0).toLowerCase() + w.slice(1) : w; }).join(', '));
    return h('div', { class: 'kuu' }, Object.keys(g).filter(function (k) { return g[k].length; }).map(function (k) {
      return h('div', {}, [h('b', { text: k }), h('ul', { class: 'res' }, g[k].map(function (x) { return h('li', { html: x }); }))]);
    }));
  }
  function block(b, m, summarized) {
    var d = h('section', { class: b.card ? 'card ' + b.card : '', style: 'margin-bottom:1.4rem' });
    if (b.h) d.appendChild(h('h2', { html: b.h }));
    var text = h('div');
    // части блока выводятся в том порядке, в каком записаны в содержании модуля
    Object.keys(b).forEach(function (k) {
      if (summarized && (k === 'formula' || k === 'warn')) return;
      if (k === 'p' || k === 'p2') b[k].forEach(function (t) { text.appendChild(h('p', { html: t })); });
      else if (k === 'list') text.appendChild(list(b.list));
      else if (k === 'formula') [].concat(b.formula[0] instanceof Array ? b.formula : [b.formula]).forEach(function (f) { text.appendChild(h('div', { class: 'formula', role: 'math' }, [h('span', { html: '$' + f[0] + '$' }), f[1] ? h('small', { html: f[1] }) : null])); });
      else if (k === 'warn') text.appendChild(h('p', { class: 'warn', html: '<b>Частая ошибка.</b> ' + b.warn }));
      else if (k === 'note') text.appendChild(h('p', { class: 'note', html: b.note }));
      else if (k === 'more') text.appendChild(h('details', { class: 'rev' }, [h('summary', { text: b.more[0] }), h('div', { html: b.more[1] })]));
    });
    if (b.fig) d.appendChild(h('div', { class: 'two' + (b.rev ? ' rev' : '') }, b.rev ? [figure(b.fig, b.cap), text] : [text, figure(b.fig, b.cap)]));
    else d.appendChild(text);
    if (b.sim) { var host = h('div'); d.appendChild(host); QB.mountSim(host, b.sim, b.opts, m.id); }
    return d;
  }
  function actionCard(st,key,mark,label) {
    const done=button('',()=>{
      if(st.steps[key])return;
      mark();
      update();
    },null,'btn complete-action');
    function update(){
      const finished=!!st.steps[key];
      done.replaceChildren(icon('check'),finished?'Шаг выполнен':label);
      done.disabled=finished;
    }
    update();
    return {done,update};
  }
  function formulas(m) {
    const fs=m.theory.flatMap(b=>b.formula?(Array.isArray(b.formula[0])?b.formula:[b.formula]):[]);
    return fs.length?h('section',{class:'lesson-formulas'},[
      h('h3',{text:'Формулы занятия'}),
      h('div',{class:'kf'},fs.map(([eq,legend])=>h('div',{class:'formula'},[
        h('span',{role:'math',html:'$'+eq+'$'}),legend && h('small',{html:legend})
      ])))
    ]):null;
  }
  B.theory=function(m,st,mark) {
    const w=h('div'),host=h('div');
    const proof=actionCard(st,'theory',mark,'Теория понятна');
    const warnings=m.theory.filter(b=>b.warn);
    const full=h('div',{class:'lesson-article'},m.theory.map(b=>block(b,m,true)));
    const read=h('details',{class:'rev more-text'},[h('summary',{text:'Теория со схемами'}),full]);
    const key=h('section',{class:'lesson-key card',tabindex:-1},[
      h('h3',{text:'Ответ на первый вопрос'}),h('p',{html:QB.conclusions[m.n-1]})
    ]);
    w.append(host);
    const player=QB.mountSteps(host,m.scene,m.id,()=>{mark();proof.update();});
    if (!player) read.open=true;
    if(m.extra3d==='orbital' && QB.mountOrbital3D) {
      const cloud=h('div');w.append(cloud); QB.mountOrbital3D(cloud);
    }
    w.append(key,read);
    const formulaList=formulas(m);
    if(formulaList)w.append(formulaList);
    if(warnings.length)w.append(h('section',{class:'misconception'},[
      h('h3',{text:'Где легко ошибиться'}),...warnings.map(b=>h('p',{html:b.warn}))
    ]));
    w.append(proof.done);
    return w;
  };
  B.example=function(m,st,mark) {
    const e=m.example,d=draft(st);
    const w=h('div',{class:'worked'});
    const intro=e.title.replace(/^Разобранный пример:\s*/i,'');
    const names=[...e.steps,['Ответ и проверка',e.answer]];
    const head=h('div',{class:'worked-start'},[
      h('div',{class:'lesson-label',text:'Разбор задачи'}),
      h('h2',{html:intro.charAt(0).toUpperCase()+intro.slice(1)}),
      h('p',{html:e.task}),
      e.given && h('div',{class:'given'},[h('b',{text:'Дано'}),h('span',{html:e.given})])
    ]);
    const actions=h('div',{class:'example-actions noprint'});
    const more=button('Следующий шаг',()=>{
      const section=sections.find(el=>!el.open);
      if(section){
        section.open=true;
        section.querySelector('summary').focus({preventScroll:true});
        section.scrollIntoView({block:'nearest',behavior:QB.reduced?'instant':'smooth'});
      }
    },'down','btn pri next-action');
    const fold=button('Свернуть всё',()=>{for(const section of sections)section.open=false;},'repeat','link-btn');
    const summary=h('div',{class:'worked-tip'},[
      h('p',{text:'Попробуйте выполнить каждый шаг самостоятельно. Откройте его, чтобы сверить решение.'})
    ]);
    const progress=h('p',{class:'ex-result','aria-live':'polite'});
    let printing=false;
    const present=new Set((Array.isArray(d.solutions)?d.solutions:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<names.length));
    function readout(){
      const count=sections.filter(el=>el.open).length;
      const index=sections.findIndex(el=>!el.open);
      fold.hidden=!count;
      more.hidden=index===-1;
      more.replaceChildren(index===0?'Начать решение':index===names.length-1?'Показать ответ':'Открыть шаг '+(index+1),icon('down'));
      progress.textContent=st.steps.example?'Разбор пройден':'Открыто '+count+' из '+names.length;
    }
    const sections=names.map(([label,text],i)=>{
      const last=i===names.length-1;
      const detail=h('details',{class:'solution'+(last?' answer':''),
        open:present.has(i)},[
          h('summary',{},[
            h('span',{class:'solution-number'},last?icon('check'):String(i+1)),
            h('span',{html:label}),icon('expand')
          ]),
          h('div',{html:text,class:'example-content'})
        ]);
      detail.addEventListener('toggle',()=>{
        if(!detail.isConnected || printing || document.getElementById('step-example')?.hidden) return;
        if(detail.open)present.add(i);
        d.solutions=sections.flatMap((el,n)=>el.open?[n]:[]);
        if(present.size===names.length)mark();
        else QB.store.save();
        readout();
      });
      return detail;
    });
    window.addEventListener('beforeprint',()=>{printing=true;});
    window.addEventListener('afterprint',()=>{printing=false;});
    actions.append(fold,more);
    w.append(head,summary,...sections,h('div',{class:'example-bottom'},[progress,actions]));
    readout();
    return w;
  };
  // Модели в режиме показа не получают ссылку на журнал.
  QB.mountSim=function(host,name,opts,mid,{demo=false,observed}={}) {
    const fn=QB.sims[name], noop=()=>{};
    try {
      if(!fn) throw new Error('Отсутствует модель '+name);
      return fn(host,opts||{},demo
        ? {mid,demo,st:{},save:noop,badge:noop,observed:noop}
        : {mid,st:QB.store.mod(mid).lab,save:QB.store.save,badge:k=>QB.badge(mid,k),observed});
    }catch(err){
      console.error(err);
      host.append(h('p',{class:'warn',text:'Модель не удалось запустить. Обновите страницу. Текст и задания остаются доступны.'}));
      return null;
    }
  };
  function reflection(m,st,complete,goal,returnToModel) {
    const pr=m.hook.predict;
    const box=h('section',{class:'card compare-forecast'});
    const history=h('div',{class:'choice-note'});
    const result=h('div',{'aria-live':'polite'});
    const radios=[],choices=h('div',{class:'answers-grid',role:'radiogroup','aria-labelledby':'checking-q'});
    const submit=button('Проверить вывод',()=>{
      const choice=radios.findIndex(el=>el.checked);
      if(choice===-1){
        result.replaceChildren(h('p',{class:'input-error',text:'Сначала выберите ответ.'}));
        radios[0].focus();return;
      }
      if(!st.lab.observed&&!st.steps.lab){
        result.replaceChildren(h('div',{class:'fb observe-first'},[
          h('b',{text:'Сначала проверьте идею на модели'}),
          h('p',{text:goal}),button('К установке',returnToModel,'lab','link-btn')
        ]));
        result.scrollIntoView({behavior:QB.reduced?'instant':'smooth',block:'nearest'});
        return;
      }
      st.lab.answer=choice;
      if(hasFirst())st.predict.final=choice;
      delete draft(st).prediction2;
      feedback(choice);QB.store.save();complete();
      result.scrollIntoView({behavior:QB.reduced?'instant':'smooth',block:'nearest'});
    },'check','btn pri');
    const hasFirst=()=>pr.o[st.predict?.first]!=null;
    const checked=()=>st.lab.answer??st.predict?.final;
    for(const [i,answer] of pr.o.entries()){
      const radio=h('input',{type:'radio',name:'pred2',value:i,
        onchange(){draft(st).prediction2=i;result.replaceChildren();QB.store.save();}});
      radios.push(radio);choices.append(h('label',{class:'opt'},[radio,h('span',{html:answer})]));
    }
    function feedback(value) {
      const ok=value===pr.a;
      const changed=hasFirst()&&!st.predict.late&&st.predict.first!==value;
      const same=hasFirst()&&!st.predict.late&&st.predict.first===value;
      const msg=ok?changed?'Вы пересмотрели прогноз':same?'Прогноз подтвердился':'Вывод согласуется с опытом':'Проверьте ещё раз';
      result.replaceChildren(h('div',{class:'fb '+(ok?'ok':'no')},[h('strong',{text:msg}),h('p',{html:pr.why})]));
    }
    const update=()=>{
      const value=draft(st).prediction2??checked();
      radios.forEach((el,i)=>el.checked=i===value);
      history.hidden=!hasFirst();
      if(!history.hidden)history.replaceChildren(h('b',{text:st.predict.late?'Ваша запись после опыта':'Прогноз до опыта'}),h('p',{html:pr.o[st.predict.first]}),
        ...(st.predict.why?[h('p',{text:st.predict.why})]:[]));
      if((st.lab.observed||st.steps.lab)&&pr.o[value]!=null && value===checked()) feedback(value);else result.replaceChildren();
    };
    box.append(h('h3',{text:'Какой вывод получился?'}),history,h('p',{id:'checking-q',html:pr.q}),choices,submit,result);
    return {box,update};
  }
  function labControls(host) {
    return Array.from(host.querySelectorAll('.ctrl input[type=range],.ctrl select,.ctrl .seg')).map(el=>
      el.matches('.seg')?Array.from(el.children).findIndex(b=>b.getAttribute('aria-pressed')==='true'):el.value);
  }
  function restoreControls(host,values) {
    if(!Array.isArray(values))return;
    host.querySelectorAll('.ctrl input[type=range],.ctrl select,.ctrl .seg').forEach((el,i)=>{
      const v=values[i];
      if(el.matches('.seg')){
        if(Number.isInteger(v)&&v>=0&&v<el.children.length&&el.children[v].getAttribute('aria-pressed')!=='true')el.children[v].click();
      }else if(typeof v==='string'&&el.value!==v){
        if(el.matches('select')){
          if(!Array.from(el.options).some(o=>o.value===v))return;
          el.value=v;el.dispatchEvent(new Event('change'));
        }else if(Number.isFinite(+v)&&+v>=+el.min&&+v<=+el.max){
          el.value=v;el.dispatchEvent(new Event('input'));
        }
      }
    });
  }
  B.lab=function(m,st,mark) {
    const spec=m.lab, work=st.lab;
    const w=h('div',{class:'laboratory'});
    const workbench=h('div',{class:'my-bench'});
    instrumentZoom();
    function instrumentZoom(){
      function zoom(target) {
        if(!['massdefect','reaction'].includes(spec.sim))return;
        const svg=target.closest('svg[role=img]');
        if(svg)QB.zoomDiagram(svg);
      }
      w.addEventListener('click',ev=>zoom(ev.target));
      w.addEventListener('keydown',ev=>{
        if((ev.key==='Enter'||ev.key===' ')&&ev.target.matches('svg[role=img][tabindex]')){
          ev.preventDefault();zoom(ev.target);
        }
      });
    }
    const instrument=h('div',{class:'bench-host'});
    const score=h('p',{class:'lab-result',role:'status'});
    const s=spec.sim;
    const goal={
      photoeffect:spec.opts?.uz?'Выберите 400 нм и увеличьте задерживающее напряжение до исчезновения тока.':'Запишите два измерения при 40 и 80 % интенсивности. Остальные параметры оставьте прежними.',
      photon:'Измените длину волны при неизменной мощности. Сравните число фотонов за секунду.',
      pressure:'Нажмите «Поглотитель» и «Зеркало». Сравните давление света.',
      bohr:'Перейдите с первого уровня на второй. Найдите разность энергий.',
      spectrum:'Перейдите от излучения к поглощению. Сравните положения линий.',
      laser:'Увеличьте накачку. Проверьте, когда появится луч на выходе.',
      nucleus:'Измените число нейтронов и сравните обозначения ядер.',
      massdefect:'Выберите другое ядро и посмотрите, как изменилась энергия связи.',
      bindcurve:'Выберите другое ядро в списке и сравните энергию связи на нуклон.',
      decaylaw:'Измените время. Сколько ядер останется через два периода?',
      dose:'Удвойте расстояние до источника. Как изменилась мощность дозы?',
      chainreact:'Сравните число делений в соседних поколениях при разных значениях k.',
      fusion:'Выберите другую реакцию. Сравните энергию на один нуклон.',
      tracks:'Замените электрон позитроном при неизменных импульсе и магнитном поле.',
      planck:'Проведите прямую по трём или более измерениям.',
      rutherford:'Выпустите хотя бы одну частицу.',
      reaction:'Найдите недостающую частицу в одной реакции.',
      decaychain:'Сделайте один шаг распада.',
      dice:'Проведите один опыт до двух периодов.',
      models:'Подберите модели для всех десяти наблюдений.',
      caseStudy:'Разберите три улики.'
    }[s]||'Измените параметры установки и посмотрите на результат.';
    function complete(){
      const ok=(work.answer??st.predict?.final)===m.hook.predict.a;
      const ready=!!work.observed;
      const done=ready&&ok;
      if(done) {
        if(st.predict && !st.predict.late && st.predict.first!==m.hook.predict.a)QB.badge(m.id,'fix');
        mark();
      }
      score.classList.toggle('achieved',done||!!st.steps.lab);
      score.replaceChildren(icon(done||st.steps.lab?'check':'lab'),done||st.steps.lab?'Опыт пройден':!ready?goal:'Проверьте вывод после опыта.');
    }
    function observed(){
      if(work.observed || QB._demo)return;
      work.observed=true;QB.store.save();w.querySelector('.observe-first')?.remove();complete();
    }
    const api=QB.mountSim(workbench,s,spec.opts,m.id,{observed});
    if(!['planck','models','caseStudy','decaychain','dice'].includes(s))restoreControls(workbench,work.settings);
    let before=JSON.stringify(labControls(workbench));
    function changed() {
      const values=labControls(workbench);
      if(JSON.stringify(values)===before)return;
      before=JSON.stringify(values);
      if(s==='photoeffect'){
        const state=api.get(),photo=QB.P.photo(state.lambda,state.A,state.I);
        if(spec.opts?.uz&&photo.emits&&state.U>0&&state.U>=photo.Emax)observed();
      }else if(!['planck','rutherford','reaction','dice','models','caseStudy','decaychain'].includes(s))observed();
      if(!['planck','models','caseStudy','decaychain','dice'].includes(s)){
        work.settings=values;QB.store.save();
      }
    }
    for(const kind of ['input','change','click'])workbench.addEventListener(kind,changed);
    instrument.append(workbench);
    const modes=h('div',{class:'lab-switch noprint',role:'group','aria-label':'Режим опыта'});
    const alone=button('Самостоятельно',()=>mode(false),null,'btn');
    const guide=button('С объяснением',()=>mode(true),null,'btn');
    if(spec.explain?.length)modes.append(alone,guide);
    const info=button('Об установке',()=>{
      QB.dialog('Как устроена модель',h('div',{class:'lab-info'},[
        h('div',{html:spec.intro}),h('h3',{text:'Что модель упрощает'}),list(spec.limits)
      ]));
    },'help','link-btn noprint');
    const head=h('div',{class:'lab-head'},[h('h2',{text:'Исследование'}),modes,info]);
    const cap=h('p',{class:'lab-direction','aria-live':'polite'});
    const guideBar=h('div',{class:'ex-top noprint'});
    const back=button('',()=>{pause();display(index-1);},'left','btn ex-prev');
    back.setAttribute('aria-label','Назад');
    const title=button('',choose,null,'link-btn lab-picker');
    const forward=button('',()=>{
      pause();
      if(index+1<count())display(index+1);
      else if(showing)mode(false);
    },null,'btn ex-next');
    const auto=button('',()=>timer?pause():play(),null,'icon-button lab-auto');
    guideBar.append(back,title,auto,forward);
    const note=h('textarea',{class:'inp',rows:3,maxlength:2400,placeholder:'Что изменили? Что получилось и почему?',
      oninput(){work.notes=note.value;QB.store.save();},'aria-label':'Мои наблюдения'});
    note.value=typeof work.notes==='string'?work.notes.slice(0,2400):'';
    const notebook=h('details',{class:'rev lab-notebook',open:!!note.value},[
      h('summary',{text:'Мои наблюдения'}),h('div',{},[note,h('small',{class:'muted',
        text:QB.store.ok?'Черновик сохраняется на этом устройстве.':'Черновик доступен до закрытия страницы.'})])]);
    const returnToModel=()=>{
      title.focus({preventScroll:true});
      guideBar.scrollIntoView({block:'start',behavior:QB.reduced?'instant':'smooth'});
    };
    const after=reflection(m,st,complete,goal,returnToModel);
    const homework=h('div',{class:'my-writing'},[notebook,after.box,score]);
    let showing=false,index=0,timer=null,preview=null;
    const count=()=>showing?spec.explain.length:spec.tasks.length;
    const label=i=>(showing?'Показ ':'Задание ')+(i+1)+' из '+count();
    const prompt=i=>showing?spec.explain[i][1]:spec.tasks[i];
    function choose(){
      pause();
      let exit;
      const items=Array.from({length:count()},(_,i)=>{
        const item=button(h('span',{html:prompt(i)}),()=>{exit();display(i);},null,'prompt-choice');
        item.prepend(h('b',{text:pad(i+1)}));
        if(index===i)item.setAttribute('aria-current','step');
        return item;
      });
      exit=QB.dialog(showing?'Этапы показа':'Все задания',h('div',{class:'prompt-list'},items));
    }
    function clearPreview(){
      if(!preview)return;
      preview.querySelectorAll('.scene').forEach(el=>el._release?.());
      preview.remove();preview=null;
    }
    function demo(){
      clearPreview();
      preview=h('div',{class:'guide-bench'});
      const prev=QB._demo;
      QB._demo=true;
      try {
        const instance=QB.mountSim(preview,s,spec.opts,m.id,{demo:true});
        // Команды добавляют измерения или шаги. Повтор с чистого листа даёт
        // тот же график при любом порядке переходов, включая «Назад».
        for(let i=0;i<=index;i++)instance?.set?.(spec.explain[i][0]);
        for(const el of preview.querySelectorAll('.ctrl button,.ctrl select,.ctrl input,.ctrl textarea')) el.disabled=true;
        for(const el of preview.querySelectorAll('[role=button]'))el.inert=true;
        instrument.append(preview);
      }finally{QB._demo=prev;}
    }
    function display(i){
      index=Math.min(count()-1,Math.max(0,i));
      cap.innerHTML=QB.fmt(prompt(index));
      title.replaceChildren(label(index),icon('expand'));
      back.disabled=index===0;
      const last=index===count()-1;
      forward.replaceChildren(showing&&last?'К опыту':'Дальше',icon('arrow'));
      forward.disabled=last&&!showing;
      forward.setAttribute('aria-label',last&&showing?'К опыту':showing?'Дальше, следующий этап показа':'Дальше, следующее задание');
      auto.hidden=!showing;
      if(showing) {
        demo();
        if(last)pause();
       }else{
        if(work.task!==index){work.task=index;QB.store.save();}
        api?.task?.(index);
      }
    }
    function pause(){
      clearTimeout(timer);timer=null;
      auto.replaceChildren(icon('play'));
      auto.setAttribute('aria-label','Включить автоматический показ');
    }
    function play(){
      if(index+1===count())display(0);
      auto.replaceChildren(icon('pause'));
      auto.setAttribute('aria-label','Пауза показа');
      const schedule=()=>{
        timer=setTimeout(()=>{
          if(document.hidden||!showing||!w.getClientRects().length||document.querySelector('dialog[open]')){pause();return;}
          display(index+1);
          if(index+1<count())schedule();
        },Math.max(5000,cap.textContent.length*64));
      };
      schedule();
    }
    function mode(to){
      pause();
      showing=to;
      w.classList.toggle('guiding',to);
      alone.setAttribute('aria-pressed',String(!to));guide.setAttribute('aria-pressed',String(to));
      homework.hidden=to;
      if(showing){
        api?.stop?.();workbench.remove();display(0);
      }else{
        clearPreview();instrument.replaceChildren(workbench);display(Number.isInteger(work.task)?work.task:0);
      }
    }
    const printed=h('div',{class:'lab-print'},[h('p',{html:spec.intro}),list(spec.tasks,'tasks','ol'),h('h3',{text:'Условия модели'}),list(spec.limits)]);
    w.append(head,h('div',{class:'lab-prompt'},[guideBar,cap]),instrument,homework,printed);
    document.addEventListener('qb:step',e=>{if(e.detail!=='lab'){pause();api?.stop?.();}});
    document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();api?.stop?.();}});
    workbench.addEventListener('qb:lab-task',ev=>{
      display(ev.detail);title.focus({preventScroll:true});
      guideBar.scrollIntoView({block:'start',behavior:QB.reduced?'instant':'smooth'});
    });
    mode(false);
    w._refresh=()=>{after.update();complete();};
    return w;
  };

  B.quiz=QB.questionDeck;

  B.transfer=(...args)=>QB.writing(...args);
  function glossary(m,st){
    const terms=m.glossary,all=h('dl',{class:'word-list'});
    for(const [name,meaning] of terms)all.append(h('dt',{html:name}),h('dd',{html:meaning}));
    const data=draft(st),saved=data.knownTerms;
    const remembered=new Set(Array.isArray(saved)?saved.filter(k=>Number.isInteger(k)&&terms[k]):[]);
    let current=terms.findIndex((x,i)=>!remembered.has(i));
    if(current<0)current=0;
    const position=h('span'),total=h('span',{role:'status'}),term=h('h4');
    const meaning=h('div',{class:'definition',id:'term-definition'});
    const btn=button('Показать определение',toggle,'view','btn sm define');
    btn.setAttribute('aria-controls','term-definition');
    const before=button('',()=>go(current-1),'left','btn term-prev');
    const after=button('',()=>go(current+1),'arrow','btn term-next');
    before.setAttribute('aria-label','Предыдущий термин');after.setAttribute('aria-label','Следующий термин');
    const remember=button('Помню',()=>{
      if(remembered.has(current))remembered.delete(current);
      else remembered.add(current);
      data.knownTerms=Array.from(remembered);QB.store.save();refresh();
    },'check','btn sm term-keep');
    const flip=h('div',{class:'recall-work'},[
      h('div',{class:'recall-top'},[position,total]),
      h('div',{class:'flash-card','aria-live':'polite'},[term,meaning]),
      h('div',{class:'recall-controls'},[btn,remember])
    ]);
    function refresh(){
      total.textContent='Помню '+remembered.size+' из '+terms.length;
      const learned=remembered.has(current);
      remember.setAttribute('aria-pressed',String(learned));
      remember.replaceChildren(icon(learned?'restore':'check'),learned?'Повторить':'Помню');
      remember.title=learned?'Вернуть в повторение':'Отметить как знакомый';
      btn.setAttribute('aria-expanded',String(!meaning.hidden));
      btn.replaceChildren(icon('view'),meaning.hidden?'Определение':'Скрыть');
    }
    function toggle(){meaning.hidden=!meaning.hidden;refresh();}
    function go(i){
      current=(i+terms.length)%terms.length;
      position.textContent=pad(current+1)+' / '+pad(terms.length);
      term.innerHTML=QB.fmt(terms[current][0]);meaning.innerHTML=QB.fmt(terms[current][1]);
      meaning.hidden=true;refresh();
    }
    go(current);
    const top=h('div',{class:'quiz-header'},[h('h3',{text:'Словарь'}),h('div',{class:'row noprint'},[before,after])]);
    return h('section',{class:'card vocab'},[top,h('p',{class:'noprint muted',text:'Вспомните значение без подсказки. Затем откройте определение.'}),
      h('div',{class:'noprint'},flip),h('details',{class:'rev all-terms'},[h('summary',{text:'Все термины занятия'}),all])]);
  }
  B.sum=function(m,st) {
    const page=h('div',{class:'recap'});
    const tools=h('div',{class:'row noprint'},[button('Печать',()=>QB.printAll(),'print','link-btn'),
      link('../index.html#map','Все занятия','list','link-btn')]);
    const heads=h('div',{class:'quiz-header'},[h('h2',{text:'Итог занятия'}),tools]);
    const key=h('div',{class:'recap-hero'},[
      h('img',{src:'../assets/atlas/'+m.id+'.webp',alt:'',width:1000,height:640}),
      h('div',{},[h('b',{text:pad(m.n)+'  /  '+QB.TOC.byId[m.id].subject}),h('p',{html:m.summary[0]})])
    ]);
    const main=h('section',{class:'card takeaway'},[
      h('h3',{text:'Что стоит запомнить'}),list(m.summary.slice(1),'takeaways','ol')
    ]);
    const notice=h('div',{class:'recap-progress noprint'});
    const byStep=h('div',{class:'results-list'});
    function refresh(){
      const seen=QB.STEPS.filter(([id])=>st.steps[id]).length;
      const first=m.quiz.filter(q=>st.quiz[q.id]?.first).length;
      const tries=m.quiz.filter(q=>st.quiz[q.id]?.first!=null).length;
      const fix=m.quiz.find(q=>st.quiz[q.id]?.first!=null&&!st.quiz[q.id].ok);
      const left=QB.STEPS.filter(([id])=>id!=='sum'&&!st.steps[id]);
      const result=seen===QB.STEPS.length?'Занятие пройдено':'Выполнено '+seen+' из '+QB.STEPS.length+' шагов';
      let caption=!tries?'Ответьте на семь заданий, чтобы увидеть свой результат.':
        'С первой попытки верно '+first+' из '+tries+'.';
      const btns=left.map(([id,label])=>link('#'+id,label,'arrow','btn sm'));
      if(fix)btns.push(link('#q-'+fix.id,'Исправить № '+(m.quiz.indexOf(fix)+1),'restore','btn sm'));
      if(!left.length&&!fix)caption+=' Можно повторить термины или двигаться дальше.';
      byStep.replaceChildren(...btns);
      notice.replaceChildren(h('div',{},[h('h3',{text:result}),h('p',{text:caption})]),byStep);
    }
    const refs=h('ol',{class:'sources'},m.sources.map(item=>h('li',{html:item})));
    const extras=h('ul',{class:'more-links'},(m.extra||[]).map(([label,url])=>h('li',{},url?
      h('a',{href:url,target:'_blank',rel:'noopener noreferrer'},[h('span',{html:label}),icon('open'),h('span',{class:'sr',text:'В новой вкладке'})])
      :h('span',{html:label}))));
    const resources=h('div',{class:'recap-more'},[
      h('details',{class:'rev'},[h('summary',{text:'Где это пригодится'}),list(m.links)]),
      h('details',{class:'rev'},[h('summary',{text:'Источники и дополнения'}),refs,extras])
    ]);
    const T=m.teacher;
    const keyList=h('ol',{class:'answer-keys'},m.quiz.map(q=>h('li',{html:QB.exerciseRule(q)._key})));
    const teacher=h('section',{class:'card teach-only teach-summary'},[
      h('h3',{text:'Преподавателю'}),list(T.notes),h('h4',{text:'По времени'}),h('p',{html:T.timing}),
      h('h4',{text:'Смена деятельности'}),h('p',{html:T.offscreen||'После исследования предложите обсудить наблюдения в парах без экрана и записать вывод.'}),
      h('h4',{text:'Ключи к практике'}),keyList,
      link('../teacher.html#'+m.id,'План занятия','school','link-btn noprint')
    ]);
    const next=QB.next(m.id,1);
    const nextTitle=next?'Дальше · Занятие '+pad(next.n):'Весь курс';
    const nextLink=h('a',{class:'next-chapter noprint',href:next?next.id+'.html#hook':'../index.html#map'},[
      next&&h('img',{src:'../assets/atlas/'+next.id+'.webp',loading:'lazy',alt:'',height:112,width:175}),
      h('div',{},[h('small',{text:nextTitle}),h('b',{text:next?next.subject:'Посмотреть все занятия'}),
        next&&h('span',{text:next.title})]),icon('arrow')
    ]);
    page.append(heads,key,notice,main,glossary(m,st),resources,teacher,nextLink);
    page._refresh=refresh;
    return page;
  };

  /* ================= сборка страницы ================= */
  // Для прогноза, примера и итога достаточно основного комплекта.
  // Файлы зависят только от номера занятия и названия шага из перечня.
  function parts(n){
    const chart='sc'+(n<=5?1:n<=9?2:n<=15?3:4);
    const simulation=n<=9?'sims2':'sims3';
    const pack={
      theory:['steps',chart,'conclusions'],
      lab:['steps','lab'],
      transfer:['criteria','mentor','writing'],
      quiz:['practice']
    };
    if(![1,3].includes(n)){
      pack.theory.push('sc5');
      pack.lab.push(simulation);
    }
    if(n===5)pack.theory.push('lab',simulation);
    if(n===7)pack.theory.push('orbital3d');
    if([1,3,4].includes(n))pack.lab.push('sc1');
    const after={[chart]:'steps',sc5:chart,[simulation]:'lab'};
    const pending=new Map(),done=new Set(),hints=new Set();
    const path=file=>QB.base+'lib/'+file+'.js';
    function add(file) {
      const script=h('script',{src:path(file)});
      return new Promise((resolve,reject)=>{
        script.onload=()=>{done.add(file);resolve();};
        script.onerror=()=>{script.remove();hints.delete(file);reject(new Error(file));};
        document.head.append(script);
      });
    }
    function attach(file){
      if(!pending.has(file)){
        const dep=after[file];
        const task=dep&&!done.has(dep)?attach(dep).then(()=>add(file)):add(file);
        pending.set(file,task.catch(err=>{pending.delete(file);throw err;}));
      }
      return pending.get(file);
    }
    return function prepare(key){
      const files=pack[key]?.filter(name=>!done.has(name));
      if(!files?.length)return;
      // Обычные сценарии подключаются параллельно. Зависимые загружаются
      // одновременно с ними, но исполняются только после своих библиотек.
      if(!window.KV_FILE&&location.protocol!=='file:')for(const name of files){
        if(!after[name]||hints.has(name))continue;
        hints.add(name);
        document.head.append(h('link',{rel:'preload',as:'script',href:path(name)}));
      }
      return Promise.all(files.map(attach));
    };
  }

  QB.renderModule=function(id) {
    const m=QB.mods[id], info=QB.TOC.byId[id], st=QB.store.mod(id);
    QB.active=id;
    const steps=QB.STEPS, total=steps.length, index=k=>steps.findIndex(s=>s[0]===k);
    const screens={}, instances={}, nav=[];
    let cur=null;
    document.title=m.n+'. '+m.title+' — DOCENAR • КВАНТ';
    QB.topbar();
    const all=link('../index.html#map','Занятия','left','link-btn');
    const small=button('',openSteps,'list','icon-text open-steps');
    small.setAttribute('aria-haspopup','dialog');
    const share=button('',shareStep,'share','icon-button');
    share.setAttribute('aria-label','Скопировать ссылку на шаг');
    share.title='Скопировать ссылку на шаг';
    const title=h('h1',{class:'topic-title'},[
      h('span',{class:'topic-index',text:pad(m.n)}),info.subject
    ]);
    const head=h('div',{class:'lesson-top',role:'region','aria-label':'Занятие'},[
      h('div',{class:'course-link noprint'},all),title,
      h('div',{class:'lesson-tools noprint'},[small,QB.bookmark(info),share])
    ]);
    const sidebar=h('aside',{class:'lesson-index noprint'});
    const activeStep=h('h2',{class:'sr',tabindex:'-1',id:'active-title'});
    const stage=h('main',{class:'stage',id:'main',tabindex:'-1','aria-labelledby':'active-title'},activeStep);
    const prev=h('a',{class:'link-btn'}),next=h('a',{class:'btn pri next-action'});
    for (const [key,t] of steps) {
      const section=screens[key]=h('section',{class:'step',id:'step-'+key,hidden:true,'aria-label':t});
      stage.append(section);
    }
    const loading=h('div',{class:'part-status noprint',role:'status',hidden:true});
    stage.append(loading,h('nav',{class:'step-turn noprint','aria-label':'Перейти к шагу'},[prev,next]));
    document.body.append(h('div',{class:'wrap lesson'},[head,sidebar,stage]));
    QB.footer();
    function courseNav(live) {
      const labels={},counter=h('strong'),progress=h('progress',{max:total,'aria-label':'Выполнено шагов'});
      const items=steps.map(([k,name,detail],i)=>{
        const dot=h('span',{class:'step-circle','aria-hidden':'true'});
        const a=link('#'+k,'',null,'step-link');
        a.append(dot,' ',h('span',{},[h('b',{text:name}),' ',h('small',{text:detail})]));
        labels[k]={dot,a};
        return a;
      });
      const content=h('nav',{class:'step-list','aria-label':'Шаги занятия'},[
        h('div',{class:'step-count'},[h('span',{text:'Выполнено'}),counter]),progress,...items
      ]);
      function update() {
        const completed=steps.filter(([key])=>st.steps[key]).length;
        counter.textContent=completed+' из '+total;progress.value=completed;
        for(const [i,[key,t]] of steps.entries()) {
          const {a,dot}=labels[key], done=!!st.steps[key];
          if (cur===key) a.setAttribute('aria-current','step'); else a.removeAttribute('aria-current');
          a.setAttribute('aria-label','Шаг '+(i+1)+' '+t+' '+steps[i][2]+(done?', выполнен':''));
          a.classList.toggle('complete',done);
          dot.replaceChildren(done?icon('check'):String(i+1));
        }
      }
      if(live)nav.push(update);
      update();return content;
    }
    sidebar.append(courseNav(true));
    function openSteps() {
      QB.dialog('Шаги занятия', h('div',{},[
        h('h3',{text:pad(m.n)+' · '+info.subject}),courseNav(false),
        link('../index.html#map','Все занятия','left','link-btn')
      ]),'steps-dialog');
    }
    async function shareStep() {
      const fromFile=location.protocol==='file:';
      const src=fromFile?document.querySelector('[rel=canonical]').href:location.origin+location.pathname;
      const url=src+'#'+(cur==='quiz' && Number.isInteger(st.question)?'q-'+m.quiz[st.question].id:cur);
      try { await navigator.clipboard.writeText(url); QB.toast('Ссылка на этот шаг скопирована'); }
      catch(_) {
        const input=h('input',{type:'text',readonly:true,value:url,class:'inp',
          'aria-label':'Адрес страницы',onfocus(){this.select();},onclick(){this.select();}});
        QB.dialog('Ссылка на шаг',h('div',{class:'copy-step'},[h('p',{text:'Скопируйте адрес, чтобы открыть этот шаг на сайте.'}),input]));
        input.focus();input.select();
      }
    }
    function refresh() { nav.forEach(fn=>fn()); }
    function mark(key,done=true) {
      if (QB._demo || !!st.steps[key]===done) return;
      if(done) st.steps[key]=1;else delete st.steps[key];
      QB.store.save();refresh();
    }
    function build(key) {
      if (instances[key]) return;
      const item=instances[key]=B[key](m,st,done=>mark(key,done));
      screens[key].append(item);
    }
    QB.registerPrint(m);
    const prepare=parts(m.n);
    let revision=0;
    async function go(){
      const ticket=++revision;
      loading.hidden=true;
      stage.removeAttribute('aria-busy');
      const hash=location.hash.slice(1), target=m.quiz.find(q=>hash==='q-'+q.id);
      let key=target?'quiz':hash;
      if(index(key)<0) key=cur||QB.resume(m);
      if(index(key)<0) key='hook';
      const first=cur==null;
      const i=index(key), p=steps[i-1],n=steps[i+1],nm=QB.next(id,1);
      cur=key;
      const label='Шаг '+(i+1)+' из '+total+' · '+steps[i][1];
      activeStep.textContent=label;
      small.replaceChildren(icon('list'),h('span',{text:'Шаг '+(i+1)+' из '+total}),' ',h('span',{class:'small-step',text:steps[i][1]}),icon('expand'));
      small.setAttribute('aria-label',label.replace(' · ',' ')+'. Все шаги занятия');
      prev.replaceChildren(icon('left'),p?p[1]:'Занятия');
      prev.href=p?'#'+p[0]:QB.destination('../index.html#map');
      next.replaceChildren(n?n[1]:nm?'Занятие '+nm.n:'К занятиям',icon('arrow'));
      next.hidden=key==='sum';
      next.href=n?'#'+n[0]:QB.destination(nm?nm.id+'.html#hook':'../index.html#map');
      const placeholder=()=>{
        for(const [k] of steps)screens[k].hidden=true;
        loading.hidden=false;
        refresh();
        if(!first)window.scrollTo({top:0,behavior:'instant'});
      };
      const task=prepare(key);
      if(task){
        stage.setAttribute('aria-busy','true');
        const message=()=>{if(ticket===revision){
          placeholder();loading.textContent='Открываем шаг «'+steps[i][1]+'»…';
        }};
        const wait=setTimeout(message,first?75:175);
        if(first)refresh();
        try{await task;}
        catch(error){
          if(ticket!==revision)return;
          placeholder();
          loading.replaceChildren(h('p',{text:'Не удалось открыть шаг «'+steps[i][1]+'». Проверьте соединение и повторите попытку.'}),
            button('Повторить',go,'repeat','btn pri'));
          loading.querySelector('button').focus();
          return;
        }finally{
          clearTimeout(wait);
          if(ticket===revision)stage.removeAttribute('aria-busy');
        }
        if(ticket!==revision)return;
        loading.hidden=true;
      }
      if(target) st.question=m.quiz.indexOf(target);
      build(key);
      for(const [k] of steps) screens[k].hidden=k!==key;
      if(key==='hook' && m.hook.predict.o[st.predict?.first]!=null) mark(key);
      if(key==='sum') mark(key);
      st.resume=key;
      if(instances[key]._refresh) instances[key]._refresh(target?.id);
      QB.store.all().last={m:id,s:key,at:Date.now()};QB.store.save();
      refresh();
      if(!first) {
        stage.focus({preventScroll:true});
        window.scrollTo({top:0,behavior:'instant'});
      }
      document.dispatchEvent(new CustomEvent('qb:step',{detail:key}));
      if(target) {
        const node=document.getElementById(hash);
        if(node && node.getBoundingClientRect().top>window.innerHeight*.6) node.scrollIntoView({block:'start',behavior:'instant'});
      }
    }
    window.addEventListener('hashchange',go);
    go();
  };
})();
