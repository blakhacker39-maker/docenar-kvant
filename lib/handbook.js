/* Общий каркас материалов преподавателя и описания ресурса. */
(function(){
  'use strict';
  const Q=window.QB,{h,link,button,icon}=Q;
  const text=(tag,txt,cls)=>h(tag,{class:cls,text:txt});
  const rich=(tag,txt,cls)=>h(tag,{class:cls,html:txt});
  const title=(t,action)=>h('div',{class:'guide-title'},[text('h2',t),action]);
  const list=(items,tag='ul')=>h(tag,{class:'guide-list'},items.map(t=>typeof t==='string'?rich('li',t):h('li',{},t)));
  const detail=(name,...children)=>h('details',{class:'guide-detail'},[
    h('summary',{text:name}),h('div',{class:'guide-inside'},children)
  ]);
  const pane=(label,...blocks)=>h('section',{class:'guide-panel'},[label&&text('h3',label),...blocks]);
  const paragraph=(source,cls)=>rich('p',source,cls);
  const print=()=>button('Печать',()=>window.print(),'print','link-btn noprint');
  function handbook({name,items,resolve,render}){
    Q.topbar();
    const article=h('article',{class:'guide-body',tabindex:-1,id:'guide-body'});
    const bar=h('div',{class:'guide-toolbar noprint'});
    const nav=h('nav',{class:'guide-tabs','aria-label':'Разделы страницы'});
    const sidebar=h('aside',{class:'guide-sidebar noprint'},[
      h('div',{class:'guide-rail'},[text('h1',name),nav,bar])
    ]);
    const host=h('main',{id:'main',class:'guide-layout'},[sidebar,article]);
    const navLinks=items.map(([id,label,ico,url])=>{
      const a=link(url||'#'+id,label,ico,'guide-tab');
      if(url)a.append(icon('open'));nav.append(a);return a;
    });
    const quick=button('',()=>{
      const copy=nav.cloneNode(true);
      let close;
      copy.onclick=e=>{if(e.target.closest('a'))close();};
      close=Q.dialog(name,copy,'guide-dialog');
    },null,'open-contents');
    quick.setAttribute('aria-haspopup','dialog');
    sidebar.firstChild.append(quick);
    document.body.append(host);Q.footer();
    let first=true;
    function show(){
      if(location.hash==='#main'&&!first){article.focus({preventScroll:true});return;}
      const fragment=location.hash.slice(1);
      const part=resolve(fragment);
      const k=items.findIndex(a=>a[0]===part);
      for(const [i,a] of navLinks.entries()){
        if(i===k)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
      }
      quick.replaceChildren(icon('list'),text('span',items[k]?.[1]||'Разделы'),icon('expand'));
      quick.setAttribute('aria-label',(items[k]?.[1]||'')+'. Открыть разделы');
      article.replaceChildren();article.dataset.panel=part;
      article.append(render(part,fragment));
      if(!first){window.scrollTo({top:0,behavior:'instant'});article.focus({preventScroll:true});}
      first=false;
    }
    window.addEventListener('hashchange',show);
    show();
    return {nav,host,article,bar,show};
  }
  Q.handbook={text,rich,title,pane,list,detail,paragraph,print,handbook};
})();
