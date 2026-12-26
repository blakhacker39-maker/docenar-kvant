/* DOCENAR • КВАНТ — лабораторные помощники и модель фотоэффекта */
(function () {
  'use strict';
  var QB = window.QB, h = QB.h, s = QB.s, P = QB.P, L = QB.L = {};
  var uid = 0;

  // Снимок объединяет векторные приборы и последний кадр частиц.
  L.enlarge = (svg,label,caption) => {
    function open() {
      const overlay=svg.parentNode.querySelector('canvas');
      const frame=svg.cloneNode(true);
      if(overlay) {
        const vb=svg.viewBox.baseVal;
        s('image',{href:overlay.toDataURL(),x:0,y:0,width:vb.width,height:vb.height},frame);
      }
      QB.zoomDiagram(frame,label,typeof caption==='function'?caption():caption);
    }
    const b=QB.button('Крупнее',open,'zoom','link-btn lab-zoom');
    b.setAttribute('aria-label','Крупнее. '+label);
    return b;
  };
  L.layout = function (host, light, vb='0 0 800 450') {
    const scene=h('div',{class:'scene'+(light?' light':'')});
    const ctrl=h('div',{class:'ctrl'});
    const svg=s('svg',{viewBox:vb,preserveAspectRatio:'xMidYMid meet','aria-hidden':'true'},scene);
    const rect=vb.split(' ');
    scene.style.aspectRatio=rect[2]+'/'+rect[3];
    const desc=h('p',{class:'sr','aria-live':'polite'});
    const under=h('div',{class:'lab-bottom'});
    const cap=h('figcaption');
    const viewport=h('div',{class:'scene-scroll',role:'region','aria-label':'Установка'},[scene, desc]);
    const zoom=L.enlarge(svg,'Установка',()=>[desc.textContent,cap.textContent].filter(Boolean).join(' '));
    const bar=h('div',{class:'bench-tools'},[zoom]);
    scene.onclick=()=>zoom.click();
    const figure=h('figure',{class:'scene-figure'},[viewport,bar]);
    host.append(h('div',{class:'lab'},[figure,ctrl]),under);
    return {scene,svg,ctrl,under,bar,figure,say(t){desc.textContent=t;},
      cap(t){if(t){cap.textContent=t;figure.append(cap);}},
      canvas(){const c=h('canvas',{width:2*rect[2],height:2*rect[3],'aria-hidden':'true'});scene.append(c);const x=c.getContext('2d');x.scale(2,2);return x;}
    };
  };
  L.slider = function (parent, o) {
    const id='sl'+(++uid),out=h('output',{for:id}),dec=o.dec||0;
    const name=h('span',{html:o.label});
    const inp=h('input',{type:'range',id,min:o.min,max:o.max,step:o.step||1,value:o.value});
    function button(title,glyph,sign) {
      const b=QB.button(glyph,()=>{
        if(sign===1)inp.stepUp();else inp.stepDown();
        inp.dispatchEvent(new Event('input',{bubbles:true}));
        inp.dispatchEvent(new Event('change',{bubbles:true}));
      },null,'dial-step');
      b.setAttribute('aria-controls',id);
      b.setAttribute('aria-label',title+' · '+name.textContent);
      return b;
    }
    const minus=button('Уменьшить','−',-1),plus=button('Увеличить','+',1);
    const direct=!o.fmt && (o.max-o.min)/(o.step||1)>=10;
    const value=direct?h('button',{class:'exact',type:'button','aria-haspopup':'dialog',onclick:edit},out):out;
    function edit(){
      const unit=o.unit?' '+h('span',{html:o.unit}).textContent:'';
      const fmt=n=>QB.num(+n,dec);
      const field=h('input',{type:'text',class:'inp',inputmode:o.min<0?'text':'decimal',enterkeyhint:'done',autocomplete:'off',
        'aria-describedby':'value-limit value-error','aria-label':name.textContent+unit,maxLength:30,value:fmt(inp.value)});
      const hint=h('div',{class:'muted',id:'value-limit',text:'От '+fmt(inp.min)+' до '+fmt(inp.max)+unit+'. Шаг '+fmt(inp.step)+'.'});
      const error=h('div',{id:'value-error',role:'alert',class:'input-error'});
      const form=h('form',{class:'exact-form'},[hint,h('label',{},[field,unit]),error,h('button',{type:'submit',class:'btn pri',text:'Установить'})]);
      const close=QB.dialog(name.textContent,form,'exact-dialog');
      form.onsubmit=e=>{
        e.preventDefault();
        const v=P.parseNum(field.value), pos=(v-o.min)/(o.step||1);
        let reason='';
        if(!Number.isFinite(v))reason='Введите одно число без единиц.';
        else if(v<o.min||v>o.max)reason='Значение за пределами шкалы.';
        else if(Math.abs(pos-Math.round(pos))>1e-7){
          const near=i=>fmt(o.min+(o.step||1)*i);
          reason='Ближайшие значения '+near(Math.floor(pos))+' и '+near(Math.ceil(pos))+unit+'.';
        }
        if(reason){field.setAttribute('aria-invalid','true');error.textContent=reason;field.focus();field.select();return;}
        inp.value=v;
        inp.dispatchEvent(new Event('input',{bubbles:true}));
        inp.dispatchEvent(new Event('change',{bubbles:true}));
        close();value.focus({preventScroll:true});
      };
      field.focus();field.select();
    }
    function show(){
      out.innerHTML=(o.fmt?o.fmt(+inp.value):QB.num(+inp.value,dec))+(o.unit?' '+o.unit:'');
      minus.disabled=+inp.value<=o.min;
      plus.disabled=+inp.value>=o.max;
      inp.setAttribute('aria-valuetext',out.textContent);
      if(direct)value.setAttribute('aria-label',name.textContent+'. Ввести точно. Сейчас '+out.textContent);
    }
    inp.addEventListener('input',()=>{show();o.on(+inp.value);});
    parent.append(h('div',{class:'sl'},[h('div',{class:'dial-title'},[h('label',{for:id},name),value]),h('div',{class:'dial'},[minus,inp,plus])]));
    show();
    return {get:()=>+inp.value,set(v){inp.value=v;show();},el:inp};
  };

  L.ro = function (parent, items) {
    var box = h('div', { class: 'ro' }), map = {}, last = {};
    items.forEach(function (it) { var b = h('b'), d = h('div', {}, [h('span', { html: it[1] }), b]); map[it[0]] = [d, b]; box.appendChild(d); });
    parent.appendChild(box);
    return function (key, html, off) {
      var m = map[key]; if (!m) return; if (last[key] !== html) { m[1].innerHTML = html; if (last[key] !== undefined && !QB.reduced) { m[0].classList.add('flash'); setTimeout(function () { m[0].classList.remove('flash'); }, 700); } last[key] = html; }
      m[0].classList.toggle('off', !!off);
    };
  };
  L.seg = function (parent, label, opts, value, on) {
    var box = h('div', { class: 'seg', role: 'group', 'aria-label': h('span',{html:label}).textContent }), btns = [];
    opts.forEach(function (o) { var b = h('button', { type: 'button', 'aria-pressed': String(o[0] === value), html: o[1], onclick: function () { set(o[0]); on(o[0]); } }); b._v = o[0]; btns.push(b); box.appendChild(b); });
    function set(v) { btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b._v === v)); }); }
    parent.appendChild(h('div', {}, [h('div', { style: 'font-size:.91rem;font-weight:550;margin-bottom:.25em', html: label }), box]));
    return { set: set };
  };
  L.btn = function (parent, text, on, cls) {
    var b = h('button', { class: 'btn ' + (cls || ''), type: 'button', html: text, onclick: on });
    if (/<[^>]+>/.test(text)) b.setAttribute('aria-label', text.replace(/<[^>]+>/g, ''));
    parent.appendChild(b); return b;
  };
  /* график в координатах данных */
  L.plot = function (parent, o) {
    var W = o.w || 540, H = o.h || 310, pl = o.pl || 64, pb = 49, pt = 18, pr = 28;
    var nested = parent.namespaceURI === 'http://www.w3.org/2000/svg';
    var plotHost = nested ? parent : h('div', { class: 'scene-scroll', role: 'region', 'aria-label': o.alt || 'График' });
    if (!nested) parent.append(plotHost);
    var svg = nested ? s('g', { transform: o.tr || '' }, parent) : s('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'plot scene-plot', role: 'img', 'aria-label': o.alt || 'График', style: '--scene-detail:' + W + 'px' }, plotHost);
    svg.classList.add('plot');
    if(!nested) {
      const zoom=L.enlarge(svg,o.alt||'График');
      const bar=h('div',{class:'bench-tools'},zoom);
      parent.append(bar);
      svg.addEventListener('click',ev=>{if(!ev.target.closest('[tabindex], [role="button"]'))zoom.click();});
    }
    var X = function (x) { return pl + (x - o.x0) / (o.x1 - o.x0) * (W - pl - pr); }, Y = function (y) { return H - pb - (y - o.y0) / (o.y1 - o.y0) * (H - pb - pt); };
    (o.xt || []).forEach(function (t) { s('line', { x1: X(t), x2: X(t), y1: pt, y2: H - pb, stroke: '#E6EAE4' }, svg); s('text', { x: X(t), y: H - pb + 20, 'text-anchor': 'middle' }, svg, String(t).replace('.', ',')); });
    (o.yt || []).forEach(function (t) { s('line', { x1: pl, x2: W - pr, y1: Y(t), y2: Y(t), stroke: '#E6EAE4' }, svg); s('text', { x: pl - 7, y: Y(t) + (t===o.y0?0:5), 'text-anchor': 'end' }, svg, o.ytLabel?o.ytLabel(t):String(t).replace('.', ',')); });
    s('path', { d: 'M' + pl + ' ' + pt + 'V' + (H - pb) + 'H' + (W - pr), fill: 'none', stroke: '#1E2E35', 'stroke-width': 1.5 }, svg);
    s('text', { x: (pl + W - pr) / 2, y: H - 6, 'text-anchor': 'middle', style: 'font-weight:600' }, svg, o.xl || '');
    s('text', { x: 18, y: (pt + H - pb) / 2, 'text-anchor': 'middle', transform: 'rotate(-90 18 ' + (pt + H - pb) / 2 + ')', style: 'font-weight:600' }, svg, o.yl || '');
    var layer = s('g', {}, svg);
    return { X: X, Y: Y, svg: svg, layer: layer, clear: function () { while (layer.firstChild) layer.removeChild(layer.firstChild); },
      path: function (pts, a) { a = a || {}; a.d = pts.map(function (p, i) { return (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1); }).join(''); a.fill = a.fill || 'none'; a.stroke = a.stroke || '#087F78'; a['stroke-width'] = a['stroke-width'] || 2.5; return s('path', a, layer); },
      dot: function (x, y, a) { a = a || {}; a.cx = X(x); a.cy = Y(y); a.r = a.r || 6; a.fill = a.fill || '#D8922C'; a.stroke = a.stroke || '#1E2E35'; return s('circle', a, layer); },
      text: function (x, y, t, a) { a = a || {}; a.x = X(x); a.y = Y(y); return s('text', a, layer, t); },
      vline: function (x, a) { a = a || {}; a.x1 = a.x2 = X(x); a.y1 = pt; a.y2 = H - pb; a.stroke = a.stroke || '#B6533E'; a['stroke-dasharray'] = '5 4'; return s('line', a, layer); } };
  };
  // Одно наблюдение на сцену, без постоянных кадров за пределами экрана.
  L.loop=function(el,fn) {
    let visible=false,raf=0,last=0,time=0,paused=!!QB.reduced,observer;
    function tick(now){
      raf=0;
      if (!visible || paused || document.hidden || !el.isConnected) return;
      const delta=now-last;
      if(delta>=31) {
        last=delta<1000/30?now:now-delta%(1000/30);
        const dt=Math.min(.07,Math.max(1,Math.round(delta/(1000/30)))/30);
        time+=dt;
        fn(dt,time);
      }
      run();
    }
    function run(){
      if(!raf && !paused && visible && !document.hidden && el.isConnected) raf=requestAnimationFrame(tick);
    }
    function update(){
      last=performance.now();
      if(!observer) visible=el.getClientRects().length>0;
      if(!visible || document.hidden || paused){cancelAnimationFrame(raf);raf=0;}
      else run();
    }
    if(window.IntersectionObserver) {
      observer=new IntersectionObserver(es=>{visible=es[es.length-1].isIntersecting;update();});
      observer.observe(el);
    }else document.addEventListener('qb:step',update);
    document.addEventListener('visibilitychange',update);
    const toggle=QB.button('',()=>{paused=!paused;render();update();},null,'link-btn run-motion');
    function render(){
      toggle.replaceChildren(QB.icon(paused?'play':'pause'),paused?'Анимация':'Пауза');
      toggle.setAttribute('aria-label',paused?'Анимация, запустить':'Пауза анимации');
    }
    el.closest('figure').querySelector('.bench-tools').prepend(toggle);
    el._release=()=>{
      paused=true;
      cancelAnimationFrame(raf);
      if(observer) observer.disconnect();
      document.removeEventListener('visibilitychange',update);
      document.removeEventListener('qb:step',update);
    };
    fn(0,0);render();update();
    return {get paused(){return paused;},kick(){if(paused || !visible) fn(0,time);}};
  };

  L.defs = function (svg, html) { var d = s('defs', {}, svg); d.innerHTML = html; return d; };

  // Та же ячейка и кинематика, что в разборе. Выход и фототок различаются.
  QB.sims.photoeffect = function(host,opts,ctx) {
    const S={lambda:opts.lambda||400,I:opts.I??40,A:opts.A||2.30,U:0};
    const ui=L.layout(host,false,'0 0 600 400');
    const shell=s('g',{},ui.svg), motion=s('g',{},ui.svg);
    const sliders={};
    function slider(k,label,min,max,step,unit,dec=0) {
      sliders[k]=L.slider(ui.ctrl,{label,min,max,step,unit,dec,value:S[k],on(v){S[k]=v;draw();}});
    }
    slider('lambda','Длина волны λ',200,700,1,'нм');
    slider('I','Интенсивность',0,100,5,'%');
    slider('A','Работа выхода <i>A</i>',1.5,5.5,.05,'эВ',2);
    if(opts.uz)slider('U','Напряжение <i>U</i>',0,5,.05,'В',2);
    const lamps=h('div',{class:'row lab-presets'});
    const presets=opts.uz?[['Снять поле',{U:0}],['Подать 0,80 В',{U:.8}]]:
      [['40 %',{I:40}],['80 %',{I:80}],['400 нм',{lambda:400}],['600 нм',{lambda:600}]];
    for(const [name,config] of presets) L.btn(lamps,name,()=>set(config),'sm');
    ui.ctrl.append(lamps);
    const status=h('p',{class:'cell-state'});
    ui.figure.append(status);
    const ro=L.ro(ui.ctrl,[['Ef','Энергия фотона'],['E','Энергия <i>E</i><sub>max</sub>'],
      ['rate','Электроны, усл. ед.'],['cr','Красная граница']].concat(opts.uz?[['Uz','Запирающее <i>U</i><sub>з</sub>'],['cur','Ток в цепи']]:[]));
    const photon=h('div',{class:'energy-beam'}),cost=h('div',{class:'energy-cost'}),rest=h('div',{class:'energy-rest'});
    const balance=h('div',{class:'energy-balance'},[
      h('b',{text:'Энергия одного фотона'}),
      h('div',{class:'energy-bar','aria-hidden':'true'},photon),
      h('div',{class:'energy-bar','aria-hidden':'true'},[cost,rest])
    ]);
    const legend=h('p',{class:'energy-legend'});balance.append(legend);ui.figure.append(balance);
    let p=P.photo(S.lambda,S.A,S.I);
    const anim=L.loop(ui.scene,(dt,t)=>{motion.innerHTML=QB.G.photoMotion(S,p,S.U,t+1.3);});
    const current=(photo,U=0)=>photo.emits && U<photo.Emax;
    const maxE=photo=>photo.emits?QB.num(photo.Emax)+' эВ':'нет эмиссии';
    const rate=photo=>QB.num(photo.rate,2).replace(/,00$/,'');
    const rows=ctx.st.rows=ctx.st.rows||[];
    const tb=h('tbody'),feedback=h('div',{'aria-live':'polite'});
    const compareBtn=QB.button('Сравнить',compare,null,'btn');
    const write=QB.button('Записать опыт',record,'save','btn pri');
    const details=h('div',{class:'measure-list'});
    const counter=h('small');
    const clear=QB.button('Очистить',()=>{
      if(!rows.length)return;
      let exit;
      exit=QB.dialog('Очистить журнал?',h('div',{},[h('p',{text:'Будут удалены только измерения этого занятия. Черновик и результаты сохранятся.'}),
        h('div',{class:'row'},[QB.button('Отмена',()=>exit()),QB.button('Очистить журнал',()=>{
          rows.length=0;ctx.save();render();feedback.replaceChildren();exit();write.focus();
        },null,'btn amb')])]));
    },null,'link-btn danger');
    ui.ctrl.append(h('div',{class:'row record-row'},[write,counter]));
    const titles=['Пара','λ, нм','I, %','A, эВ',...(opts.uz?['U, В']:[]),'Eф, эВ','Emax, эВ','Поток','Ток'];
    const table=h('table',{class:'t'},[h('thead',{},h('tr',{},titles.map(t=>h('th',{scope:'col',text:t})))),tb]);
    details.append(h('div',{class:'row spread'},[h('h3',{text:'Журнал измерений'}),clear]),
      h('div',{class:'tw',role:'region',tabindex:0,'aria-label':'Измерения. Прокручивайте таблицу в стороны.'},table),
      h('div',{class:'row'},[compareBtn,h('span',{class:'muted',text:'Отметьте два опыта. Поток дан в условных единицах.'})]),feedback);
    function render(){
      tb.replaceChildren();clear.hidden=!rows.length;
      counter.textContent='Записано '+rows.length+' из 8';
      if(!rows.length)tb.append(h('tr',{},h('td',{colspan:titles.length,text:'Установите параметры и нажмите «Записать опыт».'})));
      rows.forEach((r,i)=>{
        const ph=P.photo(r.l,r.A,r.I),cb=h('input',{type:'checkbox','aria-label':'Выбрать опыт '+(i+1),checked:!!r.c});
        cb.onchange=()=>{r.c=cb.checked;feedback.replaceChildren();ctx.save();};
        const vals=[r.l,r.I,QB.num(r.A),...(opts.uz?[r.U==null?'—':QB.num(r.U)]:[]),
          QB.num(ph.Ef),QB.num(ph.Emax),rate(ph),opts.uz&&r.U==null?'—':current(ph,r.U)?'есть':'нет'];
        tb.append(h('tr',{},[h('td',{},h('label',{},[cb,String(i+1)])),...vals.map(v=>h('td',{text:v}))]));
      });
    }
    function say(type,title,desc){
      feedback.replaceChildren(h('div',{class:'fb '+type},[h('strong',{text:title}),h('p',{text:desc})]));
    }
    function record(){
      const replaced=rows.length===8;
      if(replaced) {
        const previous=rows.map(r=>({...r}));rows.shift();
        const undo=QB.button('Отменить',()=>{rows.splice(0,rows.length,...previous);render();ctx.save();feedback.replaceChildren();},'restore','link-btn');
        feedback.replaceChildren(h('p',{text:'Новая запись заменила самую раннюю.'}),undo);
      }else feedback.replaceChildren();
      rows.push({l:S.lambda,I:S.I,A:S.A,U:S.U});
      rows.forEach((r,i)=>r.c=i>=rows.length-2);
      ctx.save();render();
      if(rows.length>1) {
        if(!replaced)compare();
        details.scrollIntoView({behavior:QB.reduced?'instant':'smooth',block:'nearest'});
      }else QB.toast('Первый опыт записан. Измените одну величину.');
    }
    function compare(){
      const c=rows.filter(r=>r.c);
      if(c.length!==2) return say('info','Нужны два опыта','В первом столбце поставьте две галочки.');
      if(opts.uz && c.some(r=>r.U==null))return say('info','Нет данных о напряжении','Одна из записей сделана в старой версии. Повторите измерение.');
      const variables={l:'длина волны',I:'интенсивность',A:'работа выхода',...(opts.uz?{U:'напряжение'}:{})};
      const changes=Object.keys(variables).filter(k=>c[0][k]!==c[1][k]).map(k=>variables[k]);
      if(changes.length!==1)return say('no',changes.length?'Нельзя разделить влияния':'Одинаковые условия',
        (changes.length?'Изменились '+changes.join(', ')+'. ':'')+'Оставьте одинаковыми все условия, кроме одного.');
      const [a,b]=c.map(r=>P.photo(r.l,r.A,r.I));
      const flow=opts.uz?' Ток в цепи '+[a,b].map((v,i)=>current(v,c[i].U)?'есть':'отсутствует').join(' → ')+'.':'';
      say('ok','Меняется только одно условие ('+changes[0]+')',
        'Максимальная энергия '+maxE(a)+' → '+maxE(b)+'. Поток электронов '+rate(a)+' → '+rate(b)+'.'+flow);
      ctx.badge('control');if(!opts.uz)ctx.observed?.();
    }
    const chart=h('div',{class:'lab-chart'});
    const axes=opts.uz?{x0:0,x1:5,y0:0,y1:1,xt:[0,1,2,3,4,5],yt:[0,.25,.5,.75,1],xl:'Напряжение U, В',yl:'Относительный ток',alt:'Как напряжение тормозит фотоэлектроны'}:
      {x0:3,x1:15,y0:0,y1:5,xt:[3,5,7,9,11,13,15],yt:[0,1,2,3,4,5],xl:'Частота света ν, ×10¹⁴ Гц',yl:'Emax, эВ',alt:'Максимальная энергия фотоэлектронов при разных частотах'};
    const pl=L.plot(chart,axes);
    chart.append(h('p',{class:'note',text:opts.uz?
      'За единицу принят ток без задерживающего поля при том же освещении. Форма кривой условна. Если эмиссии нет, кривая исчезает.':
      'Линия начинается с пороговой частоты. Кружок показывает опыт с вылетом электронов. Крестик отмечает выбранную частоту, если электроны не вылетают.'}));
    ui.under.append(details,h('details',{class:'rev graph-rev'},[h('summary',{text:opts.uz?'График тока и напряжения':'График энергии и частоты'}),chart]));


    function draw(){
      p=P.photo(S.lambda,S.A,S.I);
      shell.innerHTML=QB.G.photoStation(S,p,S.U);
      anim.kick();
      const reach=current(p,S.U);
      ro('Ef',QB.num(p.Ef,Math.abs(p.Ef-S.A)<.005?4:2)+' эВ');
      ro('cr',QB.num(p.lambdaCr,1)+' нм');
      ro('E',maxE(p),!p.emits);ro('rate',rate(p),!p.emits);
      if(opts.uz){ro('Uz',p.emits?QB.num(p.Uz)+' В':'—',!p.emits);ro('cur',reach?'есть':'нет',!reach);}
      status.textContent=!S.I?'Свет выключен. Электроны остаются в металле.':!p.energetic?'Энергии фотона недостаточно для выхода электрона.':
        !reach?'Электроны выходят из катода, но до анода не долетают.':
        S.U>0?'Поле тормозит электроны. Самые быстрые достигают анода.':'Электроны достигают анода. В цепи течёт ток.';
      ui.say('Длина волны '+S.lambda+' нм. Интенсивность '+S.I+' %. '+status.textContent);
      balance.hidden=!S.I;
      const fraction=v=>100*Math.max(0,v)/6.2+'%';
      photon.style.width=fraction(p.Ef);cost.style.width=fraction(S.A);rest.style.width=fraction(p.Ef-S.A);
      const label=p.energetic?'Остаток '+QB.num(p.Ef-S.A)+' эВ':'Не хватает '+QB.num(S.A-p.Ef,Math.abs(p.Ef-S.A)<.01?4:2)+' эВ';
      legend.replaceChildren(h('span',{text:'Фотон '+QB.num(p.Ef,Math.abs(p.Ef-S.A)<.005?4:2)+' эВ'}),
        h('span',{text:'Выход '+QB.num(S.A)+' эВ'}),h('span',{class:p.energetic?'':'short',text:label}));
      pl.clear();
      if(opts.uz) {
        if(p.emits&&p.Emax>0) {
          const relative=u=>u<p.Uz?1-(u/p.Uz)**1.5:0;
          pl.path([...Array.from({length:49},(_,i)=>[i*p.Uz/48,relative(i*p.Uz/48)]),[5,0]]);
          pl.vline(p.Uz);pl.text(p.Uz,.9,'Uз',{'text-anchor':'middle',fill:'#96402E'});
          pl.dot(S.U,relative(S.U));
        }
      }else{
        const n0=p.nuCr/1e14,nu=p.nu/1e14;
        pl.path([[n0,0],[15,(15-n0)*1e14*P.C.h_eVs]]);
        pl.vline(n0);pl.text(n0,4.8,'ν кр',{'text-anchor':'middle',fill:'#96402E'});
        if(p.emits)pl.dot(nu,p.Emax);
        else s('path',{d:'M'+(pl.X(nu)-6)+' '+(pl.Y(0)-6)+'l12 12m0-12l-12 12',stroke:'#B6533E','stroke-width':3},pl.layer);
      }
    }
    function set(config){
      for(const k of Object.keys(sliders))if(k in config){sliders[k].set(config[k]); S[k]=sliders[k].get();}
      draw();
    }
    if(ctx.demo){details.hidden=write.hidden=counter.hidden=true;}
    render(); draw();
    return {get:()=>S,set};
  };
})();
