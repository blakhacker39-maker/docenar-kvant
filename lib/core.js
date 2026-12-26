/* DOCENAR • КВАНТ — ядро: хранилище, формулы, панель, поиск, словарь */
(function () {
  'use strict';
  var QB = window.QB = window.QB || {};
  QB.base = window.QB_BASE || '';
  QB.mods = {}; QB.sims = {}; QB.figs = {};
  QB.module = function (m) { QB.mods[m.id] = m; };
  QB.reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // У показа для класса своя память на странице. Личные ответы и режим
  // преподавателя из постоянного профиля не считываются и не перезаписываются.
  QB.board=new URLSearchParams(location.search).get('board')==='1';
  QB.brief=QB.board&&new URLSearchParams(location.search).get('show')==='10';
  QB.destination=function(url,exit=false){
    if(QB.board&&!exit&&url&&/^(?:\.\.\/)?(?:modules\/)?[a-z0-9_-]+\.html(?:#[^?]*)?$/i.test(url))
      url=url.replace(/\.html/i,'.html?board=1'+(QB.brief?'&show=10':''));
    return window.KV_FILE?KV_FILE.href(url):url;
  };
  /* ---------- DOM ---------- */
  var h = QB.h = function (tag, attrs, kids) {
    var el = document.createElement(tag), k;
    for (k in attrs || {}) {
      if (attrs[k] == null || attrs[k] === false) continue;
      if (k === 'html') el.innerHTML = QB.fmt(attrs[k]);
      else if (k === 'raw') el.innerHTML = attrs[k];
      else if (k === 'text') el.textContent = attrs[k];
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), attrs[k]);
      else el.setAttribute(k, tag==='a'&&k==='href'?QB.destination(attrs[k]):k==='src'&&window.KV_FILE?KV_FILE.src(attrs[k]):attrs[k] === true ? '' : attrs[k]);
    }
    (Array.isArray(kids) ? kids : kids == null ? [] : [kids]).forEach(function (c) { if (c != null && c !== false) el.appendChild(typeof c === 'object' ? c : document.createTextNode(c)); });
    return el;
  };
  var NS = 'http://www.w3.org/2000/svg';
  // Изолированный снимок текущего кадра. Не меняет выбранные параметры опыта.
  QB.zoomDiagram=function(source,name,description) {
    const svg=source.cloneNode(true);
    const label=name||source.getAttribute('aria-label')||'Схема';
    svg.style.width='100%';
    svg.style.maxHeight='none';
    svg.removeAttribute('width');svg.removeAttribute('height');
    const port=QB.h('div',{class:'zoom-scroll',role:'region',tabindex:0,'aria-label':'Схема. Для прокрутки используйте стрелки.'},svg);
    let ratio=1;
    const labelNode=QB.h('output',{'aria-live':'polite'});
    const full=QB.button('Вписать',()=>zoom(1),null,'btn sm');
    const less=QB.button('−',()=>zoom(ratio-.5),null,'btn sm');
    const more=QB.button('+',()=>zoom(ratio+.5),null,'btn sm');
    less.setAttribute('aria-label','Уменьшить');
    more.setAttribute('aria-label','Увеличить');
    function zoom(amount) {
      const x=(port.scrollLeft+port.clientWidth/2)/port.scrollWidth;
      const y=(port.scrollTop+port.clientHeight/2)/port.scrollHeight;
      ratio=Math.max(1,Math.min(4,amount));
      svg.style.width=labelNode.textContent=Math.round(100*ratio)+'%';
      port.scrollLeft=Math.max(0,x*port.scrollWidth-port.clientWidth/2);
      port.scrollTop=Math.max(0,y*port.scrollHeight-port.clientHeight/2);
      const focused=document.activeElement;
      less.disabled=full.disabled=ratio<=1;
      more.disabled=ratio>=4;
      if(focused===more&&more.disabled)less.focus();
      if((focused===less||focused===full)&&less.disabled)more.focus();
    }
    const controls=QB.h('div',{class:'zoom-buttons'},[less,labelNode,more,full]);
    QB.dialog(label,QB.h('div',{class:'zoom-work'},[port,controls,
      description && QB.h('p',{class:'zoom-alt',text:description})]),'diagram-dialog');
    zoom(1);
  };

  QB.sceneZoom = function (panels, label) {
    var zoom = h('button', { class: 'btn sm ghost scene-zoom', type: 'button', text: 'Крупнее', 'aria-label': label, 'aria-pressed': 'false',
      onclick: function () {
        var on = zoom.getAttribute('aria-pressed') !== 'true';
        zoom.setAttribute('aria-pressed', String(on));
        panels.forEach(function (panel) {
          panel.classList.toggle('scene-zoomed', on);
          panel.tabIndex = on ? 0 : -1;
          if (!on) panel.scrollLeft = 0;
        });
      } });
    return zoom;
  };
  QB.s = function (tag, attrs, parent, text) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs || {}) if (attrs[k] != null) el.setAttribute(k, attrs[k]);
    if (text != null) el.textContent = text;
    if (parent) parent.appendChild(el);
    return el;
  };
  QB.esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  /* ---------- формулы: $E_ф = hc/λ$, $2^{-t/T}$, $\frac{hc}{λ}$ ---------- */
  // Разрываем длинные равенства только между выражениями. Внутри дроби или
  // знака корня сохраняются все скобки, индексы и единицы измерения.
  function formula(src) {
    function render(part) {
      const atoms=[];
      const hold=html=>{ atoms.push(html); return String.fromCodePoint(0xe900+atoms.length-1); };
      let text=part.replace(/(?:\^\{(A(?:−4)?|\d+)\}|\^(A|\d+))(?:_\{(Z(?:−2|\+1)?|−?\d+)\}|_(Z|−?\d+))\s*([A-Z][a-z]?|[enp])(?=$|[^a-zA-Z])/g,
        (_,A1,A2,Z1,Z2,X)=>hold(QB.nuc(A1||A2,Z1||Z2,X)));
      // Два индекса одной переменной, например квадрат максимальной скорости.
      text=text.replace(/([A-Za-zα-ω])\^(\d+)_\{([^{}]+)\}/g,(_,v,num,sub)=>
        hold(QB.esc(v)+'<span class="indices"><span>'+num+'</span><span>'+QB.esc(sub)+'</span></span>'));
      const escape=QB.esc;
      const restore=v=>v.replace(/[\ue900-\uf7ff]/g,c=>atoms[c.codePointAt(0)-0xe900]||'');
      const number=s=>s.replace(/\d+(?:[.,]\d+)?|[А-ЯЁа-яё]+/g,w=>'<span class="'+(/\d/.test(w)?'n':'u')+'">'+w+'</span>');
      function inline(s) {return restore(number(escape(s)));}
      for (let d=0;d<6&&/[\\_^]/.test(text);d++){
        const before=text;
        text=text.replace(/([_^])(?:\{([^{}]+)\}|(−?\d+|[a-zA-Zа-яёА-ЯЁ½αβγνλ]+))/g,(_,sign,braces,axis)=>{
          const tag=sign==='_'?'sub':'sup';
          return hold('<'+tag+'>'+inline(braces||axis)+'</'+tag+'>');
        });
        text=text.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g,(_,a,b)=>hold('<span class="frac"><span>'+inline(a)+'</span><span>'+inline(b)+'</span></span>'))
          .replace(/\\sqrt\{([^{}]*)\}/g,(_,a)=>hold('<span class="sq">√<span>'+inline(a)+'</span></span>'));
        if(text===before)break;
      }
      return inline(text);
    }
    let chunks=[],level=0,from=0;
    for(let i=0;i<src.length;i++) {
      const c=src[i];
      if(c==='{'||c==='(')level++;
      else if(c==='}'||c===')')level--;
      if(!level && c===' ' && (/[=≃≠≈∼→+−≤≥>]/.test(src[i+1]) || /[,:]/.test(src[i-1]))) {
        const part=src.slice(from,i).trim();
        if(part)chunks.push(part);
        from=i+1;
      }
    }
    chunks.push(src.slice(from).trim());
    return '<span class="f">'+chunks.filter(Boolean).map(txt=>'<span class="term">'+render(txt)+'</span>').join(' ')+'</span>';
  }
  QB.nuc = function(A,Z,X) {
    const label=X+', A = '+A+', Z = '+String(Z).replace('-','−');
    return '<span class="nuc" role="math" aria-label="'+QB.esc(label)+'"><span class="ix"><span>'+QB.esc(String(A))+'</span><span>'+QB.esc(String(Z).replace('-','−'))+'</span></span>'+QB.esc(X)+'</span>';
  };
  // Не отрывать единицу измерения от значения в строках текста и формулах.
  QB.fmt = function (str) {
    const text=String(str??'')
      .replace(/(\d|<\/sup>|\$) (?=(?:[кмМГнпТмк]{0,2}(?:эВ|Дж|Вт|Гц|Гр|Зв|Кл|Па|Бк|В|м|г|Н|с|А|Тл)|%|а\.е\.м\.|нм|К|сут)(?![а-яёА-ЯЁa-z]))/g,'$1\u00a0')
      .replace(/(α|β|γ|X)-(?=[а-яёА-ЯЁ])/g,'$1‑');
    return text.replace(/\$([^$]+)\$|\{(\d+),(-?\d+),([a-zA-Zαβγνλ]{1,3})\}/g,
      (_,f,A,Z,X)=>f?formula(f):QB.nuc(A,Z,X));
  };
  QB.num = function (v, d) { if (v == null || isNaN(v)) return '—'; return v.toFixed(d == null ? 2 : d).replace('.', ',').replace('-', '−'); };
  QB.sci = function (v, d) { if (!v) return '0'; var e = Math.floor(Math.log10(Math.abs(v))), m = v / Math.pow(10, e); return QB.num(m, d == null ? 2 : d) + '·10<sup>' + String(e).replace('-', '−') + '</sup>'; };

  QB.STEPS = [
    ['hook', 'Прогноз', 'Первый вопрос', 'Выберите, какого результата вы ожидаете от опыта.'],
    ['theory', 'Теория', 'Разбор по шагам', 'Проследите по схеме, как возникает явление.'],
    ['example', 'Пример', 'Решение задачи', 'Открывайте шаги решения по одному и проверяйте свои рассуждения.'],
    ['lab', 'Опыт', 'Проверка прогноза', 'Измените условия опыта и сравните результат со своим прогнозом.'],
    ['quiz', 'Практика', 'Семь заданий', 'Введите или выберите ответ и нажмите «Проверить».'],
    ['transfer', 'Применение', 'Своими словами', 'Запишите объяснение своими словами и сверьтесь с критериями.'],
    ['sum', 'Итог', 'Выводы и словарь', 'Повторите главный вывод и переходите к следующему занятию.']
  ];
  QB.progress = function (id, data=load()) { var st = (data.mods[id] || {}).steps || {}, n = 0; QB.STEPS.forEach(function (s) { if (st[s[0]]) n++; }); return n / QB.STEPS.length; };
  QB.BADGES = { predict: ['Прогноз до опыта', 'Сделан и сохранён первый прогноз'], control: ['Серия наблюдений', 'Сопоставлены измерения или завершена серия заданий на модели'], fix: ['Пересмотр прогноза', 'После опыта выбран верный ответ вместо ошибочного прогноза'], quiz: ['Точная проверка', 'Не менее 5 заданий верно с первой попытки'], transfer: ['Перенос', 'Модель применена к новой ситуации'] };
  /* Храним исходные ответы и попытки v1. Формат файла одинаков для сайта и
     автономного издания. Обновляем изменённое занятие, не затирая другие вкладки. */
  const KEY = 'docenar-kvant-v1', prefix = 'DOCENAR • КВАНТ';
  let mem, snapshot, disk, moving = false, storageWarning = false;
  const obj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const modId = k => /^m(0[1-9]|1[0-9]|2[0-2])$/.test(k);
  const stepId = k => QB.STEPS.some(s => s[0] === k);
  const list = v => Array.isArray(v) ? v : [];
  const object = v => obj(v) ? v : {};
  const answer = v => typeof v === 'string' ? v : '';
  function safeJSON(text) {
    return JSON.parse(text, (key, v) => {
      if (['__proto__','constructor','prototype'].includes(key)) return undefined;
      return typeof v === 'number' && !Number.isFinite(v) ? null : v;
    });
  }
  function records(arr) {
    const out = {};
    for (const [id, r] of Object.entries(object(arr))) {
      if (!obj(r) || !/^[a-z0-9:_-]{1,96}$/i.test(id)) continue;
      const rec = out[id] = { first: typeof r.first === 'boolean' ? r.first : null,
        tries: Number.isSafeInteger(r.tries) && r.tries > 0 ? r.tries : 0, ok: typeof r.ok === 'boolean' ? r.ok : null };
      if (typeof r.value === 'string' || (Array.isArray(r.value) && r.value.every(v => v == null || Number.isSafeInteger(v)))) rec.value = r.value;
      if (Number.isFinite(r.firstAt)) rec.firstAt = r.firstAt;
      if (typeof r.firstValue === 'string' || Array.isArray(r.firstValue)) rec.firstValue = r.firstValue;
    }
    return out;
  }
  function validate(raw) {
    const objIn = object(raw), d = { mods: {}, bm: [], prefs: {}, log: [], revision: 2 };
    if(Number.isSafeInteger(objIn.importedAt)) d.importedAt=objIn.importedAt;
    d.bm = Array.from(new Set(list(objIn.bm).filter(id => typeof id === 'string' && modId(id))));
    for (const k of ['proj', 'teach', 'acad', 'still']) if (object(objIn.prefs)[k] === true) d.prefs[k] = true;
    const last = object(objIn.last);
    if (typeof last.m === 'string' && modId(last.m)) d.last = {
      m: last.m, s: stepId(last.s) ? last.s : 'hook', at: Number.isFinite(last.at) ? last.at : 0
    };
    for (const [id, saved] of Object.entries(object(objIn.mods))) {
      if (!modId(id) || !obj(saved)) continue;
      const lab = object(saved.lab);
      if ('rows' in lab) lab.rows = list(lab.rows).filter(row => obj(row) && [row.l,row.I,row.A].every(Number.isFinite) && row.l >= 200 && row.l <= 700 && row.I >= 0 && row.I <= 100 && row.A>=1.5 && row.A<=5.5)
        .slice(-8).map(({l,I,A,U,c})=>({l,I,A,c:!!c,U:Number.isFinite(U)&&U>=0&&U<=5?U:null}));
      for (const key of ['cs','models','rx']) if (!obj(lab[key])) delete lab[key];
      const m = d.mods[id] = {steps:{}, badges:object(saved.badges), quiz:records(saved.quiz), lab, self:object(saved.self)};
      for (const [key] of QB.STEPS) if (object(saved.steps)[key]) m.steps[key] = 1;
      if (obj(saved.predict) && Number.isInteger(saved.predict.first) && saved.predict.first >= 0 && saved.predict.first < 12) {
        m.predict = {...saved.predict,why:answer(saved.predict.why)};
      }
      if (stepId(saved.resume)) m.resume = saved.resume;
      if (obj(saved.transfer)) m.transfer = {...saved.transfer,text:answer(saved.transfer.text)};
      if (obj(saved.practice)) {
        const p = saved.practice;
        m.practice = {answers:records(p.answers),active:Number.isInteger(p.active)?Math.min(2,Math.max(0,p.active)):0,current:list(p.current).filter(k => typeof k === 'string').slice(0,3),
          round:Number.isSafeInteger(p.round) ? p.round : 0,repeat:!!p.repeat};
      }
      if (Number.isInteger(saved.question)) m.question = Math.max(0, Math.min(6, saved.question));
      if (obj(saved.draft)) m.draft = saved.draft;
    }
    return d;
  }
  function load() {
    if (mem) return mem;
    if (QB.board) return mem=validate({prefs:{proj:innerWidth>760,acad:true}});
    try {
      const data = disk = localStorage.getItem(KEY);
      mem = validate(data ? safeJSON(data) : null);
    } catch (_) { mem = validate(null); QB.store.ok = false; }
    snapshot = JSON.stringify(mem);
    return mem;
  }
  // Панель опыта и поля ввода удерживают ссылки на свои черновики. Сохраняем
  // именно изменения этой вкладки относительно её предыдущего снимка. В
  // других вкладках могут одновременно идти занятия и даже разные вопросы.
  const equal=(a,b)=>a===b||JSON.stringify(a)===JSON.stringify(b);
  function patch(previous,current,other,key=''){
    if(equal(previous,current))return other;
    if(key==='bm'){
      const old=list(previous), next=list(current);
      return [...new Set([...list(other).filter(id=>!old.includes(id)||next.includes(id)),
        ...next.filter(id=>!old.includes(id))])];
    }
    if(!obj(current)||!obj(other)||key==='last')return current;
    const old=object(previous), out={...other};
    if('tries' in current && 'first' in current && 'tries' in other){
      if(!previous&&!current.tries&&current.value==null)return other;
      if(other.first!=null){
        // Первая попытка остаётся первой и при продолжении в соседней вкладке.
        return {...current,first:other.first,firstValue:other.firstValue,firstAt:other.firstAt,
          tries:other.tries+Math.max(0,current.tries-(old.tries||0))};
      }
    }
    for(const k of Object.keys(old))if(!(k in current))delete out[k];
    for(const k of Object.keys(current)){
      if(!equal(old[k],current[k]))out[k]=patch(old[k],current[k],other[k],k);
    }
    return out;
  }
  function leaveStalePage(){
    if(moving)return;
    moving=true;
    document.body?.replaceChildren();
    location.replace(QB.destination(QB.base+'index.html'));
  }
  function combined(raw){
    const data=load();
    if(raw===snapshot || (raw===null&&disk==null))return data;
    const latest=validate(safeJSON(raw||'null'));
    if((raw==null&&disk!=null) || latest.importedAt!==data.importedAt){
      leaveStalePage();return latest;
    }
    return patch(safeJSON(snapshot),data,latest);
  }
  function current(){
    if(QB.board||!QB.store.ok)return load();
    try{return combined(localStorage.getItem(KEY));}catch(_){return load();}
  }
  function save(replace) {
    if(QB.board)return true;
    const data = load();
    try {
      const raw=localStorage.getItem(KEY);
      const saved=replace===true?data:combined(raw);
      if(moving)return false;
      const next=JSON.stringify(saved);
      if(raw!==next)localStorage.setItem(KEY,next);
      disk=next;
      snapshot=saved===data?next:JSON.stringify(data);
      QB.store.ok = true;
      return true;
    } catch (_) {
      QB.store.ok = false;
      if (!storageWarning && document.body && QB.toast) {
        storageWarning = true;
        QB.toast('Браузер не сохраняет ответы. Скачайте их в разделе «Мой прогресс».');
      }
      return false;
    }
  }
  function sync(){
    if(!mem||moving||QB.board||!QB.store.ok)return;
    try{
      const raw=localStorage.getItem(KEY);
      if(raw===disk)return;
      const fresh=combined(raw);
      if(moving)return;
      const changed=!equal(fresh.bm,mem.bm), flags=!equal(fresh.prefs,mem.prefs);
      for(const id in fresh.mods)if(id!==QB.active)mem.mods[id]=fresh.mods[id];
      for(const k of ['bm','prefs','last'])mem[k]=fresh[k];
      disk=raw;
      snapshot=JSON.stringify(mem);
      if(flags){applyPrefs();document.dispatchEvent(new Event('qb:prefs'));}
      if(changed)document.querySelectorAll('[data-bookmark]').forEach(a=>a.dispatchEvent(new Event('qb:refresh')));
      document.dispatchEvent(new CustomEvent('qb:synced',{detail:{changed}}));
    }catch(_){/* При запрете хранения продолжаем занятие в памяти. */}
  }
  window.addEventListener('storage',e=>{
    if(!QB.board&&(e.key===KEY||e.key==null)){
      if(e.newValue===null&&mem&&disk!=null){leaveStalePage();return;}
      sync();
    }
  });
  window.addEventListener('pageshow',e=>{if(e.persisted)sync();});
  QB.store = {
    all: load, current, save, ok: !QB.board,
    mod(id) {
      if (!modId(id)) throw new Error('Неизвестное занятие');
      const d = load();
      return d.mods[id] || (d.mods[id] = {steps:{},badges:{},lab:{},quiz:{},self:{}});
    },
    wipe() { if(QB.board){mem=null;return true;} try { localStorage.removeItem(KEY); } catch (_) { return false; } mem = null; disk = null; return true; },
    export() {
      const file = { app:prefix, exported:new Date().toISOString(), note:'Файл содержит ваши ответы. Перед отправкой проверьте, нет ли в них личных сведений.',data:current() };
      const url = URL.createObjectURL(new Blob([JSON.stringify(file, null, 2)], {type:'application/json'}));
      const a = h('a', {href:url, download:'kvant-progress.json'});
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000);
    },
    read(text) {
      const file = safeJSON(text);
      if (file?.app !== prefix || !obj(file?.data?.mods) || Object.keys(file.data.mods).some(k => !modId(k) || !obj(file.data.mods[k]))) throw Error('Выберите файл прогресса «Кванта».');
      return validate(file.data);
    },
    import(text) {
      if(QB.board)throw Error('Закройте режим показа, чтобы загрузить прогресс.');
      const old = load(), restored = QB.store.read(text);
      restored.importedAt=Math.max(Date.now(),(old.importedAt||0)+1);
      mem = restored;
      if (!save(true)) { mem = old; throw Error('Браузер не смог сохранить данные. Проверьте доступ к хранилищу.'); }
    }
  };
  QB.applyPrefs = applyPrefs;
  QB.badge = function(id, k) {
    if (QB._demo || !QB.BADGES[k]) return;
    const badges = QB.store.mod(id).badges;
    if (badges[k]) return;
    badges[k] = 1;
    QB.store.save();
    if (!load().prefs.acad) QB.toast('В журнале · ' + QB.BADGES[k][0]);
  };
  function applyPrefs() {
    var p = load().prefs, c = document.documentElement.classList;
    c.toggle('proj', !!p.proj); c.toggle('teach', !!p.teach); c.toggle('acad', !!p.acad);
  }
  QB.pref = function (k, v) { load().prefs[k] = v; QB.store.save(); applyPrefs(); document.dispatchEvent(new CustomEvent('qb:prefs')); };

  var printSections = [];
  window.addEventListener('beforeprint', function () {
    document.dispatchEvent(new Event('qb:prepare-print'));
    if(QB.paper)return;
    document.querySelectorAll('details:not([open])').forEach(function (section) {
      printSections.push(section);
      section.open = true;
    });
  });
  window.addEventListener('afterprint', function () {
    printSections.forEach(function (section) { section.open = false; });
    printSections = [];
  });
  QB.next = function (id, d) { var i = QB.TOC.list.findIndex(function (m) { return m.id === id; }); return QB.TOC.list[i + d] || null; };
})();
