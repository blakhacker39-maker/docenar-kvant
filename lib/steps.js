/* DOCENAR • КВАНТ — «Разбор по шагам»: живой опыт + схема, которая строится анимацией по шагам */
(function () {
  'use strict';
  var QB = window.QB, h = QB.h;
  QB.steps = QB.steps || {};

  /* ---------- графические примитивы (строки SVG) ---------- */
  var G = QB.G = {};
  /* Палитра материалов одна для схемы и управляемой модели. */
  function installPaint(){
    if (typeof document==='undefined'||!document.body||document.getElementById('kv-paints'))return;
    const svg=QB.s('svg',{id:'kv-paints',width:0,height:0,style:'position:absolute;pointer-events:none','aria-hidden':'true'},document.body);
    const defs=QB.s('defs',{},svg);
    function stops(mark,colors){
      colors.forEach(([offset,hex,opacity=1])=>QB.s('stop',{offset:offset+'%','stop-color':'#'+hex,'stop-opacity':opacity},mark));
    }
    const line=(id,colors,vertical)=>stops(QB.s('linearGradient',{id:'kv-'+id,x1:0,y1:0,x2:vertical?0:1,y2:vertical?1:0},defs),colors);
    const radial=(id,colors)=>stops(QB.s('radialGradient',{id:'kv-'+id,cx:'.34',cy:'.23',r:'.82'},defs),colors);
    line('bench',[[0,'081932'],[45,'102c49'],[100,'071426']],true);
    line('glass',[[0,'83dafe',.49],[3,'ebfaff',.46],[8,'6cadd3',.34],[22,'214965',.21],[63,'102132',.13],[87,'97d6fc',.17],[96,'b4e5f9',.37],[100,'325271',.38]],true);
    line('glass-edge',[[0,'a3c5d6'],[20,'618aaa'],[53,'aee2ff'],[80,'557997'],[100,'9ebbdc']]);
    line('metal',[[0,'2b465b'],[8,'6696b2'],[24,'e3f6ff'],[35,'a4b9ca'],[56,'425d7a'],[80,'1b3653'],[93,'486682'],[100,'b4e0ff']]);
    line('rim',[[0,'648193'],[16,'c4d6e3'],[32,'526e8c'],[55,'1e3554'],[93,'758ba0'],[100,'23425f']],true);
    line('brass',[[0,'9c531f'],[13,'ffca6c'],[30,'fff4d1'],[54,'dd9b43'],[78,'935120'],[100,'f3bf68']]);
    radial('p',[[0,'fff7e6'],[23,'ffcb80'],[54,'f59045'],[82,'c75325'],[100,'8e3219']]);
    radial('n',[[0,'e1fffa'],[23,'85f2e3'],[55,'23bfb6'],[82,'098780'],[100,'03515a']]);
    radial('e',[[0,'ffffea'],[36,'ffe6a0'],[69,'ffc146'],[100,'dd7816']]);
    radial('dial',[[0,'fffef6'],[80,'eef5fc'],[100,'d0dde4']]);
  }
  installPaint();

  var FONT = 'Golos Text,Segoe UI,Arial,sans-serif', MATH = 'PT Serif,Georgia,serif';
  G.C = { ink: '#101f35', ink2: '#465773', teal: '#00796d', amb: '#ED9C28', ambd: '#8a4c07', vio: '#6259BB', viod: '#53449a', ter: '#B83B30', line: '#d7e2eb', paper: '#ffffff', soft: '#EDF4F9', e: '#E0A12E', night: '#0b1c32' };
  G.clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  G.ease = function (k) { k = G.clamp(k); return k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; };
  G.seg = function (k, a, b) { return G.ease((k - a) / (b - a)); };
  G.n = function (v, d) { return QB.num(v, d); };
  function op(o) { return o == null || o >= 1 ? '' : ' opacity="' + G.clamp(o).toFixed(3) + '"'; }
  G.g = function (inner, o, tr) { if (o != null && o <= 0.001) return ''; return '<g' + op(o) + (tr ? ' transform="' + tr + '"' : '') + '>' + inner + '</g>'; };
  G.line = function (x1, y1, x2, y2, p, col, w, dash) {
    p = p == null ? 1 : G.clamp(p); if (p <= 0) return '';
    return '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + (x1 + (x2 - x1) * p).toFixed(1) + '" y2="' + (y1 + (y2 - y1) * p).toFixed(1) + '" stroke="' + (col || G.C.ink) + '" stroke-width="' + (w || 2.5) + '" stroke-linecap="round"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>';
  };
  G.arrow = function (x1, y1, x2, y2, p, col, w, label, lo) {
    p = p == null ? 1 : G.clamp(p); if (p <= 0) return '';
    col = col || G.C.ink; w = w || 3.5;
    var X = x1 + (x2 - x1) * p, Y = y1 + (y2 - y1) * p, a = Math.atan2(Y - y1, X - x1), s = 9 + w * 1.6, len = Math.hypot(X - x1, Y - y1);
    if (len < 2) return '';
    var o = '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + (X - Math.cos(a) * s * .6).toFixed(1) + '" y2="' + (Y - Math.sin(a) * s * .6).toFixed(1) + '" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round"/>';
    o += '<path d="M' + X.toFixed(1) + ' ' + Y.toFixed(1) + 'L' + (X - s * Math.cos(a - .42)).toFixed(1) + ' ' + (Y - s * Math.sin(a - .42)).toFixed(1) + 'L' + (X - s * Math.cos(a + .42)).toFixed(1) + ' ' + (Y - s * Math.sin(a + .42)).toFixed(1) + 'Z" fill="' + col + '"/>';
    if (label && p > .6) { lo = lo || {}; o += G.f((x1 + X) / 2 + (lo.dx || 0), (y1 + Y) / 2 + (lo.dy == null ? -12 : lo.dy), label, { s: lo.s || 20, f: col, a: lo.a || 'middle', op: (p - .6) / .4 }); }
    return o;
  };
  /* текст с индексами: E_ф, E_{max}, λ_{кр}, 10^{14} */
  G.f = function (x, y, src, o) {
    o = o || {}; var s = o.s || 18, out = '', re = /([_^])(\{[^}]*\}|[A-Za-zА-Яа-яёЁ0-9½]+)/g, last = 0, m, shift = 0;
    var esc = function (t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
    src = String(src);
    while ((m = re.exec(src))) {
      if (m.index > last) { out += '<tspan' + (shift ? ' dy="' + (-shift) + '"' : '') + '>' + esc(src.slice(last, m.index)) + '</tspan>'; shift = 0; }
      var t = m[2].replace(/^\{|\}$/g, ''), d = m[1] === '_' ? s * .28 : -s * .38;
      out += '<tspan dy="' + (d - shift).toFixed(1) + '" font-size="' + (s * .68).toFixed(1) + '">' + esc(t) + '</tspan>'; shift = d; last = re.lastIndex;
    }
    if (last < src.length) out += '<tspan' + (shift ? ' dy="' + (-shift).toFixed(1) + '"' : '') + '>' + esc(src.slice(last)) + '</tspan>';
    return '<text x="' + (+x).toFixed(1) + '" y="' + (+y).toFixed(1) + '" font-family="' + (o.m ? MATH : FONT) + '" font-size="' + s + '" fill="' + (o.f || G.C.ink) + '"' + (o.a ? ' text-anchor="' + o.a + '"' : '') + (o.w ? ' font-weight="' + o.w + '"' : '') + (o.i ? ' font-style="italic"' : '') + op(o.op) + '>' + out + '</text>';
  };
  G.t = G.f;
  G.rect = function (x, y, w, hh, fill, o) { o = o || {}; if (w < 0) { x += w; w = -w; } return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + Math.max(0, w).toFixed(1) + '" height="' + Math.max(0, hh).toFixed(1) + '" rx="' + (o.rx == null ? 6 : o.rx) + '" fill="' + (fill || 'none') + '"' + (o.s ? ' stroke="' + o.s + '" stroke-width="' + (o.sw || 2) + '"' : '') + (o.d ? ' stroke-dasharray="' + o.d + '"' : '') + op(o.op) + '/>'; };
  G.circ = function (x, y, r, fill, o) { o = o || {}; return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + Math.max(0, r).toFixed(1) + '" fill="' + (fill || 'none') + '"' + (o.s ? ' stroke="' + o.s + '" stroke-width="' + (o.sw || 2) + '"' : '') + (o.d ? ' stroke-dasharray="' + o.d + '"' : '') + op(o.op) + '/>'; };
  G.path = function (d, col, w, o) { o = o || {}; return '<path d="' + d + '" fill="' + (o.fill || 'none') + '" stroke="' + (col || G.C.ink) + '" stroke-width="' + (w || 2.5) + '" stroke-linecap="round" stroke-linejoin="round"' + (o.d ? ' stroke-dasharray="' + o.d + '"' : '') + op(o.op) + '/>'; };
  G.poly = function (pts, p) { p = p == null ? 1 : G.clamp(p); var n = Math.max(2, Math.round(pts.length * p)); return pts.slice(0, n).map(function (q, i) { return (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(''); };
  /* синусоида-«пакет»: фотон */
  G.wave = function (x1, y1, x2, y2, n, amp, col, w, p) {
    p = p == null ? 1 : G.clamp(p); if (p <= 0) return '';
    var L = Math.hypot(x2 - x1, y2 - y1); if (!(L > 1) || !(n > 0)) return '';
    var ux = (x2 - x1) / L, uy = (y2 - y1) / L, N = Math.max(8, Math.round(n * 14 * p)), d = '';
    for (var i = 0; i <= N; i++) { var f = i / N * p, a = Math.sin(f * n * 2 * Math.PI) * amp; d += (i ? 'L' : 'M') + (x1 + ux * L * f - uy * a).toFixed(1) + ' ' + (y1 + uy * L * f + ux * a).toFixed(1); }
    return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + (w || 3) + '" stroke-linecap="round"/>';
  };
  G.photon = function (x, y, col, ang, len) { len = len || 34; ang = ang || 0; var c = Math.cos(ang), s = Math.sin(ang); return G.wave(x - c * len / 2, y - s * len / 2, x + c * len / 2, y + s * len / 2, 3, 6, col, 3); };
  G.electron = function (x, y, r) { r = r || 9; return G.circ(x, y, r, 'url(#kv-e)', { s: '#865219', sw: 1.15 }) + '<rect x="' + (x - r * .5).toFixed(1) + '" y="' + (y - 1.2).toFixed(1) + '" width="' + r.toFixed(1) + '" height="2.4" fill="' + G.C.ambd + '"/>'; };
  G.tag = function (x, y, txt, col, o) { o = o || {}; var s = o.s || 16, w = o.w || (String(txt).length * s * .55 + 22); return G.g(G.rect(x - (o.a === 'start' ? 0 : w / 2), y - s * .95, w, s * 1.6, o.fill || '#fff', { rx: s * .8, s: col || G.C.ink, sw: 2 }) + G.f(x + (o.a === 'start' ? w / 2 : 0), y + s * .25, txt, { s: s, f: col || G.C.ink, a: 'middle', w: 600 }), o.op); };
  /* ось + шкала */
  G.axes = function (x0, y0, w, hh, xl, yl, p) {
    p = p == null ? 1 : p;
    return G.arrow(x0, y0, x0 + w, y0, p, G.C.ink, 2.2) + G.arrow(x0, y0, x0, y0 - hh, p, G.C.ink, 2.2) + G.f(x0 + w, y0 + 42, xl, { a: 'end', s: 17, f: G.C.ink2, op: p }) + G.f(x0 - 8, y0 - hh - 10, yl, { s: 17, f: G.C.ink2, op: p });
  };
  /* полоса энергии (горизонтальная) */
  G.bar = function (x, y, w, hh, col, p, label, val) {
    p = p == null ? 1 : G.clamp(p);
    return G.rect(x, y, w * p, hh, col, { rx: 5 }) + (label ? G.f(x, y - 8, label, { s: 16, f: G.C.ink2, op: p }) : '') + (val ? G.f(x + w * p + 8, y + hh * .72, val, { s: 18, w: 600, op: p }) : '');
  };

  // Локальные интервалы пуассоновского потока воспроизводимы при перемотке времени.
  G.events = function(t,rate,windowSeconds,salt=1) {
    if (!(rate>0) || !Number.isFinite(rate)) return [];
    const start=t-windowSeconds, out=[];
    // В иллюстрации рисуем ограниченное число событий. Физическая величина отдельно выводится в показаниях.
    const lambda=Math.min(rate,120);
    for(let b=Math.floor(start);b<=Math.floor(t);b++) {
      const seed=Math.imul(b+177,7919)+Math.imul(salt,104729);
      const random=QB.P.rng(seed>>>0);
      let u=0;
      for(let j=0;j<400;j++) {
        u-=Math.log1p(-random())/lambda;
        if(u>=1 || b+u>t) break;
        if(b+u<=start) continue;
        const id=512*b+j;
        out.push({age:t-b-u, r:QB.P.rng((Math.imul(id+5613,95131)+seed)>>>0),id});
      }
    }
    return out;
  };
  G.bgSoft = function (w, h) { return G.rect(0, 0, w || 600, h || 400, G.C.soft, { rx: 0 }); };

  // Axes use data coordinates; the marker shares the curve's scale.
  G.graph = function (x, y, w, hh, o) {
    var X = function (v) { return x + (v - o.x0) / (o.x1 - o.x0) * w; };
    var Y = function (v) { return y - (v - o.y0) / (o.y1 - o.y0) * hh; };
    var out = '';
    for (var j = 0; j <= 4; j++) {
      var vx = o.x0 + (o.x1 - o.x0) * j / 4, vy = o.y0 + (o.y1 - o.y0) * j / 4;
      out += G.line(X(vx), y, X(vx), y - hh, 1, G.C.line, 1);
      out += G.line(x, Y(vy), x + w, Y(vy), 1, G.C.line, 1);
      out += G.f(X(vx), y + 23, G.n(vx, o.xd == null ? 1 : o.xd), { s: 15, a: 'middle' });
      out += G.f(x - 10, Y(vy) + 5, G.n(vy, o.yd == null ? 1 : o.yd), { s: 15, a: 'end' });
    }
    out += G.line(x, y, x + w, y, 1, G.C.ink, 2) + G.line(x, y, x, y - hh, 1, G.C.ink, 2);
    out += G.f(x, y - hh - 20, o.yl, { s: 18, w: 600 }) + G.f(x + w, y + 48, o.xl, { s: 17, a: 'end' });
    (o.series || []).forEach(function (q) { out += G.path(G.poly(q.pts.map(function (p) { return [X(p[0]), Y(p[1])]; }), o.k == null ? 1 : o.k), q.col || G.C.teal, 3, { d: q.d }); });
    if (o.mark) out += G.line(X(o.mark[0]), y, X(o.mark[0]), Y(o.mark[1]), 1, G.C.ambd, 1.5, '4 4') + G.circ(X(o.mark[0]), Y(o.mark[1]), 7, G.C.amb, { s: G.C.ink });
    return out;
  };

  // По остановленному кадру можно прочитать все подписи, в том числе в печатной версии.
  const { button, icon } = QB;
  /* ядро из шариков */
  function nuc(cx, cy, Z, N, r, o) {
    var A = Z + N, s = '', i; r = r || 10;
    for (i = A - 1; i >= 0; i--) { var a = i * 2.39996, rr = r * 1.05 * Math.sqrt(i), isP = Math.round((i + 1) * Z / A) > Math.round(i * Z / A); s += G.circ(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, r, isP ? 'url(#kv-p)' : 'url(#kv-n)', { s: isP?'#8b3a1c':'#0a4853', sw: .9 }); }
    return G.g(s, o);
  }
  QB.G.nuc = nuc;
  /* запись ядра в SVG */
  function note(x, y, A, Z, X, s, col) { s = s || 40; col = col || G.C.ink; return G.f(x - 4, y - s * .45, String(A), { s: s * .5, a: 'end', f: col, w: 600 }) + G.f(x - 4, y + s * .12, String(Z), { s: s * .5, a: 'end', f: col, w: 600 }) + G.f(x, y, X, { s: s, f: col, w: 700, m: 1 }); }
  QB.G.note = note;

  function closer(label,onClick,ico,cls='icon-button') {
    const b=button('',onClick,ico,cls);
    b.title=label;b.setAttribute('aria-label',label);
    return b;
  }
  let serial=0;
  QB.mountSteps=function(host,id,mid,onComplete,preview=false) {
    const D=QB.steps[id];
    if(!D) return null;
    const st=preview?{}:QB.store.mod(mid);
    st.draft ||= {};
    const memory=st.draft.scene || {};
    const S={}, sliders=[], total=D.steps.length;
    let i=Number.isInteger(memory.index)?Math.max(0,Math.min(total-1,memory.index)):0;
    let k=1, playing=false, raf=0, last=0, visible=true, time=2.4, lastL='',lastR='',lastText='';
    const seen=new Set(Array.isArray(memory.seen)?memory.seen.filter(v=>Number.isInteger(v)&&v>=0&&v<total):[]);
    const params=D.params||[], start=id+'-'+(++serial);
    const picker=h('select',{class:'ex-choose','aria-label':'Кадры объяснения',onchange(){go(+picker.value);}},
      D.steps.map((step,j)=>h('option',{value:j,text:(j+1)+'. '+step.label})));
    const stepName=h('span',{class:'ex-title',id:start+'-label'});
    const heading=h('label',{class:'ex-label'},[stepName,icon('expand'),picker]);
    const counter=h('span',{class:'ex-count'});
    const prev=closer('Предыдущий кадр',()=>go(i-1),'left','btn ex-prev');
    const next=button('Дальше',()=>go(i+1),'arrow','btn pri next-action ex-next');
    const bar=h('div',{class:'ex-top'},[prev,heading,next]);
    const strips=D.steps.map((s,j)=>h('button',{class:'ex-segment',type:'button',title:s.label,
      'aria-label':'Кадр '+(j+1)+'. '+s.label,onclick:()=>go(j)},h('i')));
    const timeline=h('div',{class:'ex-path',role:'group','aria-label':'Навигация по кадрам'},strips);
    const copy=h('div',{class:'ex-explain','aria-live':'polite','aria-atomic':'true'});
    const controls=h('div',{class:'ss-ctrl'});
    for(const p of params){
      const fieldId=start+'-'+p.k;
      const out=h('output',{for:fieldId});
      const input=h('input',{type:'range',id:fieldId,min:p.min,max:p.max,step:p.step||1,value:p.value});
      function read() {
        S[p.k]=input.valueAsNumber;
        const text=(p.fmt?p.fmt(S[p.k]):QB.num(S[p.k],p.dec||0))+(p.unit?' '+p.unit:'');
        out.innerHTML=text;
        input.setAttribute('aria-valuetext',out.textContent);
      }
      input.addEventListener('input',()=>{read(); paint();});
      input.addEventListener('change',save);
      const row=h('div',{class:'sl'},[h('label',{for:fieldId},[h('span',{html:p.label}),out]),input]);
      controls.append(row);sliders.push({input,p,read,row});
      read();
    }
    const reset=button('Исходные значения',()=>{preset(true);paint();save();},'repeat','link-btn ex-reset');
    const values=h('div',{class:'ss-ro'});
    const play=button('',()=>{playing?pause():run();},null,'btn sm ex-play');
    const timeInput=h('input',{type:'range',min:0,max:1000,value:1000,'aria-label':'Ход анимации',class:'ex-slider',
      oninput(){pause(); k=this.valueAsNumber/1000;time=k*duration();paint();label();}});
    const leftButton=button('Установка',()=>which('left'),null,'pane-tab');
    const rightButton=button('Схема',()=>which('right'),null,'pane-tab');
    const switcher=h('div',{class:'pane-switch',role:'group','aria-label':'Вид схемы'},[rightButton,leftButton]);
    const reader=h('div',{class:'ex-player'},[play,timeInput,counter]);
    const parts={};
    const grid=h('div',{class:'diagram-pair'});
    for (const pos of ['left','right']){
      if(!D[pos])continue;
      const title=pos==='left'?(D.leftTitle || 'Установка'):'Разбор';
      const vb=D[pos==='left'?'lvb':'rvb']||'0 0 600 400';
      const box=h('div',{class:'ex-pane ex-'+pos});
      const svg=QB.s('svg',{viewBox:vb,role:'img','aria-label':title});
      const enlarge=closer('Увеличить. '+title,()=>QB.zoomDiagram(svg,pos==='left'?title:D.steps[i].label,
        pos==='left'?[...values.children].map(el=>el.textContent).join(' · '):copy.textContent),'zoom','icon-button zoom-detail');
      enlarge.setAttribute('aria-haspopup','dialog');
      const name=h('span',{text:title});
      box.append(h('div',{class:'ex-cap'},[name,enlarge]),svg);
      grid.append(box);
      parts[pos]={svg,box,name,enlarge};
    }
    grid.classList.toggle('equal',!D.rvb);
    grid.classList.toggle('single',!D.left);
    const lower=h('div',{class:'ex-desk'},[controls,values,reset]);
    const wrap=h('section',{class:'explainer','aria-label':D.title},[
      bar,timeline,D.left && switcher,grid,reader,copy,lower
    ]);
    host.append(wrap);
    function duration(){return D.steps[i].dur||D.dur||3;}
    function save(){
      if(preview)return;
      st.draft.scene={index:i,seen:[...seen],params:{...S}};
      QB.store.save();
      if (seen.size===total && typeof onComplete==='function') onComplete();
    }
    function which(pos) {
      if(!D.left)return;
      grid.dataset.show=pos;
      for(const [key,b] of [['left',leftButton],['right',rightButton]])
        b.setAttribute('aria-pressed',String(key===pos));
    }
    function preset(all,restore=false) {
      const given=restore?memory.params:null,step=D.steps[i];
      let visibleCount=0;
      for (const {input,p,read,row} of sliders) {
        const val=given?.[p.k];
        if(Number.isFinite(val)) input.value=val;
        else if(step.set && step.set[p.k]!=null) input.value=step.set[p.k];
        else if(all) input.value=p.value;
        row.hidden=!!p.steps&&!p.steps.includes(i);
        if(!row.hidden)visibleCount++;
        read();
      }
      reset.hidden=controls.hidden=visibleCount===0;
      lower.hidden=!visibleCount&&!D.readout;
    }
    function paint(){
      const c={i,k,on:j=>j<i?1:j===i?k:0,time,S,step:D.steps[i]};
      const r=D.right(S,c);
      if(r!==lastR){parts.right.svg.innerHTML=r;lastR=r;}
      if(D.left){
        const l=D.left(S,c);
        if(l!==lastL){
          const svg=parts.left.svg,split=l.indexOf('<g data-particles=');
          // Только частицы меняют положение при неизменной настройке прибора.
          if(split>=0 && lastL.startsWith(l.slice(0,split)) && svg.lastElementChild?.hasAttribute('data-particles'))
            svg.lastElementChild.innerHTML=l.slice(l.indexOf('>',split)+1,-4);
          else svg.innerHTML=l;
          lastL=l;
        }
      }
      timeInput.value=Math.round(k*1000);
      timeInput.setAttribute('aria-valuetext',Math.round(k*100)+' %');
      if(D.readout) {
        const text=D.readout(S,c);
        if(text!==lastText){values.innerHTML=text;lastText=text;}
      }
    }
    function label(){
      play.replaceChildren(icon(playing?'pause':k>=1?'repeat':'play'),playing?'Пауза':k>=1?'Повтор':'Пуск');
      play.setAttribute('aria-label',playing?'Пауза анимации':k>=1?'Повтор анимации':'Пуск анимации');
    }
    function pause(){playing=false;if(raf)cancelAnimationFrame(raf);raf=0;label();}
    function run(){
      if(k>=1) {k=0;time=0;}
      playing=true;label();paint();kick();
    }
    function active(){return playing && visible && !document.hidden && !document.body.classList.contains('in-dialog') && !wrap.closest('[hidden]');}
    function tick(now) {
      raf=0;if(!active())return;
      const dt=(now-last)/1000;
      if(dt>=1/45){
        const delta=Math.min(.1,dt);
        last=now;time+=delta;k=Math.min(1,k+delta/duration());paint();
        if(k>=1){pause();return;}
      }
      raf=requestAnimationFrame(tick);
    }
    function kick(){if(!raf&&active()){last=performance.now();raf=requestAnimationFrame(tick);}}
    function go(j,restore=false) {
      if (j===total) {
        if (typeof onComplete==='function') onComplete();
        const more=host.parentElement?.querySelector('.lesson-key');
        if (more) {
          more.focus({preventScroll:true});more.scrollIntoView({block:'start',behavior:QB.reduced?'instant':'smooth'});
        }
        return;
      }
      if(j<0||j>=total)return;
      pause();i=j;picker.value=String(i);
      const step=D.steps[i];
      seen.add(i);
      prev.disabled=i===0;
      const end=i===total-1;
      next.replaceChildren(end?'Вывод':'Дальше',icon(end?'down':'arrow'));
      next.setAttribute('aria-label',end?'Вывод по теме':'Дальше, следующий кадр');
      stepName.textContent=(i+1)+'. '+step.label;
      copy.innerHTML=QB.fmt(step.text);
      parts.right.svg.setAttribute('aria-label',step.label+'. '+copy.textContent);
      counter.textContent=(i+1)+' / '+total;
      parts.right.name.textContent=step.label;
      strips.forEach((strip,j)=>{
        strip.classList.toggle('seen',seen.has(j));
        if(j===i)strip.setAttribute('aria-current','true');else strip.removeAttribute('aria-current');
      });
      which('right');
      preset(false,restore);
      k=1;time=duration();
      if(!restore) save();
      if(QB.reduced || window.matchMedia('print').matches){
        label();paint();
      }else run();
    }
    const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
      visible=entries.at(-1).isIntersecting;if(visible)kick();
    }):null;
    observer?.observe(grid);
    const mutation=new MutationObserver(kick);
    mutation.observe(document.body,{attributes:true,attributeFilter:['class']});
    document.addEventListener('visibilitychange',kick);
    document.addEventListener('qb:step',kick);
    go(i,true);
    function dispose(){
      pause();observer?.disconnect();mutation.disconnect();
      document.removeEventListener('visibilitychange',kick);
      document.removeEventListener('qb:step',kick);
    }
    return {go,dispose,which,set(obj){
      for(const {input,p,read} of sliders)if(Number.isFinite(obj[p.k])) {input.value=obj[p.k];read();}
      paint();
    },get:()=>({i,k,S:{...S}}),pause};
  };
})();
