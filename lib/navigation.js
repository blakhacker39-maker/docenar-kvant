/* Общая навигация и поиск. Все ссылки работают и в папке без сервера. */
(function (Q) {
  'use strict';
  const {h, base} = Q;
  const href = name => base + name + '.html';
  const home = href('index');
  const paths = {
    search: 'M20.5 20.5l-4.8-4.8 M18 10.6a7.4 7.4 0 1 1-14.8 0 7.4 7.4 0 1 1 14.8 0Z',
    menu: 'M3 6h18M3 12h18M3 18h18',
    cross: 'M5 5l14 14M5 19L19 5',
    arrow: 'M4 12h16m-7-7 7 7-7 7',
    left: 'M20 12H4m7 7-7-7 7-7',
    open: 'M5 19 19 5M8 5h11v11',
    down: 'M12 4v16m7-7-7 7-7-7',
    caret: 'm9 5 7 7-7 7',
    expand: 'm5 9 7 7 7-7',
    mark: 'M7 3h10a1 1 0 0 1 1 1v17l-6-4-6 4V4a1 1 0 0 1 1-1Z',
    lab: 'M8 3h8m-6.7.5V10L3 19q-.6 2 2 2h14q2.6 0 2-2l-6.3-9V3.5M7 14.5q3-2 5 0t5 0',
    list: 'M9 5h12M9 12h12M9 19h12M3 5h.6M3 12h.6M3 19h.6',
    book: 'M3 4q5-1 9 2 4-3 9-2v15q-5-1-9 2-4-3-9-2ZM12 6v15',
    help: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM9.7 9a2.35 2.35 0 1 1 3.6 2c-1 .7-1.3 1.2-1.3 2.2M12 16h.01',
    time: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2',
    check: 'M4 12.5 9.5 18 20 6',
    school: 'M2 9 12 4l10 5-10 5L2 9Zm4 3v4q6 5 12 0v-4M22 9v7',
    pie: 'M10 3a9 9 0 1 0 11 11H10ZM14 3a8 8 0 0 1 7 7h-7Z',
    user: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21q0-7 8-7t8 7',
    view: 'M2 4h20v13H2Zm10 13v4m-4 0h8',
    print: 'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6Zm11-3h1',
    key: 'M12 6a5 5 0 1 0 0 6h2v3h4v-3h3V6ZM6 9h.01',
    save: 'M12 3v11m-5-5 5 5 5-5M4 15v5h16v-5',
    restore: 'M12 15V4m-5 5 5-5 5 5M4 15v5h16v-5',
    repeat: 'M3 5v6h6M3 11a9 9 0 1 1 1.7 6',
    share: 'm10 14 4-4m-2-3 2-2a4 4 0 1 1 6 6l-3 3m-5 3-2 2a4 4 0 1 1-6-6l3-3',
    play: 'M7 4l13 8-13 8Z',
    pause: 'M8 5v14M16 5v14',
    zoom: 'M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6',
    note: 'M5 3h14v18H5ZM9 8h6m-6 4h6m-6 4h3'
  };
  Q.icon = (name, cls) => h('span', {class:'ico '+(cls || ''),'aria-hidden':'true',
    raw:`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`});
  const {icon} = Q;
  Q.link = (url, title, ico, cls='') => h('a', {class:cls,href:url},[ico && icon(ico),title]);
  Q.button = (label, fn, ico, cls='btn') => h('button', {type:'button',class:cls,onclick:fn},[ico && icon(ico),label]);
  const {button, link} = Q;
  // Автономный комплект одинаков для всех и не содержит данных журнала.
  Q.offlineLink=(menu=false)=>{
    if(window.KV_FILE||Q.board)return null;
    const file='DOCENAR-KVANT.html';
    const a=Q.link(Q.base+'downloads/'+file,menu?'Скачать для работы без сети':'Скачать «Квант» одним файлом','save',menu?'nav-item':'btn offline-btn');
    a.setAttribute('download',file);return a;
  };
  Q.libraryLink=(menu=false)=>{
    if(window.KV_FILE||Q.board)return null;
    return link(href('about')+'#files','Материалы PDF','note',menu?'nav-item':'link-btn noprint');
  };
  const OS = () => h('a', {class:'os-link',href:'https://docenar-os.ilya-physics.workers.dev/posobie',target:'_blank',rel:'noopener noreferrer',
    'aria-label':'Пособие DOCENAR OS, открыть в новой вкладке'},['Пособие DOCENAR OS',icon('open')]);
  let toastTimer;
  Q.toast = text => {
    const t = document.querySelector('.toast') || h('div',{role:'status',class:'toast'});
    t.textContent = text;
    document.body.appendChild(t);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.remove(), 3400);
  };

  // A modal keeps keyboard focus on the active task, including on small screens.
  let dismiss = null;
  const updateOnReturn = () => { if (!Q.base && Q.store.ok) location.reload(); };
  Q.dialog = function(title, body, kind = '') {
    if (dismiss) dismiss();
    const opener = document.activeElement;
    const closeButton = h('button',{type:'button',class:'icon-button','aria-label':'Закрыть',onclick:close},icon('cross'));
    const dialog = h('dialog', {class:'dlg '+kind,'aria-labelledby':'dlg-heading'}, [
      h('div',{class:'modal-heading'},[h('h2',{text:title,id:'dlg-heading'}),closeButton]),
      h('div',{class:'modal-body'},body)]);
    function close() {
      if (!dialog.isConnected) return;
      dismiss = null;
      if (dialog.open && dialog.close) dialog.close();
      dialog.remove();
      document.body.classList.remove('in-dialog');
      document.removeEventListener('keydown', keys, true);
      if (opener && opener.isConnected) opener.focus({preventScroll:true});
    }
    function keys(e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
      if (e.key !== 'Tab') return;
      const items = [...dialog.querySelectorAll('a[href],button,input,select,textarea,summary,[tabindex]')].filter(el => !el.disabled && el.tabIndex >= 0 && el.getClientRects().length);
      const first = items[0], last = items.at(-1);
      if (!dialog.contains(document.activeElement) || (e.shiftKey && document.activeElement === first) || (!e.shiftKey && document.activeElement === last)) {
        e.preventDefault(); (e.shiftKey ? last : first).focus();
      }
    }
    dialog.addEventListener('click', e => {
      if (e.target === dialog) {
        const r = dialog.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
      }
      if (e.target.closest('a[href]')) close();
    });
    dialog.addEventListener('cancel', close);
    document.body.appendChild(dialog);
    document.body.classList.add('in-dialog');
    document.addEventListener('keydown', keys, true);
    if (dialog.showModal) dialog.showModal(); else dialog.setAttribute('open','');
    dismiss = close;
    (dialog.querySelector('input[type=search]') || closeButton).focus({preventScroll:true});
    return close;
  };

  const kindName = {m:'Занятие',g:'Словарь',f:'Формула',t:'Теория',q:'Задание',l:'Модель'};
  function plain(s) {
    return Q.P.norm(String(s || '').replace(/<[^>]+>/g,'').replace(/[_$(){}^]/g,'')
      .replace(/[νϑ]/g,'v').replace(/λ/g,'лямбда').replace(/[=·×*/]/g,' '));
  }
  const moduleUrl = (m, step) => href('modules/'+m.id) + (step ? '#' + step : '');
  Q.moduleUrl = moduleUrl;
  // Предметный указатель и формулы нужны только при поиске.
  // Открываем поле сразу, даже если страницы читаются с медленного носителя.
  let request;
  const searchData=()=>{
    if(Q.INDEX)return Promise.resolve(Q.INDEX);
    if(!request)request=new Promise((resolve,reject)=>{
      const file=h('script',{src:base+'lib/search.js'});
      file.onload=()=>Array.isArray(Q.INDEX)?resolve(Q.INDEX):reject();
      file.onerror=()=>reject();
      document.head.append(file);
    }).catch(err=>{request=null;throw err;});
    return request;
  };
  let indexed;
  Q.search = function(query) {
    if(!Q.INDEX)return [];
    const q=plain(query);
    if(!q)return [];
    const words=q.split(' '),hits=[],compact=q.replaceAll(' ','');
    const n=Number(q.match(/^(?:(?:занятие|урок|№) *)?(\d{1,2})$/)?.[1]);
    indexed ||= Q.INDEX.map(row=>{
      const m=Q.TOC.byId[row.m];
      const label=plain(row.t),lesson=row.k==='m',topic=lesson?plain(m.subject):'';
      const corpus=label+' '+plain(row.d)+(lesson?' '+plain(m.program.split(' · ').pop()):'');
      return {row,m,lesson,topic,corpus,label,formula:row.k==='f'?corpus.replaceAll(' ',''):''};
    });
    for(const entry of indexed){
      const {row,m,lesson,topic,corpus,label}=entry;
      const exact=lesson && (n===m.n||topic===q);
      const formula=compact.length>=2&&entry.formula.includes(compact);
      if(!exact&&!formula&&!words.every(word=>corpus.includes(word)))continue;
      let score=exact?150:label===q?100:formula?80:lesson&&topic.includes(q)?74:label.startsWith(q)?60:label.includes(q)?45:0;
      score+=({m:30,g:15,l:10,t:9,f:8,q:4})[row.k]||0;
      hits.push({score,row});
    }
    return hits.sort((a,b)=>b.score-a.score).map(h=>h.row);
  };
  function searchDialog(glossary) {
    const box = h('div',{class:'find',role:'search'});
    const count = h('div',{class:'find-count',role:'status'});
    const list = h('div',{class:'found'});
    const input = h('input',{type:'search',autocomplete:'off',placeholder:glossary?'Введите термин':'Тема, формула или номер занятия','aria-label':glossary?'Фильтр по словарю':'Поиск по ресурсу'});
    let dict=null;
    const scope = h('div',{class:'chips'});
    let filter = '';
    const draw = () => {
      if(!dict)return;
      const has = !!plain(input.value), results = has ? Q.search(input.value) : glossary ? dict : Q.INDEX.filter(r=>r.k === 'm');
      const rows = results.filter(r=>glossary ? r.k==='g' : !filter || filter===r.k);
      count.textContent = rows.length ? !has && !glossary && !filter ? 'Все занятия' : 'Найдено · '+rows.length : 'Совпадений нет';
      list.replaceChildren();
      if (!rows.length) list.append(h('p',{text:'Попробуйте другое слово или его часть. Например, «фотон» или «полураспад».'}));
      rows.forEach(r => {
        const m = Q.TOC.byId[r.m];
        const a = link(moduleUrl(m,r.s || 'hook'),'',null,'find-item');
        a.append(h('span',{},[
          h('small',{text:kindName[r.k]+' · '+m.n+(r.k==='m'?'':'. '+m.title)}),
          h('b',{html:r.t}),
          r.d && h('span',{html:r.d})
        ]),icon('caret'));
        list.appendChild(a);
      });
      scope.hidden = !has;
      for (const node of scope.children) node.setAttribute('aria-pressed',String(filter===node.dataset.kind));
    };
    if (!glossary) {
      for (const [k,v] of Object.entries({'':'Всё',m:'Занятия',l:'Модели',f:'Формулы',g:'Термины',q:'Задания',t:'Теория'})) {
        const btn = button(v,()=>{filter=k;draw();},null,'chip');btn.dataset.kind=k;scope.append(btn);
      }
    }
    input.addEventListener('input',()=>{ filter='';draw(); });
    box.addEventListener('keydown',e=>{
      const links = [...list.querySelectorAll('a')], i = links.indexOf(e.target);
      if (e.key==='Enter' && e.target===input && links.length) { e.preventDefault(); links[0].click(); }
      if (e.key==='ArrowDown' || e.key==='ArrowUp') {
        e.preventDefault();
        const next = e.key==='ArrowDown' ? i+1 : i-1;
        (links[next] || input).focus();
      }
    });
    box.append(h('div',{class:'find-field'},[icon('search'),input]),scope,count,list);
    Q.dialog(glossary?'Словарь':'Найти в «Кванте»',box,'find-dialog');
    function prepare(){
      count.textContent='Загружаем указатель…';
      scope.hidden=true;list.replaceChildren();
      searchData().then(rows=>{
        if(!box.isConnected)return;
        dict=glossary?rows.filter(r=>r.k==='g').sort((a,b)=>a.t.localeCompare(b.t,'ru')):[];
        draw();
      }).catch(()=>{
        count.textContent='Не удалось открыть указатель.';
        list.append(button('Повторить',prepare,'repeat'),link(home+'#map','Все занятия','list','btn'));
      });
    }
    prepare();
  }
  Q.openGlossary = () => searchDialog(true);
  Q.find = () => searchDialog(false);

  Q.unit = (n, forms) => n+' '+forms[n%100>=11 && n%100<=14 ? 2 : n%10===1 ? 0 : [2,3,4].includes(n%10) ? 1 : 2];
  Q.resume = function(m,data=Q.store.all()) {
    const {mods,last} = data;
    return mods[m.id]?.resume || (last?.m===m.id && last.s) || 'hook';
  };
  Q.bookmark = function(m) {
    const b = button('',()=>{
      const marks = Q.store.all().bm, k = marks.indexOf(m.id);
      if (k<0) marks.push(m.id); else marks.splice(k,1);
      Q.store.save();
      document.querySelectorAll('[data-bookmark]').forEach(a=>a.dispatchEvent(new Event('qb:refresh')));
      document.dispatchEvent(new Event('qb:bookmarks'));
      Q.toast(k<0?'Занятие добавлено в закладки':'Закладка удалена');
    },'mark','btn mark-btn');
    const draw = () => {
      const active = Q.store.all().bm.includes(m.id);
      b.setAttribute('aria-pressed',String(active));
      b.setAttribute('aria-label',active ? 'Убрать занятие из закладок' : 'Добавить занятие в закладки');
      b.title = b.getAttribute('aria-label');
    };
    b.dataset.bookmark=m.id;
    b.addEventListener('qb:refresh',draw);
    draw();b.hidden=Q.board;return b;
  };

  Q.openData = function() {
    if(Q.board){
      Q.dialog('Показ для класса',h('div',{},[
        h('p',{text:'Личные записи скрыты. Ответы в этом режиме остаются на открытой странице и исчезнут после её обновления.'}),
        h('p',{text:'Чтобы вернуться к своим занятиям, нажмите «Завершить показ».'})
      ]));
      return;
    }
    const d = Q.store.current(), modules = Q.TOC.list.filter(m=>d.mods[m.id] || d.bm.includes(m.id));
    const done = modules.filter(m => Q.progress(m.id,d) === 1).length;
    const list = h('div',{class:'progress-list'});
    const steps = modules.reduce((n,m)=>n + Math.round(Q.progress(m.id,d)*7),0);
    const summary = h('div',{class:'progress-summary'},[
      ['Занятия',done+' / 22'],['Шаги',steps+' / 154'],['Закладки',d.bm.length]
    ].map(([s,n])=>h('div',{},[h('b',{text:n}),h('span',{text:s})])));
    if (modules.length===0) list.append(h('p',{text:'Здесь появятся начатые занятия и закладки.'}), link(moduleUrl(Q.TOC.list[0],'hook'),'Начать первое занятие','arrow'));
    modules.forEach(m=>{
      const current = Q.resume(m,d);
      const label = Q.STEPS.find(s=>s[0]===current)?.[1];
      const result = Math.round(Q.progress(m.id,d)*7);
      const questions = Object.values(d.mods[m.id]?.quiz || {}).filter(r=>r.first!==null);
      const first = questions.filter(r=>r.first).length;
      const worked = questions.filter(r=>r.ok).length;
      const stats = questions.length ? ` · Верно сразу ${first} из ${questions.length}, сейчас ${worked}` : '';
      list.append(h('a',{class:'progress-link',href:moduleUrl(m,current)},[
        h('span',{},[h('b',{text:m.n+'. '+m.title}),h('small',{text:(result===7?'Пройдено':label)+' · '+result+'/7'+stats})]),
        d.bm.includes(m.id) ? h('span',{'aria-label':'В закладках'},icon('mark')) : null,icon('caret')
      ]));
    });
    const notice = h('p',{class:'feedback',role:'status'});
    const file = h('input',{type:'file',hidden:true,accept:'.json,application/json',async onchange(){
      const f = file.files[0]; if (!f) return;
      file.value = '';
      try {
        if (f.size>8*1024*1024) throw Error('Файл слишком велик. Максимальный размер 8 МБ.');
        const text = await f.text(), data = Q.store.read(text);
        if (!confirm('В файле '+Q.unit(Object.keys(data.mods).length,['занятие','занятия','занятий'])+
          '. Заменить им ответы, закладки и настройки в этом браузере? Это действие нельзя отменить.')) return;
        Q.store.import(text);location.replace(Q.destination(home));
      } catch (e) { notice.textContent = e instanceof SyntaxError ? 'Не удалось прочитать файл. Выберите сохранённый файл «Кванта» в формате JSON.' : e.message; }
    }});
    Q.dialog('Мой прогресс', h('div',{},[
      summary, list,
      h('h3',{text:'Перенос на другое устройство'}),
      h('p',{class:'micro',text: Q.store.ok
        ? 'Ответы хранятся в этом браузере. Скачайте их, затем откройте файл в «Кванте» на другом устройстве. В файл входят тексты ответов, проверьте их перед отправкой.'
        : 'Браузер запретил сохранение. Скачайте ответы до перехода на другую страницу.'}),
      h('div',{class:'row'},[button('Скачать прогресс',Q.store.export,'save','btn pri'),button('Открыть файл',()=>file.click(),'restore'),file]),
      notice,
      button('Удалить данные в этом браузере',()=>{
        if (confirm('Удалить все ответы, настройки и закладки «Кванта» в этом браузере? Действие нельзя отменить.')) {
          if (Q.store.wipe()) location.replace(Q.destination(home)); else notice.textContent='Браузер отказал в доступе к хранилищу.';
        }
      },null,'link-btn danger')
    ]));
  };

  Q.MARK = '<svg viewBox="40 26 176 204" aria-hidden="true"><path fill="currentColor" d="M54 40H114A88 88 0 0 1 147.68 46.7L136.96 72.57A60 60 0 0 0 114 68H82V188H114A60 60 0 0 0 169.43 105.04L195.3 94.32A88 88 0 0 1 114 216H54Z"/><circle fill="var(--teal)" cx="166.33" cy="75.67" r="16"/></svg>';
  Q.brand = () => h('a', {class:'brand',href:home,'aria-label':'DOCENAR Квант, на главную'}, [
    h('i',{raw:Q.MARK}),h('span',{text:'DOCENAR'}),' ',h('strong',{text:'Квант'})
  ]);

  function menu() {
    function toggle(key,label,ico,warning) {
      const b = button(label,()=>{
        const v = !Q.store.all().prefs[key];
        if (v && warning && !confirm(warning)) return;
        Q.pref(key,v); b.setAttribute('aria-pressed',String(v));
      },ico,'nav-item');
      b.setAttribute('aria-pressed',String(!!Q.store.all().prefs[key]));
      b.append(h('span',{class:'switch','aria-hidden':'true'}));
      return b;
    }
    const section = (name,kids)=>h('div',{class:'nav-group'},[name?h('h3',{text:name}):null,...kids]);
    Q.dialog('Меню', h('nav',{'aria-label':'Все разделы'},[
      section('',[
        link(home+'#map','Оглавление','list','nav-item'),
        button(Q.board?'О показе':'Мой прогресс',Q.openData,'pie','nav-item'),
        button('Словарь',Q.openGlossary,'book','nav-item'),
        link(href('teacher'),'Преподавателю','school','nav-item'),
        link(href('about'),'О проекте','user','nav-item'),
        link(href('gallery'),'Галерея моделей','view','nav-item'),
        link(home+'#help','Как пользоваться','help','nav-item'),Q.libraryLink(true),Q.offlineLink(true)
      ]),
      section('Показ и печать',[
        toggle('proj','Крупно для доски','view'),
        toggle('acad','Скрыть награды','mark'),
        !Q.board&&toggle('teach','Показать ключи','key','Открыть ответы и методические комментарии? Ключи будут видны на этом экране, в том числе при показе группе.'),
        button('Распечатать',()=>{dismiss(); (Q.printAll || (()=>window.print()))();},'print','nav-item')
      ]),
      OS()
    ]),'menu-dialog');
  }

  Q.topbar = function() {
    Q.applyPrefs();
    const menuBtn = button('Меню',menu,'menu','icon-text menu-btn');
    const find = button('Поиск',Q.find,'search','icon-text find-trigger');
    find.setAttribute('aria-label','Поиск по ресурсу');
    find.append(h('kbd',{text:'/'}));
    const data = button(Q.board?'О показе':'Мой прогресс',Q.openData,'pie','icon-text progress-trigger');
    for (const b of [find,data,menuBtn]) {
      b.setAttribute('aria-haspopup','dialog');
      const text = [...b.childNodes].find(n=>n.nodeType===3);
      if (text) {
        b.title=text.data;
        if (!b.getAttribute('aria-label')) b.setAttribute('aria-label',text.data);
        text.replaceWith(h('span',{class:'nav-label',text:text.data}));
      }
    }
    const nav = h('nav',{class:'main-nav','aria-label':'Основные разделы'},[
      link(home+'#map','Занятия'),
      link(href('teacher'),'Преподавателю'),
      link(href('about'),'О проекте')
    ]);
    if(Q.board)document.documentElement.classList.add('board');
    const top = h('header',{class:'top'},h('div',{class:'top-in'},[
      h('a',{class:'skip',href:'#main',text:'К содержанию',onclick(event){
        const target=document.getElementById('main')||document.querySelector('main');
        if(!target)return;
        event.preventDefault();
        if(!target.hasAttribute('tabindex'))target.tabIndex=-1;
        target.focus({preventScroll:true});
        target.scrollIntoView({block:'start',behavior:'instant'});
      }}),Q.brand(),nav,
      h('div',{class:'nav-actions'},[find,data,menuBtn])
    ]));
    const current = nav.querySelectorAll('a');
    const path = window.KV_FILE?.page || location.pathname.split('/').pop();
    if (Q.base || location.hash==='#map') current[0].setAttribute('aria-current','page');
    if (path==='teacher.html' || path==='pilot.html') current[1].setAttribute('aria-current','page');
    if (path==='about.html') current[2].setAttribute('aria-current','page');
    document.body.prepend(top);
    const marker = h('div',{class:'mode-flag',role:'status'});
    top.appendChild(marker);
    function flag() {
      const p = Q.store.all().prefs;
      marker.hidden = !Q.board && !p.teach && !p.proj;
      marker.replaceChildren();
      if(Q.board){
        const exit=link('#','Завершить показ','cross','link-btn board-exit');
        exit.href=Q.destination(href('teacher')+'#'+(Q.active?(Q.brief?'demo-':'')+Q.active:Q.brief?'demos':'plans'),true);
        marker.append(h('span',{class:'board-status',text:'Показ без сохранения'}),exit);
      }
      if (p.teach) marker.append(button('Ключи видны · Скрыть',()=>Q.pref('teach',false),'key','link-btn'));
      if (p.proj && !Q.board) marker.append(button('Крупно · Выйти',()=>Q.pref('proj',false),'view','link-btn'));
      if(!window.ResizeObserver)document.documentElement.style.setProperty('--bar',top.offsetHeight+'px');
    }
    flag();
    document.addEventListener('qb:prefs',flag);
    if (window.ResizeObserver) new ResizeObserver(([entry])=>{
      const size=entry.borderBoxSize?.[0]?.blockSize??entry.target.offsetHeight;
      document.documentElement.style.setProperty('--bar',Math.ceil(size)+'px');
    }).observe(top);
    document.addEventListener('keydown',e=>{
      if (e.defaultPrevented || e.repeat || e.metaKey || e.ctrlKey || e.altKey || dismiss || e.target.closest('input,textarea,select,[contenteditable]')) return;
      if (e.key==='/') {e.preventDefault();find.click();}
    });
    window.addEventListener('pageshow',event=>{
      if (event.persisted) updateOnReturn();
    });
  };
  Q.footer = function() {
    document.body.append(h('footer',{class:'foot'},h('div',{class:'wrap'},[
      Q.brand(),
      h('nav',{'aria-label':'Ссылки в конце страницы'},[
        link(home+'#map','Все занятия'),link(href('teacher'),'Преподавателю'), link(home+'#help','Помощь'),link(href('about')+'#passport','Автор и источники'),OS()
      ])
    ])));
  };
})(window.QB);
