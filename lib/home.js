/* На обложке работает та же модель, что и в занятии 1. */
(function(Q) {
  'use strict';
  const {h, icon, button, link, TOC:T} = Q;
  const d=Q.store.all();
  const count=n=>Q.unit(n,['занятие','занятия','занятий']);
  Q.topbar();
  const main=h('main',{id:'main',class:'wrap library'});
  document.body.appendChild(main);

  function opticalBench() {
    const bench=h('section',{class:'optical', 'aria-label':'Опыт со светом'});
    const scene=h('div',{class:'instrument','aria-hidden':'true'});
    const layer=(t,onload)=>{
      const url='assets/images/source-'+t;
      return h('img',{class:'apparatus is-'+t,alt:'',width:1440,height:1080,decoding:'async',
        fetchpriority:t==='violet'?'high':'auto',onload,
        ...(!window.KV_FILE?{sizes:'(max-width:765px) min(90vw,375px), min(48vw,640px)',srcset:url+'-768.webp 768w, '+url+'.webp 1440w'}:{}),src:url+'.webp'});
    };
    const beam=h('div',{class:'photo-beam'});
    // The lens exit and the point on the target are projected in this coordinate
    // system. Raise the paths above the spot at different angles. No barrier
    // crossings on the low-frequency setting.
    const rays = [[397,398,457,152,1.94],[383,400,540,82,2.64],[415,391,619,153,2.44],[399,404,673,204,2.76],[402,394,703,296,2.59]];
    const tracks=rays.map(([x,y,tx,ty,t],i)=>{
      const angle=Math.atan2(ty-y,tx-x)*180/Math.PI, n=Math.hypot(tx-x,ty-y);
      return `<g transform="translate(${x} ${y}) rotate(${angle})">
        <path d="M0 0H${n}" stroke="url(#arc)" stroke-width="1.6" stroke-dasharray="4 7" pathLength="260"/>
        <g style="--fly:${n}px;--time:${t}s;--delay:-${(i%3*.125+.53)*t}s;--frozen:${n*(.70 + .096*(i%3))}px" class="ejected">
          <path d="M-70 0H-9" stroke="url(#tail)" stroke-width="2.3"/>
          <circle r="19" fill="url(#halo)"/><circle r="7.8" stroke="#fff2ba" stroke-width="1.2" fill="url(#particle)"/>
        </g>
      </g>`;
    });
    beam.innerHTML=`<svg viewBox="0 0 800 600" fill="none">
      <defs>
        <linearGradient id="arc" gradientUnits="userSpaceOnUse" x1="0" x2="300"><stop stop-color="#ffd279"/><stop offset="1" stop-color="#ffd279" stop-opacity=".25"/></linearGradient>
        <linearGradient id="tail" gradientUnits="userSpaceOnUse" x1="-70" x2="-9"><stop stop-color="#ffac35" stop-opacity="0"/><stop offset="1" stop-color="#ffdb9d" stop-opacity=".85"/></linearGradient>
        <radialGradient id="particle" cx=".3" cy=".28" r=".78"><stop stop-color="#ffffef"/><stop offset=".36" stop-color="#fff4aa"/><stop offset=".81" stop-color="#ffbf47"/><stop offset="1" stop-color="#e87f26"/></radialGradient>
        <radialGradient id="halo"><stop stop-color="#ffbf39" stop-opacity=".9"/><stop offset="1" stop-color="#ffbf39" stop-opacity="0"/></radialGradient>
        <radialGradient id="spot"><stop stop-color="white"/><stop offset=".3" stop-color="white" stop-opacity=".9"/><stop offset=".6" stop-color="currentColor" stop-opacity=".85"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient>
        <linearGradient id="ray" x1="0" y1="0" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity="0"/><stop offset=".24" stop-color="currentColor" stop-opacity=".75"/><stop offset=".46" stop-color="white" stop-opacity=".83"/><stop offset=".54" stop-color="white" stop-opacity=".83"/><stop offset=".76" stop-color="currentColor" stop-opacity=".75"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient>
      </defs>
      <ellipse cx="400" cy="406" rx="96" ry="43" fill="url(#spot)" opacity=".8"/>
      <g transform="translate(184 170) rotate(46.9)">
        <rect y="-35" width="315" height="70" fill="url(#ray)" opacity=".49"/>
        <rect y="-20" width="315" height="40" fill="url(#ray)" opacity=".8"/>
        <path d="M0 -12 316 -21M0 11 317 18M0 -3 317 -8M0 6 312 9" stroke="white" stroke-opacity=".5" stroke-width="1.3"/>
        <path class="photon" d="M-1 -1 314 0" stroke="white" stroke-width="3" stroke-linecap="round" stroke-dasharray="12 26"/>
        <ellipse rx="35" ry="46" fill="url(#spot)" opacity=".72"/>
      </g>
      <ellipse cx="401" cy="400" rx="54" ry="23" fill="url(#spot)"/>
      <g class="emission">${tracks.join('')}</g>
      </svg>`;
    scene.append(layer('violet'),beam);
    let red;
    function prepareRed(){
      if(red)return;
      red=layer('red',()=>scene.classList.add('red-ready'));
      beam.before(red);
    }
    const read=h('output',{class:'outcome','aria-live':'polite'});
    const label=h('span',{class:'lamp-label',text:'Цвет света'});
    const colors=h('div',{class:'color-keys',role:'group','aria-label':'Длина волны света'});
    const select = nm => {
      if(nm===650)prepareRed();
      const val=Q.P.photo(nm,2.30,40);
      bench.dataset.color=nm===400?'violet':'red';
      bench.dataset.emits=String(val.emits);
      for (const b of colors.children) b.setAttribute('aria-pressed',String(+b.dataset.nm===nm));
      read.replaceChildren(
        h('span',{class:'measurement',text:nm+' нм · '+Q.num(val.Ef,2)+' эВ'}),
        h('strong',{text:val.emits?'Электроны вылетают':'Электроны не вылетают'})
      );
    };
    for (const [nm,title] of [[650,'Красный'],[400,'Фиолетовый']]) {
      const b=button(title,()=>select(nm),null,'light-key');
      b.prepend(h('span',{class:'lens-color','aria-hidden':'true'}));
      if(nm===650)for(const e of ['pointerenter','focus'])b.addEventListener(e,prepareRed,{once:true});
      b.dataset.nm=nm;colors.append(b);
    }
    const pause=button('',()=>setPause(!bench.classList.contains('paused')),null,'freeze');
    function setPause(paused) {
      bench.classList.toggle('paused',paused);
      if(!paused)bench.classList.add('motion-on');
      pause.title=paused?'Включить движение':'Приостановить движение';
      pause.setAttribute('aria-label',pause.title);
      pause.replaceChildren(icon(paused?'play':'pause'));
    }
    setPause(Q.reduced);
    select(400);
    bench.append(scene,read,h('div',{class:'selector'},[label,colors,pause]));
    if(window.IntersectionObserver){
      // Низ панели может остаться видимым у оглавления. Наблюдаем именно за лучом.
      const observer=new IntersectionObserver(([entry])=>{
        bench.classList.toggle('away',!entry.isIntersecting||entry.intersectionRatio<.08);
      },{threshold:[0,.08],rootMargin:'-56px 0px 0px'});
      observer.observe(beam);
    }
    return bench;
  }

  const totalDone=()=>T.list.filter(m=>Q.progress(m.id)===1).length;
  function entryPoint(){
    const last=T.byId[d.last?.m], saved=last && Q.resume(last),done=totalDone();
    const next = done === 22 ? null : last && Q.progress(last.id)===1 && saved==='sum'
      ? T.list.find(m=>m.n>last.n && Q.progress(m.id)<1) || T.list.find(m=>Q.progress(m.id)<1) : last;
    const cta = next || T.list[0];
    const entry=link(Q.moduleUrl(cta,Q.resume(cta)),done===22?'Повторить первое занятие':!last?'Начать занятие':next===last?'Продолжить':'Дальше · '+next.n,null,'btn begin');
    entry.append(icon('arrow'));
    const blurb=h('p',{class:'blurb',text:!last?'Выберите цвет света. Удастся ли выбить электроны из металла?':done===22?'Все занятия пройдены. В журнале можно найти ответы и вернуться к сложным задачам.':
          'Занятие '+cta.n+' · '+cta.subject+' · '+Q.STEPS.find(s=>s[0]===Q.resume(cta))[1]});
    const actions=h('div',{class:'hero-actions'},[entry,done===22?button('Мой прогресс',Q.openData,'pie','to-catalog'):link('#map','Все занятия','list','to-catalog')]);
    return [blurb,actions];
  }
  const intro=h('section',{class:'hero','aria-labelledby':'cover-title'},[
    h('div',{class:'intro'},[
      h('div',{class:'kicker-light'},[h('span',{text:'Квантовая физика'}),h('i'), '11 класс']),
      h('h1',{id:'cover-title',raw:'От света<br>к устройству<br><em>материи</em>'}),
      ...entryPoint()
    ]),
    opticalBench()
  ]);
  main.append(intro);

  // The catalogue uses familiar subject names. Each row also keeps the author's
  // question and a direct route to the interactive model.
  const map=h('section',{id:'map','aria-label':'Оглавление'});
  const help=link('#help','Как пользоваться','help','link-btn');
  const counter=h('small');
  map.append(h('div',{class:'map-title'},[
    h('h2',{},['Занятия',counter]),help
  ]));
  const parts=h('div',{class:'parts',role:'group','aria-label':'Выберите раздел'});
  const badges=h('div',{class:'chips catalog-views',role:'group','aria-label':'Фильтр по прогрессу'});
  const grid=h('div',{class:'lessons',id:'lessons'});
  const catalogInfo=h('p',{class:'sr',role:'status'});
  const colors = ['sky','grape','sun','sea'];
  const allParts=T.parts.map((p,i)=>T.list.filter(m=>m.part===i+1));
  const selected = location.hash.match(/^#part-([1-4])$/);
  let part = selected?+selected[1]:T.byId[d.last?.m]?.part||1;
  let filter = 'part';
  const render=()=>{
    const done=totalDone();counter.textContent=done?done+' / 22':'22';
    const items = filter==='saved' ? T.list.filter(m=>d.bm.includes(m.id)) :
      filter==='started' ? T.list.filter(m=>d.mods[m.id] && Q.progress(m.id)<1) :
      filter==='all' ? T.list : allParts[part-1];
    [...parts.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(filter==='part' && part===i+1)));
    for (const b of badges.children) b.setAttribute('aria-pressed',String(filter===b.dataset.filter));
    grid.replaceChildren();
    catalogInfo.textContent = (filter==='part'?T.parts[part-1].title+' · ':'')+count(items.length);
    for (const m of items) {
      const completed = Math.round(7*Q.progress(m.id));
      const title = h('h3',{text:m.subject});
      const left = h('span',{class:'list-n',text:String(m.n).padStart(2,'0')});
      const info = h('div',{class:'list-desc'},[title,h('span',{text:m.title})]);
      const state = h('span',{class:'list-info'},[...(completed===7?[icon('check'),'Пройдено']:completed?[icon('pie'),completed+' из 7']: [icon('time'),'45 мин'])]);
      const open = h('a',{class:'list-main',href:Q.moduleUrl(m,Q.resume(m))},[left,info,state]);
      const lab=link(Q.moduleUrl(m,'lab'),'Модель','lab','lab-link');
      lab.setAttribute('aria-label','Открыть модель · '+m.subject);
      grid.append(h('article',{class:'list-row'+(completed?' started':'')},[open,lab,Q.bookmark(m),icon('caret','row-end')]));
    }
    if (!items.length) grid.append(h('p',{class:'empty-list',text:filter==='saved'?
      'Нажмите знак закладки справа от занятия, чтобы сохранить его здесь.':'Здесь будут занятия, которые вы начали проходить.'}));
  };
  T.parts.forEach((p,i)=>{
    const ms=allParts[i], start=ms[0].n, end=ms.at(-1).n;
    const image='assets/images/topic-'+(i+1);
    const b=h('button',{type:'button',class:'part '+colors[i], 'aria-controls':'lessons', onclick(){
      part=i+1;filter='part';render();
      if (location.protocol!=='file:') history.replaceState(null,'','#part-'+part);
      if (innerWidth<770 || this.getBoundingClientRect().top>innerHeight*.63) map.scrollIntoView({block:'start'});
    }},[
      h('span',{class:'part-image','aria-hidden':'true'},h('img',{decoding:'async',fetchpriority:'low',...(!window.KV_FILE?{srcset:image+'-sm.webp 1x, '+image+'.webp 2x'}:{}),src:image+'.webp',width:240,height:204,alt:''})),
      h('span',{class:'part-kicker',text:'Занятия '+start+'–'+end}),h('strong',{text:p.short}),icon('check','part-tick')]);
    parts.append(b);
  });
  for(const [k,v,ico] of [['part','Раздел','list'],['all','Все',''],['started','Начатые','pie'],['saved','Закладки','mark']]) {
    const b=button(v,()=>{filter=k;render();},ico||null,'chip');
    b.dataset.filter=k;badges.appendChild(b);
  }
  render();
  map.append(parts,badges,catalogInfo,grid);
  main.appendChild(map);
  document.addEventListener('qb:bookmarks',()=>{
    summary=signature();
    if (filter==='saved') { render(); badges.querySelector('[aria-pressed=true]').focus({preventScroll:true}); }
  });

  const journal=h('section',{class:'story notebook'});
  main.append(journal);
  function updateJournal(){
    const wins = Object.keys(Q.BADGES).map(key=>{
      const n=T.list.filter(m=>d.mods[m.id]?.badges?.[key]).length;
      return n?h('div',{class:'journal-line'},[h('b',{text:'×'+n}),h('span',{},[Q.BADGES[key][0],h('small',{text:Q.BADGES[key][1]})])]):null;
    }).filter(Boolean);
    journal.hidden=!wins.length;
    if(wins.length)journal.replaceChildren(
      h('h2',{text:'Журнал исследователя'}),...wins,button('Мой прогресс',Q.openData,'pie','link-btn')
    );
  }
  updateJournal();
  let summary=signature();
  function signature(){
    return [d.last?.m,d.last?.s,...d.bm,...T.list.map(m=>{
      const mod=d.mods[m.id];
      return mod?[mod.resume,Q.progress(m.id),Object.keys(mod.badges).length].join('/'):'';
    })].join('|');
  }
  document.addEventListener('qb:synced',()=>{
    const change=signature();if(change===summary)return;
    summary=change;
    const focused=document.activeElement;
    const [copy,actions]=entryPoint();
    const current=intro.querySelector('.hero-actions');
    const target=current.contains(focused)?[...current.children].indexOf(focused):-1;
    intro.querySelector('.blurb').replaceWith(copy);
    current.replaceWith(actions);
    if(target>=0)actions.children[target]?.focus({preventScroll:true});
    if(!grid.contains(focused))render();
    if(!journal.contains(focused))updateJournal();
  });
  const qa = (id,title,content) => h('details',{id,class:'topic-group'},[
    h('summary',{text:title}),h('div',{class:'book-method'},content)
  ]);
  const docs=h('section',{class:'guide','aria-label':'О пособии'});
  const faq=qa('help','Как пользоваться «Квантом»',[
    h('div',{class:'user-instructions'},[
      h('div',{},[
        h('h3',{text:'Самостоятельно'}),
        h('p',{text:'Выберите занятие и сохраните прогноз. Ошибиться можно. В исследовании измените одно условие и сравните, как изменилась модель. Вернитесь к прогнозу и проверьте свою догадку.'}),
        h('p',{text:'В проверке учитывается первая попытка. Если ошиблись, прочитайте подсказку и попробуйте снова. В новой задаче сравните своё объяснение с образцом и поставьте себе оценку.'}),
        link(Q.moduleUrl(T.list[0],'hook'),'К первому вопросу','arrow','link-btn')
      ]),
      h('div',{},[
        h('h3',{text:'На занятии'}),
        h('p',{text:'Кнопка «Модель» в оглавлении открывает опыт без вводных шагов. Для демонстрации на большом экране в плане занятия нажмите «Показать классу». Личные записи и ключи останутся скрыты.'}),
        h('p',{text:'На странице преподавателя выберите сценарий, распечатайте задания или отправьте группе ссылку на конкретный шаг.'}),
        link('teacher.html#demo','Показать фотоэффект за 10 минут','school','link-btn')
      ])
    ]),
    h('p',{class:'storage-note',text:'Регистрация не нужна. Закладки, ответы и пройденные шаги доступны в этом браузере. Для переноса используйте «Меню» → «Мой прогресс». Сохраните файл перед очисткой данных браузера.'}),
    h('div',{class:'guide-files'},[Q.offlineLink(),Q.libraryLink(),
      !window.KV_FILE&&!Q.board&&link('about.html#video','Видео о ресурсе · 2:24','play','link-btn noprint')])
  ]);
  const program=qa('program','Цель, задачи и учебная программа',[
    h('h3',{id:'about',text:'Цель и задачи'}),
    h('p',{text:'Ресурс дополняет учебники физики для XI класса. Цель занятий — научиться объяснять квантовые явления с опорой на наблюдения и расчёты.'}),
    h('ul',{},['Предсказывать результат опыта и проверять его на модели.','Выделять величины, от которых зависит результат.','Применять вывод в новой ситуации и обосновывать решение.'].map(t=>h('li',{text:t}))),
    h('h3',{id:'structure',text:'Семь шагов занятия'}),
    h('ol',{class:'stepmap'},Q.STEPS.map(([k,title,step,action])=>h('li',{},[link('modules/m01.html#'+k,title),h('span',{text:action})]))),
    h('h3',{text:'Распределение часов'}),
    h('p',{},[link('teacher.html#map','Учебная программа по физике для X–XI классов (базовый уровень)'),
      ' утверждена постановлением Министерства образования Республики Беларусь от 29.07.2025 № 132. В «Кванте» представлены темы 5–8 программы XI класса. Деление на занятия авторское.']),
    h('table',{class:'t'},[
      h('thead',{},h('tr',{},[h('th',{scope:'col',text:'Тема программы'}),h('th',{scope:'col',text:'Часы'})])),
      h('tbody',{},T.parts.map((p,i)=>h('tr',{},[h('td',{},link('#part-'+(i+1),p.title)),h('td',{text:p.hours})]))),
      h('tfoot',{},h('tr',{},[h('th',{scope:'row',text:'Всего'}),h('td',{text:T.parts.reduce((n,p)=>n+p.hours,0)})]))
    ]),link('teacher.html','Материалы для преподавателя','school','link-btn')
  ]);
  docs.append(faq,program);
  main.append(docs,h('aside',{class:'signature'},[
    h('div',{},[link('about.html','Слепенчук Илья Олегович'),h('p',{text:'Преподаватель физики · Гомельский государственный автомеханический колледж'})]),
    link('about.html','О проекте','open','link-btn')
  ]));
  function jump() {
    const fragment=location.hash.slice(1);
    const choice=fragment.match(/^part-([1-4])$/);
    if (choice) {part=+choice[1];filter='part';render();}
    if (['about','structure','program'].includes(fragment)) program.open=true;
    if (fragment==='help') faq.open=true;
    const target=choice?map:document.getElementById(fragment);
    if(target)target.scrollIntoView({block:'start',behavior:'instant'});
  }
  window.addEventListener('hashchange',jump);
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href]');
    if(a && a.hash && a.hash===location.hash && a.pathname===location.pathname) jump();
  });
  Q.footer();
  if(location.hash) jump();
})(window.QB);
