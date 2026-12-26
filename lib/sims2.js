/* DOCENAR • КВАНТ — модели частей I и II: фотон, постоянная Планка, давление света, две щели, Резерфорд, Бор, спектры, лазер */
(function () {
  'use strict';
  var QB = window.QB, h = QB.h, s = QB.s, P = QB.P, L = QB.L, num = QB.num;
  var FONT = 'Golos Text,Segoe UI,sans-serif';
  function T(svg, x, y, t, a) { a = a || {}; a.x = x; a.y = y; a.fill = a.fill || '#C9D6D4'; a['font-size'] = a['font-size'] || 18; a['font-family'] = FONT; return s('text', a, svg, t); }
  function api(S, sl, upd, extra) { return { set: function (o) { for (var k in o) { if (extra && extra[k]) { extra[k](o[k]); continue; } if (k in S) { S[k] = o[k]; if (sl[k]) sl[k].set(o[k]); } } upd(); }, get: function () { return S; } }; }
  function clear(g) { while (g.firstChild) g.removeChild(g.firstChild); }

  /* ============ ФОТОН: длина волны → частота → энергия ============ */
  QB.sims.photon=function(host) {
    const S={lambda:550,Pm:5},ui=L.layout(host,false,'0 0 640 412'),G=QB.G,sl={};
    const text=(x,y,t,size=21,f='#cee3f3',a='middle',w=550)=>G.f(x,y,t,{a,s:size,f,w});
    const X=l=>43+550*Math.log(l/100)/Math.log(15);
    const base=s('g',{},ui.svg),layer=s('g',{},ui.svg);
    let svg=G.rect(0,0,640,412,'url(#kv-bench)',{rx:0});
    svg+=G.rect(27,19,586,72,'#07162b',{rx:12,s:'#46627b',sw:1.4})+G.line(306,32,306,78,1,'#365068',1.7);
    svg+=text(43,125,'Волна в вакууме',20,'#d9e9fa','start')+text(594,125,'Участок 1500 нм',18,'#b2cde3','end');
    svg+=G.line(43,182,593,182,1,'#637f95',1.5,'4 5');
    for(let i=0;i<11;i++)svg+=G.line(43+i*55,174,43+i*55,190,1,'#637f95',1.2);
    svg+=G.rect(43,293,550,38,'#464666',{rx:1})+G.rect(X(780),293,593-X(780),38,'#674451',{rx:0});
    for(let l=380;l<780;l+=4)svg+=G.rect(X(l),293,X(l+4)-X(l)+.6,38,P.rgb(l),{rx:0});
    svg+=G.rect(43,293,550,38,'none',{rx:1,s:'#99b4d1',sw:1.25});
    for(const v of [100,200,380,550,780,1500]){
      const xx=X(v);
      svg+=G.line(xx,331,xx,340,1,'#bed4df',2)+text(xx,364,v,20);
    }
    svg+=text(164,281,'Ультрафиолет',19)+text(386,281,'Видимый',19)+text(533,281,'ИК',19)+text(320,396,'Длина волны, нм',21);
    base.innerHTML=svg;
    sl.lambda=L.slider(ui.ctrl,{label:'Длина волны λ',min:100,max:1500,step:1,value:S.lambda,unit:'нм',on:v=>{S.lambda=v;draw();}});
    sl.Pm=L.slider(ui.ctrl,{label:'Мощность источника',min:1,max:100,step:1,value:S.Pm,unit:'мВт',on:v=>{S.Pm=v;draw();}});
    const presets=h('div',{class:'row lab-presets'});ui.ctrl.append(presets);
    const lamps=[310,380,550,620,780];
    for(const l of lamps)L.btn(presets,l+' нм',()=>{sl.lambda.set(l);S.lambda=l;draw();},'sm');
    const ro=L.ro(ui.ctrl,[['nu','Частота ν'],['E','Энергия фотона'],['EJ','Энергия в джоулях'],['reg','Область спектра'],['N','Фотонов в секунду'],['p','Импульс фотона']]);
    const compare=h('p',{class:'cell-state'});
    ui.figure.append(compare);
    ui.cap('Высота волны условна. Шкала спектра логарифмическая. Цвет УФ и ИК показан условно.');
    function draw(){
      const l=S.lambda,E=P.photonE(l),N=P.photonFlux(S.Pm/1000,l),col=P.colorName(l)?P.rgb(l):l<380?'#c3aeff':'#ffada6';
      const shift=N/P.photonFlux(.005,550),x=X(l);
      const pts=Array.from({length:405},(_,i)=>[43+i*550/404,182-37*Math.sin(Math.PI*2*(i/404*1500/l))]);
      let body=text(165,65,l+' нм',30,'#fff','middle',650)+text(461,65,num(E)+' эВ',30,'#ffe0aa','middle',650);
      const path=G.poly(pts);
      body+=G.path(path,'#c5d8ee',6,{op:.62})+G.path(path,col,4.4);
      const end=43+550*l/1500;
      body+=G.line(43,238,(43+end)/2-10,238,1,'#ffcf86',2.5)+G.line((43+end)/2+10,238,end,238,1,'#ffcf86',2.5)+G.line(43,229,43,247,1,'#ffcf86',2.5)+G.line(end,229,end,247,1,'#ffcf86',2.5)+text((43+end)/2,245,'λ',18,'#ffcf86');
      body+=G.rect(x-4,289,8,46,'#080e1e',{rx:2,s:'#fff',sw:2.4});
      layer.innerHTML=body;
      Array.from(presets.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(l===lamps[i])));
      ro('nu',QB.sci(P.freq(l))+' Гц');ro('E',num(E)+' эВ');ro('EJ',QB.sci(E*P.C.e)+' Дж');
      ro('reg',P.colorName(l)?'видимый · '+P.colorName(l):P.region(l));
      ro('N',QB.sci(N));ro('p',QB.sci(P.photonMomentum(l))+' кг·м/с');
      compare.textContent='Поток фотонов × '+num(shift,shift<.1?3:2)+' по сравнению с началом (550 нм, 5 мВт).';
      ui.say('Длина волны '+l+' нм, '+P.region(l)+', энергия фотона '+num(E)+' эВ.');
    }
    draw();return api(S,sl,draw);
  };

  /* ============ ИЗМЕРЯЕМ ПОСТОЯННУЮ ПЛАНКА ============ */
  QB.sims.planck=function(host,opts,ctx) {
    const samples=[2.10,2.90,4.30], colors=['#00786d','#6450ad','#b25022'];
    const saved=ctx.st.planck;
    const wavelength=l=>Number.isInteger(l)&&l%10===0&&l>=180&&l<=620;
    const S={sample:[0,1,2].includes(saved?.S?.sample)?saved.S.sample:0,lambda:wavelength(saved?.S?.lambda)?saved.S.lambda:300};
    const pts=samples.map((A,i)=>{
      const list=saved?.pts?.[i], result=[],seen=new Set();
      if(Array.isArray(list)) for(const q of list){
        if(!wavelength(q?.l) || seen.has(q.l) || !Number.isFinite(q.U))continue;
        const truth=P.photo(q.l,A,50);
        if(!truth.emits||Math.abs(truth.Uz-q.U)>.036)continue;
        result.push({l:q.l,U:Math.max(0,q.U),nu:truth.nu/1e14});seen.add(q.l);
      }
      return result;
    });
    const fits=pts.map((a,i)=>saved?.drawn?.[i]&&a.length>=3?regression(a):null);
    const ui=L.layout(host,false,'0 0 600 400'),ctrl=ui.ctrl;
    const plot=h('div',{class:'lab-chart'}),right=h('div');
    ui.under.classList.add('planck-bottom');
    ui.under.append(plot,right);
    const chart=L.plot(plot,{x0:0,x1:17,y0:-5,y1:5.2,w:600,h:380,xt:[0,2,4,6,8,10,12,14,16],yt:[-4,-2,0,2,4],
      xl:'Частота ν, ×10¹⁴ Гц',yl:'Uз, В',alt:'Запирающее напряжение при разных частотах'});
    const legend=h('div',{class:'fit-key'});
    plot.append(legend,h('p',{class:'note',text:'Пунктир продолжает прямую за порог. На этом участке электронов нет и измерить запирающее напряжение нельзя.'}));
    const info=h('div',{'aria-live':'polite'});
    const tb=h('tbody');
    const seg=L.seg(ctrl,'Образец катода',samples.map((v,i)=>[i,'№ '+(i+1)]),S.sample,i=>set({sample:i}));
    const wave=L.slider(ctrl,{label:'Длина волны λ',min:180,max:620,step:10,value:S.lambda,unit:'нм',on:l=>set({lambda:l})});
    const row=h('div',{class:'row'});
    ctrl.append(row,info);
    const count=h('small',{class:'muted'});
    L.btn(row,'Измерить <i>U</i><sub>з</sub>',measure,'pri');
    L.btn(row,'Провести прямую',fit,'');
    right.append(h('div',{class:'row spread'},[h('h3',{text:'Измерения'}),count]));
    const th=['λ, нм','ν, 10¹⁴ Гц','Uз, В'].map(t=>h('th',{scope:'col',text:t}));
    right.append(h('div',{class:'tw'},h('table',{class:'t'},[h('thead',{},h('tr',{},th)),tb])));
    const wipe=QB.button('Сбросить образец',()=>{
      const i=S.sample, last=pts[i], f=fits[i];
      pts[i]=[];fits[i]=null;draw();persist();info.replaceChildren();
      undo.replaceChildren(QB.button('Вернуть измерения',()=>{
        pts[i]=last;fits[i]=f;undo.replaceChildren();draw();persist();
      },'restore','link-btn'));
    },null,'link-btn danger');
    const undo=h('span');right.append(h('div',{class:'row'},[wipe,undo]));
    ui.cap('Работа выхода неизвестна. При измерении прибор сам увеличивает напряжение до остановки тока.');
    function persist(){
      ctx.st.planck={S,pts,drawn:fits.map(Boolean)};
      ctx.save();
    }
    function say(cls,text){info.replaceChildren(h('div',{class:'fb '+cls,html:text}));}
    function measure(){
      const i=S.sample,photo=P.photo(S.lambda,samples[i],50);
      if(!photo.emits) return say('no','При '+S.lambda+' нм тока нет даже без поля. Укоротите волну и попробуйте снова.');
      if(pts[i].some(q=>q.l===S.lambda))return say('info','Эта длина волны есть в таблице. Попробуйте другую.');
      // Погрешность привязана к паре «образец, частота» и воспроизводится при перезагрузке.
      const noise=(P.rng(7823*S.lambda+473*i+2026)()-.5)*.06;
      const U=Math.max(0,Math.round((photo.Uz+noise)*100)/100);
      pts[i].push({l:S.lambda,U,nu:photo.nu/1e14});fits[i]=null;
      undo.replaceChildren();
      say('info','При '+S.lambda+' нм измерено <b>'+num(U)+' В</b>. Погрешность около 0,03 В.'+
        (pts[i].length<3?' Для прямой нужно хотя бы три разные частоты.':' Можно провести прямую.'));
      draw();persist();
    }
    function regression(series){
      const mean=f=>series.reduce((v,q)=>v+f(q),0)/series.length;
      const x=mean(q=>q.nu),y=mean(q=>q.U);
      const k=mean(q=>(q.nu-x)*(q.U-y))/mean(q=>(q.nu-x)**2);
      const b=y-k*x;
      return k>0?{k,b,edge:-b/k}:null;
    }
    function fit(){
      const series=pts[S.sample];
      if(series.length<3)return say('info','Нужно не меньше трёх длин волн. Для точности выбирайте их подальше друг от друга.');
      const line=regression(series);
      if(!line)return say('no','Погрешность слишком заметна. Разнесите частоты и повторите измерения.');
      fits[S.sample]=line;
      ctx.observed();if(series.length>=4)ctx.badge('control');
      draw();persist();
    }
    function draw(){
      chart.clear();tb.replaceChildren();legend.replaceChildren();
      const i=S.sample, photo=P.photo(S.lambda,samples[i],50);
      const point=pts[i].find(q=>q.l===S.lambda);
      ui.svg.innerHTML=QB.G.photoStation({lambda:S.lambda,A:samples[i],I:50},photo,point?photo.Uz:0,true,point?.U)+
        QB.G.photoMotion({lambda:S.lambda,A:samples[i],I:50},photo,point?photo.Uz:0,1.3);
      ui.say('Образец '+(i+1)+', '+S.lambda+' нм. '+(point?num(point.U)+' В.':'Измерение не выполнялось.'));
      chart.path([[0,0],[17,0]],{stroke:'#273954','stroke-width':1});
      const series=[0,1,2].sort((a,b)=>(a===i)-(b===i));
      for(const j of series){
        if(!pts[j].length)continue;
        const f=fits[j],color=colors[j],focus=i===j;
        const style={stroke:color,opacity:focus?1:.56,'stroke-width':focus?3:2};
        if(f){
          const lo=Math.max(0,(-5-f.b)/f.k),hi=Math.min(17,(5.2-f.b)/f.k);
          if(f.edge>lo&&f.edge<hi)chart.path([[lo,lo*f.k+f.b],[f.edge,0]],{...style,'stroke-dasharray':'6 5'});
          if(hi>Math.max(lo,f.edge))chart.path([[Math.max(lo,f.edge),Math.max(lo,f.edge)*f.k+f.b],[hi,f.k*hi+f.b]],{...style});
          if(focus&&f.edge>0&&f.edge<17)chart.dot(f.edge,0,{fill:'#fff',r:5});
        }
        for(const q of pts[j])chart.dot(q.nu,q.U,{fill:color,r:focus?5:3,opacity:focus?1:.6});
        legend.append(h('span',{style:'color:'+color,text:'№ '+(j+1)+(f?' · h ≈ '+num(f.k*P.C.e*1e20)+'·10⁻³⁴ Дж·с':'')}));
      }
      if(fits[i]){
        const {k,b,edge}=fits[i];
        const hExp=k*1e-14*P.C.e,dev=Math.abs(hExp/P.C.h-1)*100;
        say('ok','<b>Наклон прямой</b> '+num(k,3)+' В на 10¹⁴ Гц. <br><i>h</i> ≈ '+QB.sci(hExp)+' Дж·с. Отклонение от табличного значения '+num(dev,1)+' %.<br>Пороговая частота ≈ '+num(edge,2)+'·10¹⁴ Гц. Из пересечения с осью напряжения получаем <i>A</i> ≈ '+num(-b)+' эВ.');
      }
      count.textContent='№ '+(i+1)+' · точек '+pts[i].length;
      pts[i].forEach(q=>tb.append(h('tr',{class:q===point?'selected':''},[q.l,num(q.nu),num(q.U)].map(v=>h('td',{text:v})))));
      wipe.hidden=ctx.demo||!pts[i].length;
      if(!pts[i].length)tb.append(h('tr',{},h('td',{colspan:3,text:'Здесь появятся результаты измерений.'})));
    }
    function set(o){
      info.replaceChildren();undo.replaceChildren();
      if(o.reset)for(let i=0;i<3;i++){pts[i]=[];fits[i]=null;}
      if('sample' in o){S.sample=o.sample;seg.set(o.sample);}
      if('lambda' in o){S.lambda=o.lambda;wave.set(o.lambda);}
      if(o.measure)measure();
      if(o.series)for(const l of o.series){S.lambda=l;wave.set(l);measure();}
      if(o.fit)fit();draw();persist();
    }
    draw();
    return {set,get:()=>S};
  };

  /* ============ ДАВЛЕНИЕ СВЕТА ============ */
  QB.sims.pressure=function(host) {
    const S={I:1361,rho:0,area:100},ui=L.layout(host,false,'0 0 640 410'),sl={},G=QB.G;
    const text=(x,y,t,size=20,col='#daebff',a='middle')=>G.f(x,y,t,{s:size,f:col,a,w:550});
    const base=s('g',{},ui.svg),incoming='#ffe1a5',reflected='#9ef6ec';
    sl.I=L.slider(ui.ctrl,{label:'Интенсивность света <i>I</i>',min:100,max:3000,step:1,value:S.I,unit:'Вт/м²',on:v=>{S.I=v;draw();}});
    sl.rho=L.slider(ui.ctrl,{label:'Доля отражённого света ρ',min:0,max:1,step:.05,dec:2,value:S.rho,on:v=>{S.rho=v;draw();}});
    sl.area=L.slider(ui.ctrl,{label:'Площадь паруса <i>S</i>',min:1,max:1000,step:1,value:S.area,unit:'м²',on:v=>{S.area=v;draw();}});
    const modes=h('div',{class:'row lab-presets'});ui.ctrl.append(modes);
    for(const [v,label] of [[0,'Поглотитель'],[.5,'Половина'],[1,'Зеркало']]){
      L.btn(modes,label,()=>{S.rho=v;sl.rho.set(v);draw();},'sm');
    }
    const ro=L.ro(ui.ctrl,[['p','Давление света'],['F','Сила на парус'],['cmp','Во сколько раз меньше атмосферного'],['k','Средняя передача импульса']]);
    ui.ctrl.append(h('p',{class:'note',text:'При нормальном падении поглощённый фотон передаёт импульс p, отражённый — 2p. При 1361 Вт/м² энергия, поступающая на единицу площади за секунду, близка к солнечной у Земли вне атмосферы.'}));
    ui.cap('Показан участок паруса сбоку. Жёлтые стрелки направлены к парусу, бирюзовые идут обратно. Сила действует на весь парус. Длина её стрелки условна.');
    const pen=ui.canvas();
    function photon(x,y,d){
      pen.strokeStyle=d>0?incoming:reflected;pen.lineWidth=2.6;
      pen.beginPath();
      for(let k=-12;k<9;k++){
        const u=x+k*d,v=y+4*Math.sin(k*.74);
        if(k===-12)pen.moveTo(u,v);else pen.lineTo(u,v);
      }
      pen.stroke();
      pen.beginPath();pen.moveTo(x+16*d,y);pen.lineTo(x+7*d,y-5);pen.lineTo(x+7*d,y+5);
      pen.fillStyle=pen.strokeStyle;pen.fill();
    }
    const anim=L.loop(ui.scene,(dt,t)=>{
      pen.clearRect(0,0,640,410);
      const tracks=3+Math.round(S.I/3000*10);
      for(let row=0;row<tracks;row++){
        const y=77+199*((row+.5)/tracks);
        const phase=t*.72+row*.338+.26;
        for(let j=0;j<4;j++){
          const shift=(phase+j*.5)%2;
          const idx=Math.floor(phase+j*.5);
          if(shift<1)photon(48+314*shift,y,1);
          else if(((row*7+(idx-j)*3+20)%20)/20<S.rho)photon(48+314*(2-shift),y,-1);
        }
      }
    });
    function draw(){
      const p=P.lightPressure(S.I,S.rho),F=p*S.area;
      const force=F>=1e-3?num(F*1e3)+' мН':num(F*1e6,1)+' мкН';
      ro('p',num(p*1e6,2)+' мкПа');ro('F',force);ro('cmp',QB.sci(101325/p,1));ro('k',num(1+S.rho)+' <i>p</i>');
      for(const [i,b] of Array.from(modes.children).entries())b.setAttribute('aria-pressed',String(S.rho===i/2));
      let svg=G.rect(0,0,640,410,'url(#kv-bench)',{rx:0});
      svg+=text(30,43,'Свет',22,incoming,'start')+text(385,43,'Парус',22);
      svg+=G.rect(22,74,15,204,'url(#kv-brass)',{rx:5})+G.rect(37,74,6,204,'#ffdc98',{rx:0});
      const face=40+Math.round(169*S.rho);
      svg+=G.rect(380,57,24,236,'url(#kv-metal)',{rx:5,s:'#7e9bbd',sw:1.6})+
        G.rect(379,60,19,230,'rgb('+face+','+(face+11)+','+(face+28)+')',{rx:2,op:.98-S.rho*.78});
      for(const y of [62,282])svg+=G.rect(375,y-4,35,13,'url(#kv-rim)',{rx:2});
      svg+=G.arrow(403,175,445+152*Math.sqrt(F/P.lightPressure(3000,1)/1000),175,1,'#ffbb6a',6);
      svg+=text(515,138,'Сила F',21,'#ffce89')+text(514,218,force,22,'#ffce89');
      svg+=G.rect(25,322,590,13,'#ffcb83',{rx:5});
      if(S.rho>0)svg+=G.rect(25+590*(1-S.rho),322,590*S.rho,13,'#7fe7d9',{rx:4});
      svg+=text(25,378,'Поглощено '+num(100*(1-S.rho),0)+' %',22,incoming,'start')+text(615,378,'Отражено '+num(100*S.rho,0)+' %',22,reflected,'end');
      base.innerHTML=svg;
      ui.say('Передача импульса '+num(1+S.rho)+' p. Давление '+num(p*1e6)+' мкПа, сила '+force+'.');
      anim.kick();
    }
    draw();return api(S,sl,draw);
  };

  /* ============ ДВЕ ЩЕЛИ: фотоны по одному ============ */
  QB.sims.slits = function (host) {
    var S = { which: false, n: 0 }, box = h('div', { class: 'scene', style: 'aspect-ratio:16/7' }), c = h('canvas', { width: 1600, height: 700, 'aria-hidden': 'true' }), g = c.getContext('2d'), bins = new Array(160).fill(0), rnd = P.rng(42);
    box.appendChild(c); g.scale(2, 2); host.appendChild(box);
    var row = h('div', { class: 'row', style: 'margin:.6rem 0' }), cnt = h('b', { 'aria-live': 'polite' }); host.appendChild(row);
    function I(x) { var u = (x - 400) / 400, env = Math.pow(Math.sin(6 * u + 1e-9) / (6 * u + 1e-9), 2); return S.which ? env : env * Math.pow(Math.cos(22 * u), 2); }
    function add(n) {
      for (var i = 0; i < n; i++) { var x, t = 0; do { x = rnd() * 800; t++; } while (rnd() > I(x) && t < 400); S.n++; bins[Math.floor(x / 5)]++; g.fillStyle = 'rgba(255,233,168,.85)'; g.fillRect(x, 14 + rnd() * 180, 1.6, 1.6); }
      g.fillStyle = '#14232B'; g.fillRect(0, 205, 800, 145); var mx = Math.max.apply(null, bins) || 1; g.fillStyle = '#5CC1B8';
      bins.forEach(function (b, i) { g.fillRect(i * 5, 345 - b / mx * 130, 4, b / mx * 130); });
      cnt.textContent = 'Зарегистрировано фотонов: ' + S.n;
    }
    function reset() { S.n = 0; bins.fill(0); g.fillStyle = '#14232B'; g.fillRect(0, 0, 800, 350); add(0); }
    L.btn(row, '+1 фотон', function () { add(1); }, 'sm amb'); L.btn(row, '+100', function () { add(100); }, 'sm'); L.btn(row, '+3000', function () { add(3000); }, 'sm'); L.btn(row, 'Сначала', reset, 'sm ghost');
    var w = L.btn(row, 'Следить, через какую щель прошёл фотон: нет', function () { S.which = !S.which; w.innerHTML = 'Следить, через какую щель прошёл фотон: ' + (S.which ? 'да' : 'нет'); w.setAttribute('aria-pressed', String(S.which)); reset(); }, 'sm'); row.appendChild(cnt);
    host.appendChild(h('p', { class: 'note', html: 'Вверху — экран с точками попаданий, внизу — гистограмма. Каждая вспышка — один целый фотон (частица), но места вспышек подчиняются волновой картине. Модель качественная: расстояния между полосами условны.' }));
    reset(); return { set: function (o) { if (o.reset) reset(); if (o.add) add(o.add); }, get: function () { return S; } };
  };

  /* ============ ОПЫТ РЕЗЕРФОРДА ============ */
  QB.sims.rutherford = function (host,opts,ctx) {
    var S = { model: 'nuc', Z: 79, E: 5 }, ui = L.layout(host), svg = ui.svg, g = ui.canvas(), sl = {}, rnd = P.rng(79), st = { n: 0, a10: 0, a90: 0 }, live = [];
    const CX=453,CY=225,R=148,G=QB.G;
    const bg=s('g',{},svg);
    bg.innerHTML=G.rect(0,0,800,450,'url(#kv-bench)',{rx:0})+
      G.rect(18,68,43,314,'url(#kv-metal)',{rx:9,s:'#b7cfe2',sw:2})+
      G.rect(47,78,16,294,'url(#kv-brass)',{rx:4})+
      G.rect(64,79,8,292,'#162d46',{rx:2,s:'#98bdce',sw:1})+
      G.path('M675 26A298 298 0 0 1 675 424','#3f5f77',15)+
      G.path('M675 26A298 298 0 0 1 675 424','#a5ecdc',6)+
      G.path('M195 225H745','#7395af',1.5,{op:.5,d:'5 7'})+
      G.circ(CX,CY,R,'#335978',{s:'#76a0c5',sw:1.7,d:'6 8',op:.54});
    bg.innerHTML+=Array.from({length:16},(_,j)=>G.rect(18,82+18*j,54,5,'#233d58',{rx:2,op:.97})).join('');
    const atom=s('circle',{cx:CX,cy:CY,r:R,fill:'#edac5b','fill-opacity':0},svg);
    const nuc=s('circle',{cx:CX,cy:CY,r:9,fill:'url(#kv-p)',stroke:'#ffde9c','stroke-width':1.5},svg);
    T(svg,20,42,'α-пучок',{'font-size':21,'font-weight':600,fill:'#fff'});
    T(svg,771,45,'Экран',{'font-size':20,'text-anchor':'end',fill:'#9cf4e0'});
    const lab=T(svg,403,423,'',{'font-size':21,'font-weight':550,'text-anchor':'middle',fill:'#dcecff'});
    ui.cap('Один атом фольги крупным планом. Ядро и углы отклонения увеличены. Жёлтые пути отклонены больше чем на 10°, розовые — больше чем на 90°.');

    var segment=L.seg(ui.ctrl, 'Модель атома', [['nuc', 'ядерная (Резерфорд)'], ['th', '«пудинг» (Томсон)']], 'nuc', function (v) { S.model = v; reset(); });
    sl.Z = L.slider(ui.ctrl, { label: 'Заряд ядра фольги <i>Z</i>', min: 13, max: 92, step: 1, value: S.Z, fmt: function (v) { return v + ' (' + P.EL[v] + ')'; }, on: function (v) { S.Z = v; reset(); } });
    sl.E = L.slider(ui.ctrl, { label: 'Энергия α-частиц', min: 3, max: 9, step: 0.5, dec: 1, value: S.E, unit: 'МэВ', on: function (v) { S.E = v; reset(); } });
    var row = h('div', { class: 'row' }); ui.ctrl.appendChild(row);
    L.btn(row, 'Пуск: 1', function () { fire(1, true); }, 'amb sm'); L.btn(row, 'Пуск: 200', function () { fire(200, false); }, 'sm'); L.btn(row, 'Сначала', reset, 'sm ghost');
    var ro = L.ro(ui.ctrl, [['n', 'Выпущено частиц'], ['a10', 'Отклонились больше чем на 10°'], ['a90', 'Отброшены назад (больше 90°)'], ['d', 'Наименьшее сближение при лобовом ударе']]);
    function dpx() { return 7 * (S.Z / 79) * (5 / S.E); }
    function track(b) { // интегрирование движения в кулоновском поле (условные единицы)
      var d = dpx(), x = 70, y = CY + b, vx = 1, vy = 0, pts = [[x, y]], K = d / 2, dt = 1.2;
      for (var i = 0; i < 900; i++) {
        var rx = x - CX, ry = y - CY, r = Math.hypot(rx, ry), a = 0;
        if (S.model === 'nuc') a = K / (r * r); else if (r < R) a = 0.2 * K * r / (R * R * R); // размазанный заряд: поле слабое, вне атома его нет
        var step = Math.min(dt, Math.max(.05, r / 12)); vx += a * rx / r * step; vy += a * ry / r * step; x += vx * step; y += vy * step; pts.push([x, y]);
        if (x < 0 || x > 799 || y < 0 || y > 450 || (x>CX && (x-CX)**2+(y-CY)**2>=298**2)) break;
      }
      return { pts: pts, ang: Math.abs(Math.atan2(vy, vx)) * 180 / Math.PI };
    }
    function drawTrack(t, alpha) { g.strokeStyle = t.ang > 90 ? 'rgba(240,169,148,' + alpha + ')' : t.ang > 10 ? 'rgba(242,195,107,' + alpha + ')' : 'rgba(201,214,212,' + alpha * .6 + ')'; g.lineWidth = t.ang>10?2.5:1.8; g.beginPath(); t.pts.forEach(function (p, i) { i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.stroke(); }
    function fire(n, animate) {
      ctx.observed();
      if (!st.n) { g.clearRect(0, 0, 800, 450); preview.textContent = ''; }
      for (var i = 0; i < n; i++) { var b = (rnd() * 2 - 1) * 140; if (Math.abs(b) < .5) b = .5; var t = track(b); st.n++; if (t.ang > 10) st.a10++; if (t.ang > 90) st.a90++; if (animate && !anim.paused) live.push({ t: t, i: 0 }); else drawTrack(t, n > 1 ? .5 : .95); }
      show(); anim.kick();
    }
    function show() { ro('n', String(st.n)); ro('a10', st.a10 + (st.n ? ' (' + num(100 * st.a10 / st.n, 1) + ' %)' : '')); ro('a90', st.a90 + (st.n ? ' (' + num(100 * st.a90 / st.n, 1) + ' %)' : '')); ro('d', S.model === 'nuc' ? num(P.closestApproach(2, S.Z, S.E), 1) + ' фм' : '—'); ui.say('Выпущено ' + st.n + ', отброшено назад ' + st.a90 + '.'); }
    var preview=T(svg,392,41,'',{'text-anchor':'middle','font-size':21,fill:'#e8f4ff'});
    function reset() { rnd=P.rng(79);segment.set(S.model); st = { n: 0, a10: 0, a90: 0 }; live = []; g.clearRect(0, 0, 800, 450); atom.setAttribute('fill-opacity', S.model === 'th' ? .16 : 0); nuc.setAttribute('visibility', S.model === 'th' ? 'hidden' : 'visible'); lab.textContent = S.model === 'th' ? 'Томсон · заряд распределён по объёму' : 'Резерфорд · заряд сосредоточен в ядре'; [-80, 5, 80].forEach(function (b) { drawTrack(track(b), .97); }); preview.textContent = 'Три расчётные траектории'; show(); }
    var anim = L.loop(ui.scene, function (dt) {
      for (var j = live.length - 1; j >= 0; j--) { var o = live[j], n = Math.min(o.t.pts.length - 1, o.i + 14); g.strokeStyle = '#FFE9A8'; g.lineWidth = 2; g.beginPath(); g.moveTo(o.t.pts[o.i][0], o.t.pts[o.i][1]); for (var k = o.i + 1; k <= n; k++) g.lineTo(o.t.pts[k][0], o.t.pts[k][1]); g.stroke(); o.i = n; if (n >= o.t.pts.length - 1) live.splice(j, 1); }
    });
    reset();
    return { set: function (o) { if (o.model) { S.model = o.model; } if (o.Z) { S.Z = o.Z; sl.Z.set(o.Z); } if (o.E) { S.E = o.E; sl.E.set(o.E); } if (o.model || o.Z || o.E || o.reset) reset(); if (o.fire) fire(o.fire, o.fire === 1); }, get: function () { return st; } };
  };

  /* ============ АТОМ ВОДОРОДА ПО БОРУ ============ */
  QB.sims.bohr=function(host){
    const S={n:1,cloud:false},G=QB.G,ui=L.layout(host),sl={};
    const plot=s('g',{},ui.svg),marker=s('g',{},ui.svg);
    sl.n=L.slider(ui.ctrl,{label:'Энергетический уровень <i>n</i>',min:1,max:5,step:1,value:1,on:v=>{S.n=v;draw();}});
    const seg=L.seg(ui.ctrl,'Показать',[[false,'Орбиты Бора'],[true,'Облако ns']],false,v=>{S.cloud=v;draw();});
    const ro=L.ro(ui.ctrl,[['E','Энергия <i>E<sub>n</sub></i>'],['r','Радиус по Бору'],['ion','Для ионизации'],['st','Состояние']]);
    const center=208;
    const Y=n=>65+321/n**2;
    const note=h('p',{class:'cell-state'});ui.ctrl.append(note);
    const text=(x,y,title,size=21,color='#e9f2ff',align='middle')=>G.f(x,y,title,{s:size,f:color,a:align,w:500});
    const cache=new Map();
    function density(n){
      if(cache.has(n))return cache.get(n);
      const radial=2.6*n*n+3*n;
      const indices=Array.from({length:331},(_,i)=>{
        const r=radial*i/330;
        const relative=(P.hydrogenS(n,r)/P.hydrogenS(n,0))**2;
        const opacity=Math.pow(relative,.18)*Math.min(1,(330-i)*.1);
        return '<stop offset="'+(i/330).toFixed(5)+'" stop-color="#87eede" stop-opacity="'+opacity.toFixed(4)+'"/>';
      });
      const d='<defs><radialGradient id="kv-hs">'+indices.join('')+'</radialGradient></defs>'+
        G.circ(center,217,185,'url(#kv-hs)')+text(center,432,'Срез '+n+'s  ·  радиус окна '+num(radial*P.bohrR(1),2)+' нм',19);
      cache.set(n,d);return d;
    }
    let angle=0;
    function place(){
      if(!S.cloud)marker.setAttribute('transform','translate('+center+' 217) rotate('+angle+') translate('+(7.25*S.n*S.n)+' 0) rotate('+(-angle)+')');
    }
    const anim=L.loop(ui.scene,dt=>{angle=(angle+dt*136/(S.n**1.55))%360;place();});
    function draw(){
      let panel=G.rect(0,0,800,450,'url(#kv-bench)',{rx:0});
      if(S.cloud)panel+=density(S.n);
      else{
        for(let n=1;n<=5;n++)panel+=G.circ(center,217,7.25*n*n,'none',n===S.n?{s:'#ffcf77',sw:2.5}:{s:'#7c9dbd',d:'4 6',sw:1.6});
        panel+=text(center,432,'Орбита  ·  модель Бора',21);
      }
      ui.bar.querySelector('.run-motion').hidden=S.cloud;
      panel+=G.circ(center,217,S.cloud?3.2:2.8,'url(#kv-p)')+text(590,38,'Ионизация · E = 0',21,'#ffda8f')+
        G.line(437,65,780,65,1,'#eed59f',1.8,'5 5');
      const labels=[null,386,290,230,170,110];
      for(let n=1;n<=5;n++){
        const y=Y(n),ly=labels[n];
        const chosen=n===S.n,c=chosen?'#78f0da':'#b6cce2';
        panel+=G.line(431,y,519,y,1,c,chosen?4:2)+
          G.path('M519 '+y+'L584 '+ly+'H599',c,chosen?2.5:1.5)+
          text(614,ly+6,'n = '+n,18,c,'start')+text(781,ly+6,num(P.bohrE(n),2)+' эВ',18,c,'end');
        if(chosen)panel+=G.circ(464,y,5,c);
      }
      plot.innerHTML=panel;
      marker.innerHTML=S.cloud?'':G.electron(0,0,S.n===1?3.7:8);
      const E=P.bohrE(S.n);
      ro('E',num(E)+' эВ');ro('r',num(P.bohrR(S.n),3)+' нм');ro('ion',num(-E)+' эВ');ro('st',S.n===1?'основное':'возбуждённое');
      seg.set(S.cloud);place();anim.kick();
      note.textContent=S.cloud?'Показан срез s-орбитали с увеличением для этого уровня. Светлее там, где выше плотность вероятности. Для сравнения размеров смотрите радиус окна.':
        'Круги показаны в одном масштабе. В модели Бора радиус растёт как квадрат номера уровня. У реального электрона нет заданной круговой траектории.';
      ui.say('Уровень '+S.n+', энергия '+num(E)+' эВ.');
    }
    draw();return api(S,sl,draw);
  };

  /* ============ ПЕРЕХОДЫ И СПЕКТРЫ ============ */
  QB.sims.spectrum=function(host){
    const S={from:3,to:2,view:'em'},ui=L.layout(host),sl={},G=QB.G;
    const lx=l=>376+(l-380)/400*392;
    const text=(x,y,t,size=21,color='#e7f2ff',a='middle')=>G.f(x,y,t,{a,s:size,f:color,w:550});
    const Y=[null,390,246,175,129,94,63];
    const bg=G.rect(0,0,800,450,'url(#kv-bench)',{rx:0})+
      text(170,35,'Уровни водорода',21)+text(572,95,'Видимый диапазон',22);
    sl.from=L.slider(ui.ctrl,{label:'Начальный уровень <i>n</i>',min:1,max:6,value:3,on:v=>{S.from=v;sync();}});
    sl.to=L.slider(ui.ctrl,{label:'Конечный уровень <i>n</i>',min:1,max:6,value:2,on:v=>{S.to=v;sync();}});
    function sync(){
      if(S.from!==S.to)S.view=S.from>S.to?'em':'ab';
      draw();
    }
    const seg=L.seg(ui.ctrl,'Направление перехода',[['em','Испускание'],['ab','Поглощение']],'em',v=>{
      if(S.from!==S.to&&(v==='ab')!==(S.from<S.to)){
        [S.from,S.to]=[S.to,S.from];
        sl.from.set(S.from);sl.to.set(S.to);
      }
      S.view=v;draw();
    });
    const ro=L.ro(ui.ctrl,[['proc','Переход'],['E','Энергия фотона'],['lam','Длина волны'],['nu','Частота'],['ser','Серия'],['reg','Диапазон']]);
    ui.cap('Для наглядности верхние уровни раздвинуты. Полоса для сравнения показывает четыре видимые линии серии Бальмера.');
    const rainbow=Array.from({length:200},(_,i)=>G.rect(lx(380+2*i),128,2.25,135,P.rgb(380+2*i),{rx:0})).join('');
    function draw(){
      const ab=S.view==='ab',same=S.from===S.to;
      seg.set(S.view);
      const t=!same&&P.transition(S.from,S.to);
      let svg=bg;
      for(let i=1;i<=6;i++){
        const sel=i===S.from||i===S.to;
        const col=sel?'#ffda8c':'#a0bad2';
        svg+=G.line(89,Y[i],305,Y[i],1,col,sel?4:2)+text(46,Y[i]+7,'n = '+i,19,col);
      }
      svg+=G.rect(368,120,408,152,'#030917',{rx:10,s:'#486783',sw:1.4});
      if(ab)svg+=rainbow;
      for(let i=3;i<=6;i++){
        const l=P.transition(i,2).lambda;
        svg+=G.rect(lx(l)-2,128,4,135,ab?'#060b16':P.rgb(l),{rx:0,op:ab?1:.78});
      }
      for(const l of [400,500,600,700])svg+=G.line(lx(l),265,lx(l),277,1,'#9db7d2',1.6)+text(lx(l),300,l,18,'#c0d5e7');
      svg+=text(775,300,'нм',17,'#c0d5e7','end');
      if(same) {
        for(const k of ['E','lam','nu','ser','reg'])ro(k,'—');
        ro('proc','нет перехода');
        svg+=text(568,369,'Выберите разные уровни');
        ui.say('Уровни совпадают. Нет перехода.');
      }else{
        const Y1=Y[S.from],Y2=Y[S.to],color=t.color?P.rgb(t.lambda):'#c9d6d4';
        svg+=G.arrow(187,Y1,187,Y2,1,t.absorption?'#80ffe6':'#ffc35c',4)+
          G.wave(t.absorption?301:208,(Y1+Y2)/2,t.absorption?208:301,(Y1+Y2)/2,3.5,9,color,3.8);
        const proc=t.absorption?'Поглощение':'Испускание',wave=num(t.lambda,t.lambda<1000?1:0)+' нм';
        svg+=text(554,362,wave+' · '+(t.color||t.region),23);
        if(t.color){
          svg+=G.rect(lx(t.lambda)-4,127,8,138,ab?'#030512':color,{rx:0,s:'#fff',sw:1.2})+
            G.arrow(lx(t.lambda),105,lx(t.lambda),123,1,'#fff',2);
          svg+=text(559,396,ab?'Видна тёмная линия':'Видна яркая линия',19,'#c9dcef');
        }else svg+=text(561,396,t.lambda<380?'Левее видимого диапазона':'Правее видимого диапазона',19,'#c9dcef');
        ro('proc',proc);ro('E',num(t.E,t.E<1?3:2)+' эВ');ro('lam',wave);ro('nu',QB.sci(t.nu)+' Гц');
        ro('ser',t.series);ro('reg',t.region+(t.color?', '+t.color:''));
        ui.say(proc+', '+wave+', '+t.region+'.');
      }
      ui.svg.innerHTML=svg;
    }
    draw();return api(S,sl,draw);
  };

  /* ============ ЛАЗЕР ============ */
  QB.sims.laser=function(host) {
    const S={pump:0,mirrors:true},ui=L.layout(host),svg=ui.svg,sl={},G=QB.G;
    const text=(x,y,t,size=22,color='#e7f2ff',a='middle')=>G.f(x,y,t,{a,s:size,f:color,w:550});
    const metal='url(#kv-metal)',gold='url(#kv-brass)';
    const enclosure=G.rect(0,0,800,450,'url(#kv-bench)',{rx:0})+
      G.rect(86,139,505,185,'#050d1b',{rx:15,s:'#457094',sw:2})+
      G.rect(95,146,488,168,'url(#kv-glass)',{rx:13})+
      G.path('M120 152H566M120 307H566','#9ed5f6',2,{op:.56})+
      G.rect(116,79,445,44,metal,{rx:11})+
      G.rect(133,84,411,32,'#1b2347',{rx:11})+
      G.rect(111,81,26,40,gold,{rx:6})+G.rect(541,81,26,40,gold,{rx:6})+
      text(338,53,'Лампа накачки',23)+text(338,354,'Активная среда',21,'#c8ddf1');
    const mirrors=G.rect(46,123,21,214,metal,{rx:6})+G.rect(65,126,6,208,'#b1efe1',{rx:2})+
      G.rect(610,123,19,214,'url(#kv-glass)',{rx:6,s:'#a9e8fd',sw:2})+G.rect(609,127,5,206,'#9edec9',{rx:3})+
      G.path('M59 340V370H79M620 340V370H650','#84a6c8',2)+
      text(27,404,'Зеркало',22,'#e6f4ff','start')+text(767,404,'Полупрозрачное зеркало',22,'#e6f4ff','end');
    const base=s('g',{},svg),atoms=s('g',{},svg),rays=s('g',{},svg);
    let output=0,excited=0;
    sl.pump=L.slider(ui.ctrl,{label:'Мощность накачки',min:0,max:100,step:5,value:0,unit:'%',on:v=>{S.pump=v;draw();}});
    const seg=L.seg(ui.ctrl,'Зеркала резонатора',[[true,'Установлены'],[false,'Убраны']],true,v=>{S.mirrors=v;draw();});
    const ro=L.ro(ui.ctrl,[['ex','Возбуждённые атомы'],['inv','Инверсия'],['gain','За один обход'],['out','На выходе']]);
    const hint=h('p',{class:'cell-state'});
    ui.ctrl.append(hint);
    ui.cap('Светлые точки обозначают возбуждённые атомы. Жёлтым показано спонтанное излучение, красным — свет вдоль оси.');
    // Установившийся режим. Доля возбуждённых без генерации R/(R+1).
    // Нормировка мощности даёт инверсию выше 50 % и порог резонатора при 70 %.
    // При генерации инверсия фиксирована потерями. Избыток накачки питает пучок.
    function draw(){
      const state=P.laser(S.pump,S.mirrors),{on,inverse}=state;
      output=state.output;
      excited=Math.round(56*state.fraction);
      const pump=G.rect(135,87,409,26,'#bf95ff',{rx:11,op:(.08+.9*S.pump/100)})+
        G.rect(137,91,404,9,'#ffeeff',{rx:4,op:S.pump/140});
      let beam='';
      if(on){
        beam+=G.rect(633,220,167,20,'#ff6935',{rx:1,op:.15+.42*output})+
          G.rect(633,226,167,8,'#ffba8f',{rx:1,op:.55+.4*output})+text(708,201,'Пучок',21,'#ffcc9d');
      }
      base.innerHTML=enclosure+pump+(S.mirrors?mirrors:text(414,407,'Зеркала убраны',20,'#ffdfae'))+beam;
      let cloud='';
      for(let i=0;i<56;i++){
        const high=(i*23)%56<excited;
        const x=128+(i%14)*32.5,y=170+Math.floor(i/14)*40;
        cloud+=G.circ(x,y,high?9:7.2,high?'url(#kv-n)':'#355572',{s:high?'#c3fff4':'#5e82a5',sw:1.7});
      }
      atoms.innerHTML=cloud;
      seg.set(S.mirrors);
      ro('ex',excited+' из 56');ro('inv',inverse?'есть':'нет',!inverse);
      ro('gain',!S.mirrors?'нет обхода':state.balance?'баланс потерь':'свет ослабевает');
      ro('out',on?'есть пучок':'луча нет',!on);
      hint.textContent=!S.pump?'Увеличьте накачку. Энергия лампы переводит атомы в верхнее состояние.':
        !inverse?'Для инверсии на верхнем уровне должно оказаться больше половины атомов.':
        !S.mirrors?'Свет усиливается за один проход, но без обратной связи устойчивой генерации нет.':
        !on?'Инверсия уже есть. Чтобы началась генерация, усиление за обход должно превысить потери.':
        'В установившемся режиме усиление компенсирует потери. Избыток мощности накачки питает выходной пучок.';
      ui.say(hint.textContent);
      anim.kick();
    }
    const anim=L.loop(ui.scene,(dt,time)=>{
      let path='';
      const t=time+.51;
      for(let i=0;i<excited/2;i++){
        const j=(i*39)%56, x=128+j%14*32.5, y=170+Math.floor(j/14)*40;
        const f=(t*1.25+i*.38196)%1,angle=2.4*i+Math.floor(t*1.25+i*.38196)*.92;
        const dx=Math.cos(angle),dy=Math.sin(angle),d=9+f*25;
        path+=G.line(x+d*dx,y+d*dy,x+(d+9)*dx,y+(d+9)*dy,1-f,'#ffd280',2.6);
      }
      if(output>0) for(let i=0;i<8+output*24;i++){
        const x=68+(1-Math.abs(((t*1.4+i*.381966)%2)-1))*540,y=220+7*(i%4);
        path+=G.line(x,y,x+15,y,.9,'#ff9d7c',4);
      }
      rays.innerHTML=path;
    });
    draw();return api(S,sl,draw);
  };
})();
