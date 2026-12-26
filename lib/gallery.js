/* На странице одновременно живёт один разбор. Фильтр старых ссылок ?s= сохраняется. */
(function(){
  'use strict';
  const Q=window.QB,{h,link,button,icon}=Q;
  const params=new URLSearchParams(location.search);
  const raw=params.get('s')||params.get('only')||'';
  const filter=new Set(raw.split(',').map(s=>s.trim()).filter(Boolean));
  const matched=Q.TOC.list.filter(m=>filter.has(m.scene)||filter.has(m.id)||filter.has(String(m.n)));
  const topics=matched.length?matched:Q.TOC.list;
  const text=(tag,txt,cls)=>h(tag,{class:cls,text:txt});
  const main=h('main',{class:'gallery',id:'main',tabindex:-1});
  let player,current,part=0;
  Q.topbar();document.body.append(main);Q.footer();
  function catalogue(){
    const listing=h('div',{class:'gallery-catalogue'});
    const bar=h('nav',{class:'chips gallery-filters','aria-label':'Отбор по теме'});
    const shown=Q.TOC.parts.map((p,i)=>topics.some(m=>m.part===i+1)?p:null);
    const grid=h('div',{class:'scene-grid'});
    const filters=[];
    const status=h('p',{class:'sr',role:'status'});
    const cards=topics.map(m=>{
      const scene=Q.steps[m.scene];
      return h('a',{href:'#'+m.id,class:'model-card'},[
        h('div',{class:'model-poster'},[h('img',{src:'assets/atlas/'+m.id+'.webp',loading:m.n<5?'eager':'lazy',width:1000,height:640,alt:''}),icon('play')]),
        h('div',{class:'model-name'},[text('small',m.id.slice(1)+' · '+Q.unit(scene.steps.length,['кадр','кадра','кадров'])),
          text('h2',m.subject)])
      ]);
    });
    function change(n){
      part=n;
      filters.forEach(([key,b])=>b.setAttribute('aria-pressed',String(n===key)));
      cards.forEach((c,i)=>c.hidden=n>0&&topics[i].part!==n);
      status.textContent=Q.unit(cards.filter(c=>!c.hidden).length,['модель','модели','моделей']);
    }
    for(const [i,p] of [{short:'Все'},...shown].entries()){
      if(!p)continue;
      const b=button(p.short,()=>change(i),null,'chip');
      bar.append(b);filters.push([i,b]);
    }
    grid.append(...cards);change(part);
    listing.append(text('h1','Галерея моделей'),text('p','Выберите явление. Останавливайте опыт, меняйте параметры и следите за объяснением по кадрам.','gallery-info'),bar,status,grid);
    if(matched.length)listing.append(link('gallery.html','Все модели','list','link-btn'));
    main.replaceChildren(listing);
  }
  function model(m){
    const index=topics.indexOf(m);
    const nearby=(d,ico,caption)=>{
      const target=topics[index+d],a=target?link('#'+target.id,'',ico,'icon-button'):h('button',{class:'icon-button',disabled:true},icon(ico));
      a.setAttribute('aria-label',caption+(target?'. '+target.subject:''));a.title=a.getAttribute('aria-label');return a;
    };
    const selectors=h('div',{class:'model-tools noprint'},[
      link('#all','Все модели','list','link-btn'),
      h('nav',{'aria-label':'Листать модели'},[
        nearby(-1,'left','Предыдущая модель'),text('span',(index+1)+' из '+topics.length),
        nearby(1,'arrow','Следующая модель')
      ])
    ]);
    const host=h('div',{class:'scene-host'});
    const head=h('div',{class:'gallery-heading'},[
      text('h1',m.subject),link('modules/'+m.id+'.html#lab','К опыту','lab','btn pri noprint')
    ]);
    const end=h('section',{class:'lesson-key card',tabindex:-1},[
      text('h2','Вопрос занятия'),h('p',{html:m.question}),text('h2','Главный вывод'),h('p',{html:Q.conclusions[m.n-1]})
    ]);
    const more=h('div',{class:'more-models noprint'},[
      link('modules/'+m.id+'.html#theory','Теория со схемами','book','btn'),
      link('modules/'+m.id+'.html?board=1#lab','Показать опыт классу','view','link-btn')
    ]);
    main.replaceChildren(selectors,head,host,end,more);
    player=Q.mountSteps(host,m.scene,m.id,null,true);
    if(params.get('lo')==='1')player.which('left');
  }
  function show(){
    if(location.hash==='#main'&&main.childNodes.length){main.focus();return;}
    const hash=location.hash.slice(1);
    const m=topics.find(m=>m.id===hash||m.scene===hash)||(!hash&&matched.length?matched[0]:null);
    const prior=current,first=!main.childNodes.length;
    current=m;player?.dispose();player=null;
    Q.active=m?.id;document.dispatchEvent(new Event('qb:prefs'));
    if(m)model(m);else catalogue();
    document.title=(m?m.subject+' — ':'')+'Галерея моделей — DOCENAR • КВАНТ';
    if(!first){
      const back=!m&&prior&&main.querySelector('a[href="#'+prior.id+'"]');
      if(back){back.focus({preventScroll:true});back.scrollIntoView({block:'center'});}
      else {main.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});}
    }
  }
  window.addEventListener('hashchange',show);
  show();
})();
