/* DOCENAR • КВАНТ — модели частей III и IV: ядро, энергия связи, реакции, распад, дозы, цепная реакция, синтез, треки, выбор модели, итоговый кейс */
(function () {
  'use strict';
  var QB = window.QB, h = QB.h, s = QB.s, P = QB.P, L = QB.L, num = QB.num, nuc = function (A, Z, X) { return QB.nuc(A, Z, X); };
  var FONT = 'Golos Text,Segoe UI,sans-serif';
  function T(svg, x, y, t, a) { a = a || {}; a.x = x; a.y = y; a.fill = a.fill || '#C9D6D4'; a['font-size'] = a['font-size'] || 18; a['font-family'] = FONT; return s('text', a, svg, t); }
  function clear(g) { while (g.firstChild) g.removeChild(g.firstChild); }
  function api(S, sl, upd) { return { set: function (o) { for (var k in o) if (k in S) { S[k] = o[k]; if (sl[k]) sl[k].set(o[k]); } upd(); }, get: function () { return S; } }; }
  function light(host, ratio) { var left = h('div'), ctrl = h('div', { class: 'ctrl' }); host.appendChild(h('div', { class: 'lab' }, [left, ctrl])); return { left: left, ctrl: ctrl }; }

  /* ============ СОСТАВ ЯДРА ============ */
  QB.sims.nucleus = function (host) {
    var S = { Z: 6, N: 6 }, ui = L.layout(host), svg = ui.svg, sl = {}, g = s('g', {}, svg);
    const G=QB.G;
    ui.cap('Заряд задают протоны. Изменение числа нейтронов при том же заряде даёт другой изотоп. Модель не проверяет существование или устойчивость ядра.');
    sl.Z = L.slider(ui.ctrl, { label: 'Число протонов <i>Z</i>', min: 1, max: 92, step: 1, value: 6, on: function (v) { S.Z = v; upd(); } });
    sl.N = L.slider(ui.ctrl, { label: 'Число нейтронов <i>N</i>', min: 0, max: 146, step: 1, value: 6, on: function (v) { S.N = v; upd(); } });
    var ro = L.ro(ui.ctrl, [['el', 'Элемент'], ['A', 'Массовое число <i>A</i> = <i>Z</i> + <i>N</i>'], ['q', 'Заряд ядра'], ['e', 'Электронов в нейтральном атоме']]);
    var row = h('div', { class: 'row' }); ui.ctrl.appendChild(h('div', { style: 'font-size:.86rem;font-weight:500', text: 'Изотопы для сравнения' })); ui.ctrl.appendChild(row);
    [[1, 0, 'протий'], [1, 1, 'дейтерий'], [1, 2, 'тритий'], [6, 6, 'C-12'], [6, 8, 'C-14'], [92, 143, 'U-235'], [92, 146, 'U-238']].forEach(function (p) { L.btn(row, p[2], function () { S.Z = p[0]; S.N = p[1]; sl.Z.set(p[0]); sl.N.set(p[1]); upd(); }, 'sm'); });
    function upd() {
      const A=S.Z+S.N;
      const font=(x,y,t,size=23,color='#e6f1ff',a='middle')=>G.f(x,y,t,{s:size,f:color,a,w:560});
      const radius=Math.min(46,158/(1.08*Math.sqrt(A)+1));
      g.innerHTML=G.rect(0,0,800,450,'url(#kv-bench)',{rx:0})+
        G.circ(221,216,174,'none',{s:'#2b4968',d:'4 9',sw:1.5})+G.nuc(221,216,S.Z,S.N,radius)+
        G.line(425,60,425,382,1,'#4e7091',1.5)+
        font(609,180,P.EL[S.Z],85)+font(540,123,String(A),34,'#c6d9e9','end')+font(540,189,String(S.Z),34,'#ffba72','end')+
        font(610,247,P.ELN[S.Z]+'-'+A,26)+font(610,329,'A = '+S.Z+' + '+S.N+' = '+A,25,'#c5ddeb')+
        G.circ(96,412,12,'url(#kv-p)')+font(118,420,'Протоны · '+S.Z,21,'#fbd4af','start')+
        G.circ(274,412,12,'url(#kv-n)')+font(296,420,'Нейтроны · '+S.N,21,'#bff5ed','start');
      ro('el', P.ELN[S.Z] + ' (' + P.EL[S.Z] + ')'); ro('A', String(S.Z + S.N)); ro('q', '+' + S.Z + '<i>e</i>'); ro('e', String(S.Z));
      ui.say(P.ELN[S.Z] + '-' + (S.Z + S.N) + ': протонов ' + S.Z + ', нейтронов ' + S.N + '.');
    }
    upd(); return api(S, sl, upd);
  };

  /* ============ ДЕФЕКТ МАСС ============ */
  QB.sims.massdefect = function (host) {
    var list = P.NUC.filter(function (n) { return n.A > 1; }), S = { i: 3 }, ui = light(host), box = h('div', { class: 'card flat', style: 'margin:0' }), sel = h('select', { class: 'inp', 'aria-label': 'Нуклид' }, list.map(function (n, i) { return h('option', { value: i, text: P.ELN[n.Z] + '-' + n.A + ' (' + n.sym + ')' }); }));
    ui.left.appendChild(box); ui.ctrl.appendChild(h('label', {}, [h('div', { style: 'font-size:.86rem;font-weight:500;margin-bottom:.25em', text: 'Выберите нуклид' }), sel]));
    sel.onchange = function () { S.i = +sel.value; upd(); };
    var ro = L.ro(ui.ctrl, [['dm', 'Дефект масс Δ<i>m</i>'], ['E', 'Энергия связи'], ['EA', 'Удельная энергия связи'], ['pc', 'Относительный дефект масс']]);
    ui.ctrl.appendChild(h('p', { class: 'note', html: 'Используем атомные массы AME 2020. Массы электронов сокращаются, если взять атом водорода <i>m</i><sub>H</sub> вместо протона. На экране числа округлены. Энергии связи электронов не учитываем. 1 а.е.м. ↔ 931,5 МэВ.' }));
    function upd() {
      var n = list[S.i], N = n.A - n.Z, b = P.binding(n.Z, n.A, n.M), parts = n.Z * P.C.mH + N * P.C.mn; sel.value = S.i;
      box.innerHTML = '';
      box.appendChild(h('div', { class: 'eq', raw: nuc(n.A, n.Z, n.sym) + '<span style="font-size:.9rem;color:#4A5A60">' + 'Протоны · ' + n.Z + '  /  Нейтроны · ' + N + '</span>' }));
      box.appendChild(h('div', { class: 'tw' }, h('table', { class: 't' }, [
        h('tr', {}, [h('td', { html: n.Z + ' · <i>m</i><sub>H</sub> = ' + n.Z + ' · 1,007825…' }), h('td', { text: num(n.Z * P.C.mH, 6) + ' а.е.м.' })]),
        h('tr', {}, [h('td', { html: N + ' · <i>m</i><sub>n</sub> = ' + N + ' · 1,0086649…' }), h('td', { text: num(N * P.C.mn, 6) + ' а.е.м.' })]),
        h('tr', {}, [h('td', { html: '<b>Частицы по отдельности</b>' }), h('td', { html: '<b>' + num(parts, 6) + ' а.е.м.</b>' })]),
        h('tr', {}, [h('td', { html: '<b>Масса атома</b> (таблица)' }), h('td', { html: '<b>' + num(n.M, 6) + ' а.е.м.</b>' })]),
        h('tr', {}, [h('td', { html: 'Δ<i>m</i> = разность' }), h('td', { html: '<b style="color:#8A5A10">' + num(b.dm, 6) + ' а.е.м.</b>' })])
      ])));
      var G = QB.G;
      var sv = G.f(300, 28, 'При связывании выделяется энергия', { s: 21, a: 'middle', w: 600 });
      sv += G.nuc(125, 117, n.Z, N, Math.min(23,60/(Math.sqrt(n.A)+1))) + G.f(125, 210, n.sym + '-' + n.A, { s: 23, a: 'middle' });
      sv += G.line(260, 80, 550, 80, 1, G.C.vio, 3) + G.line(260, 175, 550, 175, 1, G.C.teal, 3);
      sv += G.arrow(420, 85, 420, 170, 1, G.C.ter, 3) + G.f(265, 64, 'свободные составляющие', { s: 17 });
      sv += G.f(265, 205, 'связанный атом', { s: 17 }) + G.f(440, 130, num(b.E, 1), { s: 23, w: 600 }) + G.f(440, 153, 'МэВ', { s: 18 });
      sv += G.f(300, 250, 'Не в масштабе · Δm = ' + num(b.dm, 6) + ' а.е.м.', { s: 18, a: 'middle' });
      box.appendChild(h('div', { raw: '<svg viewBox="0 0 600 270" role="img" tabindex="0" aria-label="Энергия связи выбранного нуклида" style="width:100%;height:auto">' + sv + '</svg>' }));
      ro('dm', num(b.dm, 6) + ' а.е.м.'); ro('E', num(b.E, 1) + ' МэВ'); ro('EA', num(b.perA, 2) + ' МэВ/нуклон'); ro('pc', num(100*b.dm/parts, 2) + ' %');
    }
    upd(); return { set: function (o) { if (o.sym) { var k = list.findIndex(function (n) { return n.sym === o.sym && n.A === o.A; }); if (k >= 0) S.i = k; } upd(); }, get: function () { return list[S.i]; } };
  };

  /* ============ УДЕЛЬНАЯ ЭНЕРГИЯ СВЯЗИ ============ */
  QB.sims.bindcurve = function (host) {
    var list = P.NUC.filter(function (n) { return n.A > 1; }), S = { i: 12 }, ui = light(host);
    var pl = L.plot(ui.left, { x0: 0, x1: 240, y0: 0, y1: 9.2, w: 660, h: 400, xt: [0, 40, 80, 120, 160, 200, 240], yt: [0, 2, 4, 6, 8], xl: 'массовое число A', yl: 'Eсв / A, МэВ на нуклон', alt: 'График удельной энергии связи от массового числа' });
    var curve = [], A; for (A = 16; A <= 240; A += 2) curve.push([A, P.semf(A)]);
    var sel = h('select', { class: 'inp', 'aria-label': 'Нуклид' }, list.map(function (n, i) { return h('option', { value: i, text: P.ELN[n.Z] + '-' + n.A }); }));
    ui.ctrl.appendChild(h('label', {}, [h('div', { style: 'font-size:.86rem;font-weight:500;margin-bottom:.25em', text: 'Отметить ядро на графике' }), sel])); sel.onchange = function () { S.i = +sel.value; upd(); };
    const refs=h('div',{class:'row nucleus-keys'});
    for(const key of ['H2','He4','C12','Fe56','Ni62','U238']){
      const idx=list.findIndex(n=>n.sym+n.A===key);
      if(idx<0)continue;
      const n=list[idx];
      L.btn(refs,n.sym+'-'+n.A,()=>{S.i=idx;upd();},'sm').dataset.nuclide=idx;
    }
    ui.ctrl.append(refs);
    var ro = L.ro(ui.ctrl, [['EA', 'Удельная энергия связи'], ['E', 'Полная энергия связи'], ['gain', 'До максимума (Ni-62) не хватает'], ['way', 'Область кривой']]);
    ui.ctrl.appendChild(h('p', { class: 'note', html: 'Точки — расчёт по табличным массам. Плавная линия для <i>A</i> ≥ 16 — полуэмпирическая формула, она сглаживает индивидуальные особенности ядер. Стрелки показывают общую тенденцию. Для конкретной реакции нужно сравнить полные энергии связи.' }));
    function upd() {
      for(const b of refs.children)b.setAttribute('aria-pressed',String(S.i===+b.dataset.nuclide));
      pl.clear(); sel.value = S.i; pl.path(curve, { stroke: '#9FB2B4', 'stroke-width': 2 });
      var best = P.binding(28, 62, P.nuclide('Ni', 62).M).perA;
      list.forEach(function (n, i) {
        var b = P.binding(n.Z, n.A, n.M), id = n.sym + n.A;
        pl.dot(n.A, b.perA, { r: i === S.i ? 8 : 4, fill: i === S.i ? '#D8922C' : '#087F78' });
        if (i === S.i) {
          var rightEdge = n.A > 205, fe = n.A>46&&n.A<68;
          pl.text(rightEdge ? n.A - 7 : fe ? n.A - 5 : n.A + 6, fe ? b.perA - 0.55 : rightEdge ? b.perA - 0.18 : b.perA + 0.12, n.sym + '-' + n.A, {
            'text-anchor': (rightEdge || fe) ? 'end' : 'start',
            'font-weight': i === S.i ? 700 : 400
          });
        }
      });
      pl.text(24, 2.2, 'синтез лёгких →', { fill: '#55478A', style: 'font-weight:600' }); pl.text(232, 6.6, '← деление тяжёлых', { fill: '#96402E', 'text-anchor': 'end', style: 'font-weight:600' });
      var n = list[S.i], b = P.binding(n.Z, n.A, n.M);
      ro('EA', num(b.perA, 2) + ' МэВ'); ro('E', num(b.E, 1) + ' МэВ'); ro('gain', num(Math.max(0, best - b.perA), 2) + ' МэВ на нуклон'); ro('way', n.A < 50 ? 'лёгкие ядра' : n.A > 70 ? 'спад к тяжёлым ядрам' : 'около вершины');
    }
    upd(); return { set: function (o) { if (o.sym) { var k = list.findIndex(function (n) { return n.sym === o.sym && n.A === o.A; }); if (k >= 0) S.i = k; } upd(); }, get: function () { return list[S.i]; } };
  };

  /* ============ КОНСТРУКТОР ЯДЕРНЫХ РЕАКЦИЙ ============ */
  var RX = [
    { t: 'Первая искусственная ядерная реакция (Э. Резерфорд, 1919)', l: [[14, 7, 'N'], [4, 2, 'He']], r: [[17, 8, 'O'], null], x: [1, 1] },
    { t: 'Открытие нейтрона (Дж. Чедвик, 1932)', l: [[9, 4, 'Be'], [4, 2, 'He']], r: [[12, 6, 'C'], null], x: [1, 0] },
    { t: 'Искусственная радиоактивность (И. и Ф. Жолио-Кюри, 1934)', l: [[27, 13, 'Al'], [4, 2, 'He']], r: [[30, 15, 'P'], null], x: [1, 0] },
    { t: 'Расщепление лития ускоренными протонами (Кокрофт и Уолтон, 1932)', l: [[7, 3, 'Li'], [1, 1, 'H']], r: [[4, 2, 'He'], null], x: [4, 2] },
    { t: 'Реакция синтеза дейтерия и трития', l: [[2, 1, 'H'], [3, 1, 'H']], r: [[4, 2, 'He'], null], x: [1, 0] },
    { t: 'Один из каналов деления урана-235', l: [[235, 92, 'U'], [1, 0, 'n']], r: [[141, 56, 'Ba'], null, [1, 0, 'n'], [1, 0, 'n'], [1, 0, 'n']], x: [92, 36] }
  ];
  QB.sims.reaction = function (host, opts, ctx) {
    var S = { i: 0, A: 1, Z: 0 }, box = h('div', { class: 'card flat' }), fb = h('div', { 'aria-live': 'polite' }), sl = {}, ctrl = h('div', { class: 'ctrl', style: 'max-width:520px' });
    var sel = h('select', { class: 'inp', style: 'max-width:100%', 'aria-label': 'Реакция' }, RX.map(function (r, i) { return h('option', { value: i, text: (i + 1) + '. ' + r.t }); })); sel.onchange = function () { S.i = +sel.value; fb.innerHTML = ''; upd(); };
    ctrl.prepend(h('label',{},[h('span',{text:'Реакция'}),sel]));
    host.append(h('div',{class:'lab lab-reaction'},[box,ctrl]));
    sl.A = L.slider(ctrl, { label: 'Массовое число неизвестной частицы <i>A</i>', min: 0, max: 100, step: 1, value: 1, on: function (v) { S.A = v; fb.innerHTML = ''; upd(); } });
    sl.Z = L.slider(ctrl, { label: 'Зарядовое число <i>Z</i>', min: -1, max: 40, step: 1, value: 0, on: function (v) { S.Z = v; fb.innerHTML = ''; upd(); } });
    L.btn(ctrl, 'Проверить законы сохранения', check, 'pri'); host.appendChild(fb);
    function name(A, Z) { return A === 1 && Z === 0 ? 'n' : A === 0 && Z === -1 ? 'e' : A === 1 && Z === 1 ? 'p' : Z >= 1 && Z < P.EL.length ? P.EL[Z] : '?'; }
    function side(arr) { return arr.map(function (p) { return p ? nuc(p[0], p[1], p[2]) : '<span style="background:#FBF0DC;border:2px dashed #D8922C;border-radius:8px;padding:.1em .35em">' + nuc(S.A, S.Z, 'X') + '</span>'; }).join(' + '); }
    function sums(arr) { var a = 0, z = 0; arr.forEach(function (p) { a += p ? p[0] : S.A; z += p ? p[1] : S.Z; }); return [a, z]; }
    function upd() {
      var r = RX[S.i], sL = sums(r.l), sR = sums(r.r); sel.value = S.i; box.innerHTML = '';
      var G = QB.G, sv = '';
      ['A: число нуклонов', 'Z: заряд в единицах e'].forEach(function (label, j) {
        var max = Math.max(1, Math.abs(sL[j]), Math.abs(sR[j])), y = 55 + j * 120;
        sv += G.f(20, y - 20, label, { s: 20, w: 600 });
        sv += G.line(300, y - 5, 300, y + 70, 1, G.C.ink2, 1, '4 4');
        sv += G.rect(300 - 227 * Math.abs(sL[j]) / max, y, 227 * Math.abs(sL[j]) / max, 25, G.C.vio);
        sv += G.rect(300, y + 35, 227 * Math.abs(sR[j]) / max, 25, sL[j] === sR[j] ? G.C.teal : G.C.ter);
        sv += G.f(20, y + 22, sL[j], { s: 20 }) + G.f(580, y + 57, sR[j], { s: 20, a: 'end' });
      });
      sv += G.f(300, 280, 'До реакции   /   После с частицей X', { s: 21, a: 'middle' });
      box.appendChild(h('div', { raw: '<svg viewBox="0 0 600 300" role="img" tabindex="0" aria-label="Баланс массовых чисел и зарядов" style="width:100%;height:auto">' + sv + '</svg>' }));
      box.appendChild(h('div', { class: 'eq equation-rx', raw: side(r.l) + ' → ' + side(r.r) }));
      box.appendChild(h('div', { class: 'tw' }, h('table', { class: 't' }, [h('tr', {}, [h('th', { text: 'Баланс' }), h('th', { text: 'Слева' }), h('th', { text: 'Справа' })]),
        h('tr', {}, [h('td', { text: 'Сумма A' }), h('td', { text: sL[0] }), h('td', { text: sR[0] + (sL[0] === sR[0] ? ' ✓' : ' ✗') })]),
        h('tr', {}, [h('td', { text: 'Сумма Z' }), h('td', { text: sL[1] }), h('td', { text: sR[1] + (sL[1] === sR[1] ? ' ✓' : ' ✗') })])])));
    }
    function check() {
      var r = RX[S.i], ok = S.A === r.x[0] && S.Z === r.x[1]; fb.innerHTML = '';
      fb.appendChild(h('div', { class: 'fb ' + (ok ? 'ok' : 'no'), html: ok ? '<b class="tag">✓ Оба закона сохранения выполнены</b>Неизвестная частица: ' + nuc(S.A, S.Z, name(S.A, S.Z)) + (name(S.A, S.Z) === 'n' ? ' — нейтрон' : name(S.A, S.Z) === 'p' ? ' — протон (ядро водорода)' : ' — ' + P.ELN[S.Z]) + '.' : '<b class="tag">✗ Суммы слева и справа не совпадают</b>Сравните строки таблицы: сначала подберите <i>A</i>, затем <i>Z</i>.' }));
      if (ok) { ctx.observed();ctx.st.rx = ctx.st.rx || {}; ctx.st.rx[S.i] = 1; ctx.save(); if (Object.keys(ctx.st.rx).length >= 4) ctx.badge('control'); }
    }
    upd(); return { set: function (o) { for (var k in o) if (k in S) { S[k] = o[k]; if (sl[k]) sl[k].set(o[k]); } fb.innerHTML = ''; upd(); if (o.check) check(); }, get: function () { return S; } };
  };

  /* ============ ЦЕПОЧКА РАСПАДОВ ============ */
  QB.sims.decaychain=function(host,opts,ctx) {
    const START=[[92,238],[90,232],[88,226],[6,14],[27,60],[53,131]];
    const known='abbaaaaabbabba';
    const ui=light(host);
    const el=p=>P.EL[p.Z]||'X',title=p=>(P.ELN[p.Z]||'элемент '+p.Z)+'-'+p.A;
    const sel=h('select',{class:'inp','aria-label':'Исходное ядро'},START.map(([Z,A],i)=>h('option',{value:i,text:title({Z,A})})));
    const cur=h('div',{class:'eq'}),path=h('div',{class:'chain-path'}),info=h('div',{'aria-live':'polite'});
    const legend=h('p',{class:'note'}),tally=h('div',{class:'row'});
    const row=h('div',{class:'row'});
    ui.ctrl.append(h('label',{},[h('span',{text:'Исходное ядро'}),sel]),cur,row);
    const plot=h('div');
    ui.left.append(plot,legend);
    const buttons=[['a','α-распад'],['b','β<sup>−</sup>-распад'],['g','γ-излучение']];
    for(const [k,name] of buttons)L.btn(row,name,()=>add(k),'sm');
    const undo=L.btn(row,'Шаг назад',()=>{trace=trace.slice(0,-1);draw();},'sm ghost');
    L.btn(ui.ctrl,'Показать реальный ряд урана-238',()=>{load(0,known);},'sm pri');
    ui.ctrl.append(info);
    host.append(h('div',{class:'chain'},[h('h3',{text:'Цепочка превращений'}),path,tally]));
    sel.onchange=()=>load(+sel.value,'');
    let trace='',base=0,nodes=[];
    function load(start,steps,persist=true){
      base=Math.max(0,Math.min(START.length-1,start));
      sel.value=base;
      trace=steps.slice(0,60);
      draw(persist);
    }
    function add(k){
      if(trace.length===60){
        info.replaceChildren(h('p',{class:'input-error',text:'Уже 60 шагов. Вернитесь на шаг назад или начните с другого ядра.'}));return;
      }
      const next=trace+k;
      trace=next;
      draw();
      if(trace===next)ctx.observed();
    }
    function draw(persist=true){
      const [Z,A]=START[base];
      info.replaceChildren();
      nodes=[{A,Z}];
      let warning='';
      for(const k of trace){
        const p=nodes[nodes.length-1];
        const q=P.decayStep(p.Z,p.A,{a:'alpha',b:'beta',g:'gamma'}[k]);
        if(q.Z<1||q.A<1||q.Z>q.A||q.Z>=P.EL.length){
          warning=q.Z>=P.EL.length?'Этот элемент выходит за пределы таблицы модели.':'Так не получится. Проверьте число протонов и нейтронов.';
          trace=trace.slice(0,nodes.length-1);break;
        }
        nodes.push({...q,k});
      }
      if(persist){ctx.st.chain={base,trace};ctx.save();}
      undo.disabled=!trace;
      const last=nodes[nodes.length-1];
      cur.replaceChildren(h('span',{raw:nuc(last.A,last.Z,el(last))}),h('span',{class:'chain-name',text:title(last)}));
      path.replaceChildren();
      nodes.forEach(p=>{
        if(p.k)path.append(h('span',{class:'chain-'+p.k,text:({a:'α',b:'β⁻',g:'γ'})[p.k]+' →'}));
        path.append(h('span',{raw:nuc(p.A,p.Z,el(p))}));
      });
      tally.replaceChildren(...['a','b','g'].map(k=>h('span',{text:({a:'α',b:'β⁻',g:'γ'})[k]+' × '+(trace.split(k).length-1)})));
      let message=trace===known&&base===0?'Основная ветвь ряда урана-238 заканчивается стабильным свинцом-206.':
        last.Z===82&&last.A===206?'По составу получен стабильный свинец-206. Состав ещё не гарантирует, что все промежуточные переходы возможны.':
        last.k==='g'?'Ядро отдаёт энергию. Числа протонов и нейтронов прежние, точка не перемещается.':
        'Здесь можно проверить правила смещения. Произвольный порядок шагов может не встречаться в природе.';
      info.append(h('p',{class:warning?'input-error':'cell-state',text:warning||message}));
      const pts=nodes.map(p=>[p.A-p.Z,p.Z]);
      function axis(which,before,after){
        const all=pts.map(p=>p[which]), lo=Math.max(0,Math.min(...all)-2), hi=Math.max(...all)+2;
        const start=Math.max(0,Math.min(lo,all[0]-before)),end=Math.max(hi,all[0]+after);
        const step=[1,2,4,5,10,15,20,30,40].find(q=>(end-start)/q<=(which===0?8:7))||50;
        const a=Math.floor(start/step)*step,b=Math.ceil(end/step)*step;
        const ticks=Array.from({length:(b-a)/step+1},(_,i)=>a+i*step);
        return {a,b,ticks};
      }
      const X=axis(0,8,3),Y=axis(1,6,3);
      plot.replaceChildren();
      const pl=L.plot(plot,{x0:X.a,x1:X.b,y0:Y.a,y1:Y.b,xt:X.ticks,yt:Y.ticks,w:600,h:420,
        xl:'Нейтроны N',yl:'Протоны Z',alt:'Путь ядра на диаграмме N и Z'});
      pl.path(pts,{stroke:'#7464ae','stroke-width':3});
      pts.forEach(([x,y],i)=>{
        const last=i===pts.length-1;
        pl.dot(x,y,{r:last?8:i===0?6:4.2,fill:last?'#ffc165':i===0?'#00796d':'#695da8'});
      });
      legend.replaceChildren(h('b',{text:el(last)+'-'+last.A+'  ·  N = '+(last.A-last.Z)+'  ·  Z = '+last.Z}),h('br'),
        'Жёлтая точка показывает текущий состав. Шкала подстраивается под цепочку.');
    }
    const saved=ctx.st.chain;
    if(Number.isInteger(saved?.base)&&typeof saved.trace==='string'&&/^[abg]{0,60}$/.test(saved.trace))load(saved.base,saved.trace,false);
    else load(0,'',false);
    return {set(o){
      if(o.start)load(START.findIndex(v=>v[0]===o.start[0]&&v[1]===o.start[1]),'');
      if(o.steps)load(base,trace+o.steps);
    },get:()=>nodes[nodes.length-1]};
  };

  /* ============ ЗАКОН РАДИОАКТИВНОГО РАСПАДА ============ */
  var ISO = [['Иод-131', 8.02, 'сут'], ['Радон-222', 3.82, 'сут'], ['Кобальт-60', 5.27, 'лет'], ['Стронций-90', 28.8, 'лет'], ['Цезий-137', 30.1, 'лет'], ['Углерод-14', 5730, 'лет']];
  QB.sims.decaylaw = function (host) {
    var S = { iso: 0, x: 1, N0: 1000 }, ui = light(host), sl = {};
    var pl = L.plot(ui.left, { x0: 0, x1: 8, y0: 0, y1: 100, w: 660, h: 400, pl:76, xt: [0, 1, 2, 3, 4, 5, 6, 7, 8], yt: [0, 12.5, 25, 50, 100], xl: 'время в периодах полураспада, t / T½', yl: 'осталось ядер, %', alt: 'Кривая радиоактивного распада' });
    var curve = []; for (var x = 0; x <= 8.001; x += .05) curve.push([x, 100 * Math.pow(2, -x)]);
    var sel = h('select', { class: 'inp', 'aria-label': 'Изотоп' }, ISO.map(function (n, i) { return h('option', { value: i, text: n[0] + ' — T½ = ' + String(n[1]).replace('.', ',') + ' ' + n[2] }); })); sel.onchange = function () { S.iso = +sel.value; upd(); };
    ui.ctrl.appendChild(h('label', {}, [h('div', { style: 'font-size:.86rem;font-weight:500;margin-bottom:.25em', text: 'Изотоп' }), sel]));
    sl.x = L.slider(ui.ctrl, { label: 'Прошло периодов полураспада', min: 0, max: 8, step: 0.01, value: 1, dec:2, on: function (v) { S.x = v; upd(); } });
    sl.N0 = L.slider(ui.ctrl, { label: 'Начальное число ядер <i>N</i><sub>0</sub>', min: 100, max: 10000, step: 100, value: 1000, on: function (v) { S.N0 = v; upd(); } });
    const presets=h('div',{class:'row lab-presets'});
    ui.ctrl.append(presets);
    for(const i of [0,1,2,3,6,8])L.btn(presets,i+' T½',()=>{S.x=i;upd();},'sm');
    var ro = L.ro(ui.ctrl, [['n', 'Прошло времени'], ['f', 'Доля оставшихся'], ['N', 'Ожидаемое число оставшихся ядер'], ['d', 'Ожидаемое число распавшихся']]);
    const batch=h('div',{class:'decay-fraction'}),mark=h('div'),label=h('span');
    batch.append(h('div',{'aria-hidden':'true'},mark),label);
    ui.left.append(batch,h('p',{class:'note',text:'Дробное число показывает среднее по многим опытам. В отдельном образце число ядер всегда целое.'}));
    const concise=v=>num(v,v<1?3:2).replace(/(,\d*?)0+$/,'$1').replace(/,$/,'');
    function upd() {
      sel.value = S.iso; sl.x.set(S.x); pl.clear(); pl.path(curve,{stroke:'#087a70','stroke-width':4});
      for(const [i,n] of [0,1,2,3,6,8].entries())presets.children[i].setAttribute('aria-pressed',String(n===S.x)); var f = Math.pow(2, -S.x);
      pl.path([[S.x, 0], [S.x, 100 * f], [0, 100 * f]], { stroke: '#D8922C', 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }); pl.dot(S.x, 100 * f,{fill:'#ffbf61',r:8});
      [1, 2, 3].forEach(function (k) { if(S.x!==k)pl.dot(k, 100 * Math.pow(2, -k), { r: 4, fill: '#087F78' }); });
      const time=concise(S.x*ISO[S.iso][1])+' '+ISO[S.iso][2];
      const left=P.decayN(S.N0,S.x,1);
      ro('n',time);ro('N',concise(left));ro('d',concise(S.N0-left));ro('f',concise(100*f)+' %');
      label.textContent='Осталось '+concise(100*f)+' %' + (Number.isInteger(S.x)&&S.x>0?'  ·  1/'+2**S.x+' от начального числа':'');
      mark.style.width=(f*100)+'%';
    }
    upd(); return api(S, sl, upd);
  };

  /* ============ СЛУЧАЙНОСТЬ РАСПАДА ============ */
  QB.sims.dice = function(host,opts,ctx) {
    const sizes=[16,100,400,2500], saved=ctx.st.sample;
    const valid=sizes.includes(saved?.N0)&&typeof saved.fixed==='boolean'&&Number.isInteger(saved.seed)&&Number.isInteger(saved.steps)&&saved.steps>=0&&saved.steps<=20;
    const legacy=ctx.st.settings;
    const S={N0:valid?saved.N0:sizes[legacy?.[0]]||16,fixed:valid?saved.fixed:legacy?.[1]!==1};
    const ui=light(host);
    const c=h('canvas',{width:640,height:640,role:'img'}),g=c.getContext('2d'), plot=h('div');
    const desc=h('div',{class:'sample-key'});
    const title=h('b'),hint=h('span');
    desc.append(title,hint);
    ui.left.append(h('div',{class:'sample'},[c,desc]),plot);
    const pl=L.plot(plot,{x0:0,x1:5,y0:0,y1:100,w:540,h:302,xt:[0,1,2,3,4,5],yt:[0,25,50,75,100],xl:'Прошло периодов t / T½',yl:'Осталось, %',alt:'Распад. Сравнение опыта с математическим ожиданием'});
    const expect=Array.from({length:101},(_,j)=>[j/20,100*2**(-j/20)]);
    const segN=L.seg(ui.ctrl,'Сколько ядер в образце',sizes.map(n=>[n,String(n)]),S.N0,n=>{S.N0=n;start();});
    const segS=L.seg(ui.ctrl,'Случайность',[[true,'Повторить тот же опыт'],[false,'Новый случайный опыт']],S.fixed,v=>{S.fixed=v;start();});
    const row=h('div',{class:'row'});ui.ctrl.append(row);
    const step=L.btn(row,'Шаг на ¼ периода',()=>{stop();advance();},'pri sm');
    const auto=L.btn(row,'Авто',()=>{
      if(timer)stop();
      else {
        auto.replaceChildren(QB.icon('pause'),'Пауза');
        timer=setInterval(()=>{if(!host.isConnected)return stop();advance();},550);
      }
    },'sm');
    const restart=L.btn(row,'Сначала',()=>start(),'sm ghost');
    const ro=L.ro(ui.ctrl,[['t','Прошло периодов'],['N','В опыте'],['E','По закону распада'],['one','Отмеченное ядро']]);
    const result=h('p',{class:'cell-state',role:'status'});
    ui.ctrl.append(result,h('p',{class:'note',html:'За четверть периода вероятность распада каждого ядра равна 1 − 2<sup>−¼</sup>, примерно 15,9 %. Она не зависит от возраста ядра. Пунктир на графике показывает среднее по множеству опытов.'}));
    let random,seed=1,timer=null,steps,cells,hist,tracked,decayed;
    const trials=(Array.isArray(ctx.st.samples)?ctx.st.samples:[]).filter(t=>sizes.includes(t?.n)&&Number.isInteger(t.count)&&t.count>=0&&t.count<=t.n).slice(-6);
    const log=h('div',{class:'sample-log'});
    host.append(log);
    function report(){
      log.replaceChildren();
      if(!trials.length||ctx.demo)return;
      const tbody=h('tbody'),table=h('table',{class:'t'},[
        h('thead',{},h('tr',{},['Было','Осталось','Ожидали','Разница'].map(text=>h('th',{scope:'col',text})))),tbody]);
      for(const trial of trials.slice().reverse()){
        const diff=100*trial.count/trial.n-25;
        tbody.append(h('tr',{},[trial.n,trial.count,trial.n/4,(diff>0?'+':'')+num(diff,2)+' п. п.'].map(v=>h('td',{text:v}))));
      }
      log.append(h('h3',{text:'После двух периодов'}),h('div',{class:'tw',tabindex:0,role:'region','aria-label':'Последние шесть опытов'},table),
        h('p',{class:'muted',text:'Сверху последний опыт. В последнем столбце показано, на сколько процентных пунктов доля оставшихся ядер отличается от 25 %.'}));
    }
    function stop(){
      clearInterval(timer);timer=null;
      auto.replaceChildren(QB.icon('play'),'Авто');
    }
    function save(){
      ctx.st.sample={...S,seed,steps};
      ctx.save();
    }
    function start(fresh=true){
      stop();
      seed=S.fixed?12345:!fresh&&valid?saved.seed:(ctx.demo?50191:Math.floor(Math.random()*4294967296));
      random=P.rng(seed);
      cells=new Array(S.N0).fill(true);
      hist=[S.N0];steps=0;tracked=Math.floor(S.N0/2);decayed=null;
      segN.set(S.N0);segS.set(S.fixed);
      if(!fresh && valid)while(steps<saved.steps)simulate();
      draw();if(fresh)save();
    }
    function simulate(){
      const p=P.decayProb(.25,1);
      steps++;
      for(let i=0;i<cells.length;i++)if(cells[i]&&random()<p){
        cells[i]=false;
        if(i===tracked)decayed=steps/4;
      }
      hist.push(cells.filter(Boolean).length);
    }
    function advance(){
      if(steps>=20){stop();return;}
      simulate();
      if(steps===8&&!ctx.demo){
        ctx.observed();
        ctx.st.runs=(Number.isInteger(ctx.st.runs)?ctx.st.runs:0)+1;
        trials.push({n:S.N0,count:hist[8]});
        if(trials.length>6)trials.shift();
        ctx.st.samples=trials;
        if(ctx.st.runs>=3)ctx.badge('control');
        report();
      }
      if(steps>=20)stop();
      draw();save();
    }
    function draw(){
      const n=Math.sqrt(S.N0),cs=640/n;
      g.clearRect(0,0,640,640);
      cells.forEach((on,i)=>{
        const x=(i%n+.5)*cs,y=(Math.floor(i/n)+.5)*cs,r=cs*.33;
        g.beginPath();g.arc(x,y,r,0,Math.PI*2);
        if(on&&n<30){
          const glow=g.createRadialGradient(x-r*.36,y-r*.42,1,x,y,r);
          glow.addColorStop(0,'#fff7c7');glow.addColorStop(.48,'#ffcc6b');glow.addColorStop(1,'#ce6837');
          g.fillStyle=glow;
        }else g.fillStyle=on?'#ffc169':'#37465c';
        g.fill();
        if(i===tracked){
          g.strokeStyle='#fff';g.lineWidth=Math.max(2,cs*.054);
          g.beginPath();g.arc(x,y,r*1.32,0,Math.PI*2);g.stroke();
        }
      });
      pl.clear();
      pl.path(expect,{stroke:'#596f87','stroke-dasharray':'6 5','stroke-width':2});
      const pts=hist.map((v,i)=>[i/4,100*v/S.N0]);
      pl.path(pts,{stroke:'#a9621b','stroke-width':2.5});
      pts.forEach(([x,y])=>pl.dot(x,y,{r:x===steps/4?6:3,fill:'#ffb95e'}));
      const now=hist[steps],ex=P.decayN(S.N0,steps/4,1);
      title.textContent=now+' из '+S.N0;
      hint.textContent=decayed?'Распад в обводке через '+num(decayed,2)+' T½.':'Следите за ядром в белом кольце.';
      c.setAttribute('aria-label',title.textContent+' ядер осталось. '+hint.textContent);
      ro('t',num(steps/4,2));ro('N',now+' из '+S.N0);ro('E',num(ex,1));ro('one',decayed?'распалось':'ещё цело');
      step.disabled=auto.disabled=steps===20;
      result.textContent=steps===20?'Пять периодов прошли. Нажмите «Сначала» для нового наблюдения.':
        steps<8?'До первого сравнения осталось шагов — '+(8-steps)+'.':'Через два периода осталось '+hist[8]+' из '+S.N0+'. Ожидалось '+S.N0/4+'.';
      restart.title=S.fixed?'Воспроизвести этот же ход событий':'Начать независимый опыт';
    }
    start(false);report();
    return {stop,set(o){
      if(o.N0)S.N0=o.N0;
      if('fixed' in o)S.fixed=o.fixed;
      if(o.N0 || 'fixed' in o || o.reset)start();
      for(let i=0;i<(o.steps||0);i++)advance();
    },get:()=>({hist,track:decayed})};
  };

  /* ============ ВРЕМЯ, РАССТОЯНИЕ, ЭКРАН ============ */
  QB.sims.dose=function(host){
    const S={r:1,t:10,n:0},ui=L.layout(host),G=QB.G,sl={};
    const text=(x,y,t,size=21,col='#e8f7ff',a='middle')=>G.f(x,y,t,{s:size,f:col,a,w:530});
    sl.r=L.slider(ui.ctrl,{label:'Расстояние до источника',min:.5,max:8,step:.5,dec:1,value:S.r,unit:'м',on:v=>{S.r=v;draw();}});
    sl.t=L.slider(ui.ctrl,{label:'Время облучения',min:1,max:60,step:1,value:S.t,unit:'мин',on:v=>{S.t=v;draw();}});
    sl.n=L.slider(ui.ctrl,{label:'Слои половинного ослабления',min:0,max:5,step:1,value:S.n,on:v=>{S.n=v;draw();}});
    const ro=L.ro(ui.ctrl,[['rate','Мощность дозы, ед./мин'],['dose','Доза, усл. ед.'],['change','Сравнение с началом']]);
    ui.ctrl.append(h('p',{class:'note',text:'В начале наблюдения расстояние 1 м, экрана нет. За 10 минут при мощности дозы 1 условная единица в минуту набирается доза 10 единиц.'}));
    ui.cap('Только виртуальная модель. Значения условные. По ним нельзя судить о безопасности реального источника.');
    const fixed=v=>num(v,v<.001?6:v<.01?5:v<.1?4:v<1?3:2);
    function draw(){
      const rate=P.invSquare(S.r,1)*2**-S.n,dose=rate*S.t;
      const x=72+S.r*83,y=208;
      let svg=G.rect(0,0,800,450,'url(#kv-bench)',{rx:0});
      svg+=G.rect(28,30,744,75,'#0b192b',{rx:10,s:'#45647f',sw:1.5})+
        text(51,76,'Мощность дозы',22,'#c9ddee','start')+text(366,76,fixed(rate),26,'#88f3db','end')+
        G.line(400,45,400,90,1,'#45647f',1)+text(431,76,'Доза',22,'#c9ddee','start')+text(744,76,fixed(dose),26,'#ffda9e','end');
      for(let i=1;i<=8;i++){
        svg+=G.line(72+i*83,144,72+i*83,349,1,'#35516e',1,'3 7')+G.line(72+i*83,373,72+i*83,386,1,'#7697af',2)+text(72+i*83,415,i+' м',19,'#bdd3e6');
      }
      svg+=G.line(72,374,736,374,1,'#7497ae',2);
      // Толщина слоёв условна. Положения датчика, экрана и источника различимы и при r=0,5 м.
      const pitch=Math.min(16,(x-72-27)/Math.max(1,S.n));
      const screen=(x+72)/2-S.n*pitch/2;
      for(let i=-3;i<=3;i++){
        const slope=i*.09;
        const end=Math.min(756,72+116/(Math.abs(slope)||.01));
        const junction=S.n?screen:end;
        svg+=G.g(G.line(81,y+slope*9,junction,y+slope*(junction-72),1,'#ffd295',2.2,'7 6'),.78);
        if(S.n&&end>junction)svg+=G.g(G.line(junction,y+slope*(junction-72),end,y+slope*(end-72),1,'#ffd295',2.2,'7 6'),.8*2**-S.n);
      }
      svg+=G.circ(72,y,13,'url(#kv-p)',{s:'#ffe1b9',sw:2})+G.line(72,226,72,301,1,'#839cba',1.5)+text(24,331,'Источник',18,'#ffde9f','start');
      for(let i=0;i<S.n;i++)svg+=G.rect(screen+pitch*i,144,pitch*.79,139,'url(#kv-metal)',{rx:1});
      const labelX=Math.max(200,x);
      svg+=G.line(x,233,labelX,302,1,'#78ebda',1.7)+text(labelX,332,'Дозиметр',18,'#87f1de')+
        G.rect(x-12,184,24,48,'url(#kv-metal)',{rx:4,s:'#92f2e5',sw:1.4})+
        G.rect(x-8,190,16,26,'#183449',{rx:2})+
        G.circ(x,223,3,'url(#kv-n)')+
        G.path('M'+(x-7)+' 361h14l-7 12z','#9bfbe7',2)+
        G.rect(x-6,214-21*rate/4,12,21*rate/4,'#81f2df',{rx:0});
      ui.svg.innerHTML=svg;
      const min=Math.min(dose,10),max=Math.max(dose,10);
      ro('rate',fixed(rate));ro('dose',fixed(dose));ro('change',dose===10?'Та же доза':(dose>10?'Выше':'Ниже')+' в '+num(max/min,2)+' раза');
      ui.say('Мощность дозы '+fixed(rate)+', доза '+fixed(dose)+' условных единиц.');
    }
    draw();return api(S,sl,draw);
  };

  /* ============ ЦЕПНАЯ РЕАКЦИЯ ============ */
  QB.sims.chainreact = function (host) {
    var S = { k: 1, g: 10 }, ui = light(host), sl = {};
    var pl = L.plot(ui.left, { x0: 0, x1: 20, y0: -2, y1: 5, w: 660, h: 400, pl:110, xt: [0, 5, 10, 15, 20], yt: [-2, -1, 0, 1, 2, 3, 4, 5],ytLabel:i=>num(10**i,Math.max(0,-i)), xl: 'номер поколения нейтронов', yl: 'среднее число делений', alt: 'Число делений по поколениям' });
    sl.k = L.slider(ui.ctrl, { label: 'Коэффициент размножения нейтронов <i>k</i>', min: 0.7, max: 1.3, step: 0.01, dec: 2, value: 1, on: function (v) { S.k = v; upd(); } });
    sl.g = L.slider(ui.ctrl, { label: 'Показать поколение №', min: 0, max: 20, step: 1, value: 10, on: function (v) { S.g = v; upd(); } });
    const modes=h('div',{class:'row lab-presets'});
    ui.ctrl.append(modes);
    for(const k of [.9,.95,1,1.05,1.1])L.btn(modes,num(k,2),()=>{S.k=k;sl.k.set(k);upd();},'sm');
    const insight=h('p',{class:'cell-state'});
    ui.left.append(insight,h('p',{class:'note',text:'По вертикали каждое деление шкалы меняет число в 10 раз. Пунктир показывает начальный уровень. Показаны средние по многим опытам.'}));
    var ro = L.ro(ui.ctrl, [['mode', 'Режим'], ['n', 'В этом поколении'], ['f','К начальному числу'],['x', 'За 20 поколений']]);
    ui.ctrl.appendChild(h('p', { class: 'note', html: 'В начальном поколении с номером 0 принято 100 делений. <i>k</i> — среднее число нейтронов от одного деления, которые вызовут новое деление. Остальные нейтроны поглощаются без деления или вылетают наружу. В реакторе <i>k</i> удерживают равным 1 регулирующими стержнями.' }));
    function upd() {
      pl.clear(); var pts = [], i; for (i = 0; i <= 20; i++) pts.push([i, Math.log10(P.chain(100, S.k, i))]);
      pl.path([[0, 2], [20, 2]], { stroke: '#9FB2B4', 'stroke-dasharray': '5 4', 'stroke-width': 1.5 }); pl.path(pts, { stroke: S.k > 1.004 ? '#B6533E' : S.k < .996 ? '#7364A8' : '#087F78' });
      pts.forEach(function (p) { pl.dot(p[0], p[1], { r: 3 }); }); var v = P.chain(100, S.k, S.g); pl.dot(S.g, Math.log10(v), { r: 7 });
      const tiny=x=>num(x,x<.01?6:x<.1?4:x<1?3:x<100?2:1).replace(/(,\d*?)0+$/,'$1').replace(/,$/,'');
      for(const [i,n] of [.9,.95,1,1.05,1.1].entries())modes.children[i].setAttribute('aria-pressed',String(S.k===n));
      ro('mode',S.k>1?'надкритический':S.k<1?'подкритический':'критический');
      ro('n',tiny(v));ro('f','× '+tiny(v/100));ro('x','× '+tiny(Math.pow(S.k,20)));
      const head=S.k===1?'Число делений сохраняется.':S.k>1?'От поколения к поколению рост на '+num((S.k-1)*100,0)+' %.':'От поколения к поколению убыль на '+num((1-S.k)*100,0)+' %.';
      insight.textContent=head+' В поколении № '+S.g+' ожидается '+tiny(v)+' при исходных 100.';
    }
    upd(); return api(S, sl, upd);
  };

  /* ============ ЭНЕРГИЯ РЕАКЦИЙ: ДЕЛЕНИЕ И СИНТЕЗ ============ */
  var mN = function (sym, A) { return sym === 'n' ? P.C.mn : P.nuclide(sym, A).M; };
  var QRX = [
    { t: 'Синтез: дейтерий + тритий', l: [['H', 2, 1], ['H', 3, 1]], r: [['He', 4, 2], ['n', 1, 0]], kind: 'синтез' },
    { t: 'Синтез: дейтерий + дейтерий', l: [['H', 2, 1], ['H', 2, 1]], r: [['He', 3, 2], ['n', 1, 0]], kind: 'синтез' },
    { t: 'Синтез в звёздах (итог протон-протонного цикла)', l: [['H', 1, 1], ['H', 1, 1], ['H', 1, 1], ['H', 1, 1]], r: [['He', 4, 2]], kind: 'синтез', note: 'Схема показывает ядра. В полном протон-протонном цикле испускаются два позитрона и два электронных нейтрино. Расчёт по атомным массам включает аннигиляцию позитронов. Часть энергии уносят нейтрино.' },
    { t: 'Деление: уран-235 + нейтрон', l: [['U', 235, 92], ['n', 1, 0]], r: [['Ba', 141, 56], ['Kr', 92, 36], ['n', 1, 0], ['n', 1, 0], ['n', 1, 0]], kind: 'деление' }
  ];
  QB.sims.fusion = function (host) {
    var S = { i: 0 }, ui = light(host), box = h('div', { class: 'card flat', style: 'margin:0' }); ui.left.appendChild(box);
    var sel = h('select', { class: 'inp', style: 'max-width:100%', 'aria-label': 'Реакция' }, QRX.map(function (r, i) { return h('option', { value: i, text: r.t }); })); sel.onchange = function () { S.i = +sel.value; upd(); };
    ui.ctrl.appendChild(h('label', {}, [h('div', { style: 'font-size:.86rem;font-weight:500;margin-bottom:.25em', text: 'Реакция' }), sel]));
    var ro = L.ro(ui.ctrl, [['dm', 'Убыль массы'], ['Q', 'Энергия одной реакции'], ['QA', 'На один нуклон топлива'], ['kg', 'На 1 кг топлива'], ['coal', 'Сколько это тонн угля']]);
    ui.ctrl.appendChild(h('p', { class: 'note', html: 'Теплота сгорания каменного угля принята 2,9·10<sup>7</sup> Дж/кг. Расчёт — по закону взаимосвязи массы и энергии; о том, как устроены установки, модель ничего не говорит.' }));
    function upd() {
      var r = QRX[S.i], f = function (p) { return p[0] === 'n' ? nuc(1, 0, 'n') : nuc(p[1], p[2], p[0]); }, mL = 0, mR = 0, Af = 0; sel.value = S.i;
      r.l.forEach(function (p) { mL += mN(p[0], p[1]); Af += p[1]; }); r.r.forEach(function (p) { mR += mN(p[0], p[1]); });
      var Q = (mL - mR) * P.C.u_MeV, perKg = Q * 1.602176634e-13 * 6.02214076e23 / (mL * 1e-3);
      box.innerHTML = ''; box.appendChild(h('div', { class: 'eq', raw: r.note?'4 '+f(r.l[0])+' → '+f(r.r[0])+' + 2e<sup>+</sup> + 2ν<sub>e</sub>':r.l.map(f).join(' + ') + ' → ' + r.r.map(f).join(' + ') }));
      box.appendChild(h('div', { class: 'tw' }, h('table', { class: 't' }, [h('tr', {}, [h('td', { text: 'Масса до реакции' }), h('td', { text: num(mL, 6) + ' а.е.м.' })]), h('tr', {}, [h('td', { text: 'Масса после реакции' }), h('td', { text: num(mR, 6) + ' а.е.м.' })]), h('tr', {}, [h('td', { html: '<b>Убыль массы Δ<i>m</i></b>' }), h('td', { html: '<b>' + num(mL - mR, 6) + ' а.е.м.</b>' })]), h('tr', {}, [h('td', { html: '<b><i>Q</i> = Δ<i>m</i> · 931,5 МэВ</b>' }), h('td', { html: '<b style="color:#8A5A10">' + num(Q, 1) + ' МэВ</b>' })])])));
      const G=QB.G;
      const badge=(x,y,t,size=20)=>G.f(x,y,t,{s:size,a:'middle',f:'#e7f4ff',w:600});
      let sv=G.rect(0,0,660,294,'url(#kv-bench)',{rx:12})+
        badge(146,36,'До реакции')+badge(502,36,'После реакции')+G.arrow(269,134,379,134,1,'#a5f1db',3);
      function nuclei(side,center){
        const groups=[];
        for(const p of side){
          const existing=groups.find(o=>o.p[0]===p[0]&&o.p[1]===p[1]);
          if(existing)existing.count++;
          else groups.push({p,count:1});
        }
        groups.forEach(({p:[symbol,A,Z],count},j)=>{
          const x=center+(j-(groups.length-1)/2)*(groups.length===3?96:126);
          sv+=G.nuc(x,131,Z,A-Z,A>40?2.5:A===1?14:12)+badge(x,206,(count>1?count+' × ':'')+(symbol==='n'?'n':symbol+'-'+A),18);
        });
      }
      nuclei(r.l,140);nuclei(r.r,506);
      sv+=G.line(35,226,625,226,1,'#45627e',1)+badge(330,269,'Q = '+num(Q,2)+' МэВ     ·     '+num(Q/Af,2)+' МэВ на нуклон',22);
      const frame=s('svg',{viewBox:'0 0 660 294',role:'img','aria-label':'Ядра и нейтроны до и после реакции'},box);
      frame.innerHTML=sv;
      const zoom=L.enlarge(frame,'Состав участников реакции','Оранжевые частицы обозначают протоны, бирюзовые — нейтроны. Числа перед частицами показывают количество.');
      frame.onclick=()=>zoom.click();
      box.append(h('div',{class:'bench-tools'},zoom));

      if (r.note) box.appendChild(h('p', { class: 'note', text: r.note }));
      ro('dm', num(mL - mR, 5) + ' а.е.м.'); ro('Q', num(Q, 1) + ' МэВ'); ro('QA', num(Q / Af, 2) + ' МэВ'); ro('kg', QB.sci(perKg, 1) + ' Дж'); ro('coal', num(perKg / 2.9e7 / 1000, 0) + ' т');
    }
    upd(); return { set: function (o) { if ('i' in o) S.i = o.i; upd(); }, get: function () { return S; } };
  };

  /* ============ ТРЕКИ В МАГНИТНОМ ПОЛЕ ============ */
  var PART = { 'e-': ['электрон', -1, 1.2, '#F2C36B'], 'e+': ['позитрон', 1, 1.2, '#5CC1B8'], p: ['протон', 1, 3, '#F0A994'], a: ['α-частица', 2, 5, '#B7AEE0'], n: ['нейтрон', 0, 1, '#9FB2B4'], g: ['γ-квант', 0, 1, '#9FB2B4'] };
  QB.sims.tracks=function(host){
    const S={part:'e-',p:30,B:1},ui=L.layout(host),G=QB.G,sl={},scale=800;
    const seg=L.seg(ui.ctrl,'Частица',[['e-','e<sup>−</sup>'],['e+','e<sup>+</sup>'],['p','p'],['a','α'],['n','n'],['g','γ']],'e-',v=>{S.part=v;draw();});
    sl.p=L.slider(ui.ctrl,{label:'Импульс частицы',min:5,max:300,step:5,value:S.p,unit:'МэВ/<i>c</i>',on:v=>{S.p=v;draw();}});
    sl.B=L.slider(ui.ctrl,{label:'Индукция поля <i>B</i>',min:.1,max:2,step:.1,dec:1,value:S.B,unit:'Тл',on:v=>{S.B=v;draw();}});
    const ro=L.ro(ui.ctrl,[['q','Заряд'],['r','Радиус трека'],['dir','Отклонение'],['tr','След в камере']]);
    const text=(x,y,t,size=21,col='#e8f7ff',a='middle')=>G.f(x,y,t,{s:size,f:col,a,w:530});
    const background=s('g',{},ui.svg),trail=s('g',{},ui.svg),motion=s('g',{},ui.svg);
    let base=G.rect(0,0,800,450,'url(#kv-bench)',{rx:0})+
      G.rect(99,71,681,298,'#041224',{rx:12,s:'#41627c',sw:2})+
      G.line(499,407,699,407,1,'#b1dfea',3)+G.line(499,398,499,416,1,'#b1dfea',3)+
      G.line(699,398,699,416,1,'#b1dfea',3)+text(637,437,'25 см',18,'#b1dfea')+
      text(771,44,'×  Поле направлено от нас',21,'#b3cde7','end');
    for(let x=124;x<=765;x+=49)for(let y=94;y<=366;y+=50)base+=G.path('M'+(x-5)+' '+(y-5)+'l10 10m0-10l-10 10','#365476',2);
    background.innerHTML=base;
    let length=0,track;
    ui.cap('Показан путь внутри однородного поля при входе слева. Толщина трека условна. Пунктир обозначает расчётный путь нейтральной частицы, которая не даёт собственного ионизационного следа.');
    function moving(time) {
      if(!track||!length)return;
      const at=track.getPointAtLength((.41+time*.32)%1*length);
      motion.setAttribute('transform','translate('+at.x+' '+at.y+')');
    }
    const anim=L.loop(ui.scene,(dt,t)=>moving(t));
    function draw(){
      const [name,q,w,color]=PART[S.part];
      seg.set(S.part);
      const r=q?P.trackRadius(S.p,q,S.B):0;
      const R=r*scale,sgn=q>0?-1:1;
      let d='M100 220';
      if(!q)d+='H774';
      else {
        const theta=Math.min(Math.PI,R>670?Math.asin(670/R):Math.PI,R>72?Math.acos(1-144/R):Math.PI);
        d+=' A'+R+' '+R+' 0 0 '+(q>0?0:1)+' '+(100+R*Math.sin(theta))+' '+(220+sgn*R*(1-Math.cos(theta)));
      }
      trail.innerHTML=text(27,43,name,23,color,'start')+G.arrow(15,220,93,220,1,color,3.6)+
        text(26,416,'Вход слева',21,'#b3cde7','start');
      track=s('path',{d,fill:'none',stroke:color,'stroke-width':q?Math.max(2.6,w+1.5):2.4,
        'stroke-linecap':'round','stroke-dasharray':q?null:'4 10'},trail);
      length=track.getTotalLength();
      motion.innerHTML=q?G.circ(0,0,Math.min(7,R*.65),color,{s:'#fff3e9',sw:1.8}):'';
      ui.bar.querySelector('.run-motion').hidden=!q;
      anim.kick();moving(.14);
      ro('q',q?(q>0?'+':'−')+Math.abs(q)+'<i>e</i>':'0');
      ro('r',q?(r>=1?num(r,2)+' м':num(r*100,r<.01?2:1)+' см'):'—');
      ro('dir',q?(q>0?'вверх':'вниз'):'нет');
      ro('tr',!q?'нет собственного следа':S.part==='a'?'плотный, широкий':S.part==='p'?'плотный':'тонкий',!q);
      ui.say(name+(q?' отклоняется '+(q>0?'вверх':'вниз')+'. Радиус '+num(r*100)+' см.':' не отклоняется и не даёт прямого следа.'));
    }
    draw();return api(S,sl,draw);
  };

  /* ============ КАКАЯ МОДЕЛЬ ПОМОЖЕТ? ============ */
  var MODELS = ['Волновая модель света', 'Фотонная (квантовая) модель света', 'Модель атома Бора', 'Протонно-нейтронная модель ядра', 'Статистический закон распада'];
  var CASES = [
    ['Радужные разводы на мыльной плёнке', 0, 'Это интерференция — сложение волн. Фотонная модель здесь не нужна: энергия отдельных порций роли не играет.'],
    ['Свет выбивает электроны только начиная с определённой частоты', 1, 'Порог по частоте объясняется только порциями $E = hν$: в классической картине электрон мог бы постепенно накопить энергию при любой частоте.'],
    ['Разреженный водород светится отдельными линиями, а не сплошной радугой', 2, 'Линии — это переходы между дискретными уровнями: $hν = E_k − E_n$. Для водорода модель Бора даёт верные длины волн.'],
    ['Хлор-35 и хлор-37 имеют разные массовые числа, но очень близкие химические свойства', 3, 'Изотопы: одинаковое число протонов, разное — нейтронов.'],
    ['За восемь суток активность иода-131 уменьшилась примерно вдвое', 4, 'Закон распада описывает большой ансамбль ядер: за период полураспада распадается половина.'],
    ['Солнечный парус разгоняет космический аппарат без топлива', 1, 'Фотоны несут импульс $p = h/λ$ и передают его парусу. (Волновая теория тоже предсказывает давление света, но расчёт через импульс фотонов проще.)'],
    ['Невозможно предсказать, когда распадётся данное ядро радона', 4, 'Распад отдельного ядра случаен; закон даёт только вероятность.'],
    ['Свет огибает край препятствия и даёт полосы на экране', 0, 'Дифракция — волновое явление.'],
    ['Масса ядра гелия-4 меньше суммы масс двух протонов и двух нейтронов', 3, 'Дефект масс и энергия связи — понятия модели ядра из нуклонов.'],
    ['Водород может поглотить свет той же длины волны, что и при обратном переходе', 2, 'Атом поглощает фотон только с энергией, равной разности уровней, — отсюда совпадение линий испускания и поглощения.']
  ];
  const evidenceImage=(id,desc)=>h('img',{src:QB.base+'assets/atlas/m'+String(id).padStart(2,'0')+'.webp',
    alt:desc||'',height:640,width:1000,decoding:'async'});
  function opticsImage(edge) {
    const canvas=h('canvas',{role:'img','aria-label':edge?'Переход от тени к свету с дифракционными полосами у края':'Мыльный пузырь с цветными полосами разной толщины',width:720,height:460});
    const ctx=canvas.getContext('2d'),frame=ctx.createImageData(canvas.width,canvas.height);
    const out=frame.data;
    if(edge){
      // Дифракция Френеля на краю полуплоскости. Слева — геометрическая тень.
      const table=new Float64Array(28000);
      let C=0,S=0;
      for(let i=0;i<table.length;i++){
        const phi=Math.PI*((i+.5)*.001)**2/2;
        C+=.001*Math.cos(phi);S+=.001*Math.sin(phi);
        table[14000+i]=((.5+C)**2+(.5+S)**2)/2;
        table[13999-i]=((.5-C)**2+(.5-S)**2)/2;
      }
      for(let y=0;y<460;y++)for(let x=0;x<720;x++){
        const p=(y*720+x)*4,u=(x+y*.26-305)/68;
        const v=table[14000+Math.floor(1000*u)];
        const light=v * Math.min(1,Math.min(y,460-y,x,720-x)/60);
        out[p]=46*light;out[p+1]=178*light;out[p+2]=221*light;out[p+3]=245;
      }
    }else{
      const channel=(d,w)=>.5-.5*Math.cos(4*Math.PI*d*1.33/w);
      for(let y=0;y<460;y++)for(let x=0;x<720;x++){
        const p=(y*720+x)*4,X=(x-360)/184,Y=(y-230)/184,r=X*X+Y*Y;
        if(r>=1)continue;
        const z=Math.sqrt(1-r);
        const d=(365+297*Y+29*Math.sin(7*Y+1.8*Math.cos(3*X)))*Math.sqrt(1-r/1.33**2);
        const shine=164*Math.exp(-110*((X+.46)**2+4*(Y+.61-.35*X)**2))+145*(1-z)**5;
        const gain=76+84*(1-z);
        for(const [ch,w] of [[0,645],[1,536],[2,449]])out[p+ch]=24+31*ch+gain*channel(d,w)+shine;
        out[p+3]=235;
      }
    }
    ctx.putImageData(frame,0,0);
    return canvas;
  }
  QB.sims.models=function(host,opts,ctx){
    const values=ctx.st.models ||= {};
    const first=Array.isArray(ctx.st.modelFirst)?ctx.st.modelFirst:ctx.st.modelFirst=[];
    const examples=[0,1,8,10,15,5,16,-1,11,7];
    const hints=[
      'Свет отражается от обеих границ плёнки. Как складываются эти отражения?',
      'Как связаны частота света и энергия одной порции?',
      'Между какими состояниями переходит электрон в атоме водорода?',
      'Порядковый номер у обоих изотопов один. Какие частицы различаются по числу?',
      'Измеряют активность множества ядер с течением времени.',
      'Какие модели позволяют объяснить передачу импульса светом?',
      'Можно ли указать момент распада одного ядра, зная только вероятность?',
      'Как складываются колебания, приходящие к разным участкам экрана?',
      'Подумайте, какие частицы связаны внутри ядра.',
      'Энергии разрешённых переходов у атома одинаковы в обоих направлениях.'
    ];
    const valid=(i,v)=>v===CASES[i][1]||(i===5&&v===0);
    let index=Number.isInteger(ctx.st.observation)?Math.max(0,Math.min(CASES.length-1,ctx.st.observation)):0;
    const image=h('div',{class:'evidence-plate'});
    const count=h('span',{class:'muted'});
    const title=h('h3',{id:'model-prompt',tabindex:-1});
    const links=h('div',{class:'exercise-rail',role:'group','aria-label':'Наблюдения'});
    const start=QB.button('',()=>go(index-1),'left','btn sm');
    start.setAttribute('aria-label','Назад');
    const next=QB.button('Дальше',()=>go(index+1),'arrow','btn sm next-action');
    const fb=h('div',{'aria-live':'polite'});
    const review=h('div',{class:'case-review'}),caption=h('small');
    const options=h('div',{class:'model-choices',role:'group','aria-labelledby':'model-prompt'});
    const buttons=MODELS.map((name,i)=>{
      const el=QB.button(name,()=>{
        if(!Number.isInteger(first[index])||!MODELS[first[index]])first[index]=i;
        values[index]=i;draw();ctx.save();
        if(CASES.every((_,j)=>valid(j,values[j]))){ctx.observed();ctx.badge('control');}
        fb.scrollIntoView({block:'nearest',behavior:QB.reduced?'instant':'smooth'});
      },null,'model-choice');
      options.append(el);return el;
    });
    const desk=h('div',{class:'model-desk'},[h('div',{class:'model-observation'},[image,caption,title]),options]);
    const top=h('div',{class:'row spread'},[start,count,next]);
    host.append(top,links,desk,fb,review);
    const rail=CASES.map((o,i)=>{
      const btn=QB.button(String(i+1),()=>go(i),null,'exercise-no');
      links.append(btn);return btn;
    });
    function go(i){
      index=Math.max(0,Math.min(CASES.length-1,i));
      ctx.st.observation=index;ctx.save();draw();
      top.scrollIntoView({block:'nearest',behavior:QB.reduced?'instant':'smooth'});
      title.focus({preventScroll:true});
    }
    function draw(){
      const n=index;
      const chosen=values[n];
      const passed=CASES.filter((o,i)=>valid(i,values[i])).length;
      const pending=CASES.findIndex((o,i)=>!valid(i,values[i]));
      const errors=CASES.flatMap((o,i)=>Number.isInteger(first[i])&&MODELS[first[i]]&&!valid(i,first[i])?[i]:[]);
      start.disabled=n===0;
      next.disabled=n===CASES.length-1;
      count.textContent='Верно '+passed+' из '+CASES.length;
      rail.forEach((el,i)=>{
        const seen=Number.isInteger(values[i])&&!!MODELS[values[i]],ok=valid(i,values[i]);
        el.setAttribute('aria-label','Наблюдение '+(i+1)+(ok?'. Верно':seen?'. Повторите':''));
        el.classList.toggle('success',ok);el.classList.toggle('retry',!!seen&&!ok);
        if(i===n)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');
      });
      caption.textContent='Наблюдение '+(n+1);
      title.textContent=CASES[n][0];
      if(image.dataset.index!==String(n)){
        image.replaceChildren(examples[n]>0?evidenceImage(examples[n]):opticsImage(n===7));
        image.dataset.index=n;
      }
      buttons.forEach((el,i)=>{
        el.setAttribute('aria-pressed',String(i===chosen));
        el.classList.toggle('success',i===chosen&&valid(n,i));el.classList.toggle('retry',i===chosen&&!valid(n,i));
        el.replaceChildren(h('span',{text:MODELS[i]}),QB.icon(i!==chosen?'caret':valid(n,i)?'check':'repeat'));
      });
      fb.replaceChildren();
      if(Number.isInteger(chosen)&&MODELS[chosen]){
        const ok=valid(n,chosen);
        const explain=n===5&&chosen===0?'Электромагнитная волна переносит импульс. При отражении нормальная составляющая импульса меняет знак. Эту задачу можно решить и по импульсу одного фотона.':CASES[n][2];
        fb.append(h('div',{class:'fb '+(ok?'ok':'no')},[h('strong',{text:ok?'Модель подходит':'Попробуйте другую модель'}),
          h('p',{html:ok?explain:hints[n]})]));
      }
      if(n<CASES.length-1)fb.append(QB.button('Следующее наблюдение',()=>go(n+1),'arrow','link-btn next-action'));
      else if(pending>=0)fb.append(QB.button('Закончить наблюдение '+(pending+1),()=>go(pending),'repeat','link-btn'));
      review.replaceChildren();
      if(errors.length){
        review.append(h('p',{text:'Что стоит повторить'}),...errors.map(i=>QB.button((i+1)+'. '+CASES[i][0],()=>go(i),'repeat','link-btn')));
      }
    }
    draw();
    return {get:()=>values,set(){}};
  };


  function spectraComparison(){
    const G=QB.G,card=h('div',{class:'clue-image'});
    const svg=s('svg',{viewBox:'0 0 600 410',role:'img','aria-label':'Спектры на общей шкале от 380 до 700 нанометров'},card);
    const lines=[[656,486,434],[656.3,486.1,434,410.2],[667.8,587.6,501.6,471.3,447.1],[589,589.6]];
    const labels=['Трубка','А','Б','В'];
    const x=l=>107+464*(l-380)/320;
    const text=(x,y,t,size=22,a='middle')=>G.f(x,y,t,{s:size,f:'#deefff',a,w:550});
    let scene=G.rect(0,0,600,410,'url(#kv-bench)',{rx:16});
    const desc=[];
    for(const [j,row] of lines.entries()){
      const y=44+82*j;
      scene+=text(88,y+9,labels[j],20,'end')+G.rect(106,y-32,466,65,'#040c1c',{rx:7,s:'#546a82',sw:1.6});
      desc.push(labels[j]+'. '+row.map(l=>String(l).replace('.',',')).join(' · ')+' нм');
      for(const l of row){
        const color=P.rgb(l);
        scene+=G.line(x(l),y-26,x(l),y+26,1,color,j===3?1:4);
      }
    }
    for(const l of [400,450,500,550,600,650,700]){
      scene+=G.line(x(l),329,x(l),338,1,'#aac8da',2)+text(x(l),365,l,19);
    }
    scene+=text(340,396,'Длина волны, нм',19);
    svg.innerHTML=scene;
    const zoom=L.enlarge(svg,'Совмещение спектров',desc.join('. '));
    svg.onclick=()=>zoom.click();
    card.append(h('div',{class:'bench-tools'},zoom),h('details',{class:'rev'},[
      h('summary',{text:'Длины волн по строкам'}),h('div',{},desc.map(label=>h('p',{text:label}))) ]));
    return card;
  }
  QB.sims.caseStudy=function(host,opts,ctx){
    const solved=ctx.st.cs||={};
    const inputs=ctx.st.findings&&typeof ctx.st.findings==='object'&&!Array.isArray(ctx.st.findings)?ctx.st.findings:ctx.st.findings={};
    const names=['Трубка без подписи','Фотоэлемент','Возраст прибора'];
    const summaries=['Водород · образец А','До 0,41 эВ','Около 37 лет'];
    const questions=[
      'У трубки три яркие линии. Какой образец совпадает с ними по положению всех трёх?',
      'Синяя линия имеет длину волны 486 нм. Работа выхода катода равна 2,14 эВ. Найдите максимальную энергию электронов. Примите $hc = 1240$ эВ·нм. Если электроны не вылетают, введите 0.',
      'Активность трития в светящемся покрытии составляет 12,5 % от паспортной. Период полураспада трития 12,3 года. Сколько лет назад изготовлен прибор, если покрытие не повреждалось?'
    ];
    const explanations=[
      'У водорода в образце А линии около 656, 486 и 434 нм. Слабая четвёртая линия около 410 нм могла не попасть в измерение. По трём совпадениям можно судить о наличии водорода, но чистоту газа они не доказывают.',
      'Энергия фотона $1240/486 ≈ 2,55$ эВ. После вычета работы выхода остаётся до $2,55 − 2,14 ≈ 0,41$ эВ. У красного фотона при 656 нм всего 1,89 эВ. Для выхода этого недостаточно.',
      'Доля 12,5 % равна 1/8. Чтобы получить её из целого, нужно трижды поделить на два. Прошло три периода, то есть $3 · 12,3 = 36,9$ года. Утечка трития могла бы завысить эту оценку.'
    ];
    const clues=['Все три линии относятся к одному веществу.','Работа выхода сохранила паспортное значение.','Тритий убывал только из-за радиоактивного распада.'];
    const go=i=>host.dispatchEvent(new CustomEvent('qb:lab-task',{detail:i}));
    const count=()=>[1,2,3].filter(i=>solved[i]===true).length;
    const title=h('div',{class:'row spread clue-top'});
    const area=h('div');
    host.append(title,area);
    function head(i){
      title.replaceChildren(h('h3',{text:names[i]||'Рабочие записи'}),h('small',{class:'muted',text:'Разобрано '+count()+' из 3'}));
    }
    function summary(){
      const list=h('div',{class:'findings'});
      names.forEach((name,j)=>{
        const ok=solved[j+1]===true;
        const item=QB.button('',()=>go(j),null,'finding');
        item.append(QB.icon(ok?'check':'lab'),h('span',{},[h('strong',{text:name}),
          h('span',{text:ok?summaries[j]:'Открыть улику'}),...(ok?[h('small',{text:'Допущение. '+clues[j]})]:[])]),QB.icon('caret'));
        list.append(item);
      });
      area.replaceChildren(list);
    }
    function display(i){
      head(i);
      if(i>2)return summary();
      const id=i+1;
      const form=h('form',{class:'evidence-form'});
      const text=h('p',{html:questions[i]});
      const img=i===0?spectraComparison():h('div',{class:'evidence-plate'},evidenceImage(i===1?1:22));
      const fb=h('div',{'aria-live':'polite'});
      const unit=i===1?'эВ':'лет';
      const field=h('div',{class:'row'});
      let value=typeof inputs[id]?.value==='string'?inputs[id].value.slice(0,80):'';
      const accepted=v=>i===0?v==='A':P.checkNum(v,i===1?1240/486-2.14:36.9,i===1?.05:.03).ok;
      const controls=[];
      const choices=[['A','Образец А'],['B','Образец Б'],['V','Образец В']];
      function changed(v){
        value=v;
        inputs[id]={value,checked:false};ctx.save();fb.replaceChildren();
      }
      if(i===0){
        field.setAttribute('role','radiogroup');field.setAttribute('aria-label','Сравнить с образцом');
        for(const [v,title] of choices){
          const radio=h('input',{type:'radio',name:'tube',value:v,checked:value===v,onchange(){changed(v);}});
          controls.push(radio);field.append(h('label',{class:'opt'},[radio,h('span',{text:title})]));
        }
      }else{
        const input=h('input',{class:'inp',inputmode:'decimal',maxlength:80,placeholder:'Введите число',
          'aria-label':i===1?'Максимальная энергия, эВ':'Возраст, лет',oninput(){changed(input.value);}});
        input.value=value;controls.push(input);field.append(input,h('b',{text:unit}));
      }
      const submit=h('button',{type:'submit',class:'btn pri'},[QB.icon('check'),'Проверить']);
      function feedback(){
        const ok=accepted(value),x=P.parseNum(value);
        const hint=i===0?'Сравните линии по вертикали и откройте список длин волн. Есть ли у образца линии у всех трёх отметок?':
          i===1?Math.abs(x-1240/486)<.07?'Это энергия фотона. Какая её часть уйдёт на выход из металла?':
          x<0?'Кинетическая энергия не может быть отрицательной. Какая величина больше, энергия фотона или работа выхода?':
          'Разделите 1240 эВ·нм на длину волны в нанометрах. Сравните результат с работой выхода.':
          x===3?'Это число периодов. Сколько лет длится каждый из них?':
          x>36.9?'Проверьте долю. Одно деление пополам даёт 50 %, два дают 25 %. Какой следующий шаг?':
          'Начните со 100 %. Сколько раз нужно поделить активность пополам, чтобы осталось 12,5 %?';
        const block=h('div',{class:'fb '+(ok?'ok':'no')},[h('strong',{text:ok?summaries[i]:'Попробуйте ещё'}),h('p',{html:ok?explanations[i]:hint})]);
        if(ok)block.append(QB.button(i===2?'Собрать заключение':'К следующей улике',()=>go(i+1),'arrow','link-btn next-action'));
        fb.replaceChildren(block);
      }
      form.onsubmit=ev=>{
        ev.preventDefault();
        if(!value.trim() || (i>0&&!Number.isFinite(P.parseNum(value)))){
          fb.replaceChildren(h('p',{class:'input-error',text:i===0?'Выберите образец.':'Введите число без единицы измерения. Можно использовать точку или запятую.'}));
          controls[0].focus();return;
        }
        inputs[id]={value,checked:true};solved[id]=accepted(value);
        ctx.save();head(i);feedback();
        if(count()===3){ctx.observed();ctx.badge('control');}
        fb.scrollIntoView({block:'nearest',behavior:QB.reduced?'instant':'smooth'});
      };
      form.append(text,field,submit);
      if(i===2)form.append(h('small',{class:'muted',text:'Это задача на модели. Старые приборы со светящимися составами не вскрывают. О находке сообщают специалистам.'}));
      if(inputs[id]?.checked&&value)feedback();
      else if(!value&&solved[id]===true)fb.append(h('p',{class:'fb ok',text:'Улика разобрана в предыдущей версии.'}));
      area.replaceChildren(h('div',{class:'clue-grid'},[img,form]),fb);
    }
    return {set(){},get:()=>solved,task:display};
  };
})();
