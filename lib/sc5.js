/* DOCENAR • КВАНТ — живые опыты (левая панель разборов по шагам). Работают непрерывно и слушают те же ползунки. */
(function () {
  'use strict';
  var QB = window.QB, P = QB.P, G = QB.G, C = G.C, n = G.n;
  var PR = '#F2A65A', NE = '#5CC1B8', RED = '#E8503A';
  function L(id, title, fn) { if (QB.steps[id]) { QB.steps[id].left = fn; QB.steps[id].leftTitle = title; } }
  var bg = function () { return G.bgSoft(600, 400) + G.rect(0, 352, 600, 48, '#E6E0D2', { rx: 0 }); };
  var dark = function () { return G.rect(0, 0, 600, 400, C.night, { rx: 0 }); };
  var W = '#E9F0EE';
  function lamp(x, y, col, on) { return G.rect(x, y, 70, 44, '#3B4A50', { rx: 9 }) + G.circ(x + 70, y + 22, 15, col, { op: on ? .95 : .2 }); }
  function meter(cx, cy, val, label, col) { var a = (-60 + 120 * G.clamp(val)) * Math.PI / 180; return G.circ(cx, cy, 34, '#fff', { s: C.ink, sw: 3 }) + '<line x1="' + cx + '" y1="' + (cy + 12) + '" x2="' + (cx + 28 * Math.sin(a)).toFixed(1) + '" y2="' + (cy + 12 - 28 * Math.cos(a)).toFixed(1) + '" stroke="' + (col || C.ter) + '" stroke-width="3.5" stroke-linecap="round"/>' + G.f(cx, cy + 54, label, { s: 14, a: 'middle', f: C.ink2 }); }
  function display(x, y, w, txt, sub) { return G.rect(x, y, w, 46, '#10221F', { rx: 8 }) + G.f(x + w / 2, y + 31, txt, { s: 22, a: 'middle', f: '#7CF0C5', w: 700 }) + (sub ? G.f(x + w / 2, y + 64, sub, { s: 14, a: 'middle', f: C.ink2 }) : ''); }

  /* 2. Фотоны: лампа и счётчик фотонов */
  L('photon2', 'источник и счётчик фотонов', function (S, c) {
    var E = P.photonE(S.lambda), col = P.rgb(S.lambda), rate = P.photonFlux(S.Pm / 1000, S.lambda), vis = rate / 2e16 * 10, s = bg(), j;
    s += lamp(30, 170, col, 1) + G.f(65, 160, 'лазер ' + S.Pm + ' мВт', { s: 15, a: 'middle' });
    var N = Math.max(2, Math.min(18, Math.round(vis))), sz = 14 + 22 * Math.min(1, E / 6);
    for (j = 0; j < N; j++) { var f = ((c.time * .5) + j / N) % 1; s += G.photon(115 + 330 * f, 192 + (j % 3 - 1) * 10, col, 0, sz); }
    s += G.rect(460, 140, 90, 110, '#55686E', { rx: 10 }) + G.circ(505, 195, 26, '#2B424B', { s: '#9FB2B4' }) + G.f(505, 270, 'датчик', { s: 15, a: 'middle' });
    s += display(80, 300, 440, QB.sci(rate, 2).replace('<sup>', '^{').replace('</sup>', '}') + ' фотонов/с');
    s += G.f(300, 60, 'один фотон: ' + n(E) + ' эВ', { s: 22, a: 'middle', w: 700 }) + G.f(300, 88, S.lambda < 380 ? 'ультрафиолет — невидим' : S.lambda > 780 ? 'инфракрасный — невидим' : 'видимый свет', { s: 16, a: 'middle', f: C.ink2 });
    return s;
  });

  /* 4. Измерение h: фотоэлемент с выбранным катодом */
  var SAMP = [2.1, 2.9, 4.3], LAMS = [250, 300, 350, 400, 450, 500];
  L('planck4', 'фотоэлемент с неизвестным катодом', function (S, c) {
    const lam=LAMS[c.i%LAMS.length],A=SAMP[S.smp],p=P.photo(lam,A,50);
    const U=p.emits?p.Emax*Math.min(1,c.k*1.4):0;
    return G.cell({lambda:lam,I:50,A},c,{U});
  });

  /* 5. Давление света: крылышко на нити (опыт Лебедева) */
  L('press5', 'крылышко на тонкой нити (как у Лебедева)', function (S, c) {
    var pr = P.lightPressure(S.I, S.rho), ang = 4 + 26 * pr / P.lightPressure(3000, 1), s = dark(), j;
    s += '<ellipse cx="380" cy="200" rx="180" ry="170" fill="#22404A" stroke="#5C7C86" stroke-width="2"/>' + G.f(380, 392, 'откачанный сосуд', { s: 14, a: 'middle', f: '#9FB2B4' });
    s += G.line(380, 40, 380, 180, 1, '#C9D6D4', 1.5);
    var a = ang * Math.PI / 180, cx = 380, cy = 200, half = 110;
    var x1 = cx - half * Math.cos(a), y1 = cy - half * Math.sin(a) * .25, x2 = cx + half * Math.cos(a), y2 = cy + half * Math.sin(a) * .25;
    s += G.line(x1, y1, x2, y2, 1, '#C9D6D4', 3) + G.rect(x1 - 18, y1 - 34, 36, 68, S.rho > .5 ? '#D9E3E3' : '#11191C', { rx: 3, s: '#9FB2B4' }) + G.rect(x2 - 18, y2 - 34, 36, 68, '#55686E', { rx: 3, s: '#9FB2B4' });
    var cnt = Math.round(3 + S.I / 300);
    for (j = 0; j < cnt; j++) { var f = ((c.time * .7) + j / cnt) % 1; s += G.photon(30 + (x1 - 50) * f, y1 - 20 + (j % 4) * 13, '#FFE9A8', 0, 22); }
    s += G.f(40, 60, 'свет ' + S.I + ' Вт/м²', { s: 16, f: '#FFE9A8', w: 600 }) + G.f(40, 84, S.rho > .5 ? 'зеркальное крылышко' : 'чёрное крылышко', { s: 15, f: '#C9D6D4' });
    s += G.f(40, 340, 'поворот ≈ ' + n(ang, 0) + '° (увеличено)', { s: 16, f: '#F2C36B', w: 600 });
    return s;
  });

  /* 6. Резерфорд: вспышки на экране */
  L('ruth6', 'экран вокруг фольги: каждая вспышка — α-частица', function (S, c) {
    var s = dark(), d = 7 * (S.Z / 79) * (5 / S.E), ev = G.events(c.time, 26, 1.6, 6), cx = 300, cy = 200, R = 165, hits = 0, back = 0;
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="none" stroke="#5CC1B8" stroke-width="12" stroke-opacity=".25"/>';
    s += G.rect(20, 185, 60, 30, '#55686E', { rx: 5 }) + G.line(80, 200, cx - 4, 200, 1, '#F2C36B', 3, '4 6') + G.rect(cx - 3, 120, 6, 160, '#E0B44A', { rx: 1 });
    ev.forEach(function (e) {
      var b = Math.abs(e.r() - .5) * 2 * 60 + .3, th = 2 * Math.atan(d / (2 * b)), sg = e.r() < .5 ? -1 : 1, a = sg * th;
      var x = cx + R * Math.cos(a), y = cy + R * Math.sin(a), o = Math.max(0, 1 - e.age / 1.6);
      s += G.circ(x, y, 7 * o + 2, th > Math.PI / 2 ? '#F0A994' : '#FFE9A8', { op: o }); hits++; if (th > Math.PI / 2) back++;
    });
    s += G.f(300, 30, 'Z = ' + S.Z + ' (' + P.EL[S.Z] + '), ' + n(S.E, 1) + ' МэВ', { s: 17, a: 'middle', f: '#fff', w: 600 }) + G.f(300, 388, 'розовые вспышки — частицы, отброшенные назад', { s: 14, a: 'middle', f: '#F0A994' });
    return s;
  });

  /* 7. Бор: разрядная трубка и атом */
  L('bohr7', 'разрядная трубка с водородом', function (S, c) {
    var s = dark(), j, top = 210, bot = 370, lv = function (m) { return bot - (bot - top) * (1 - 1 / (m * m)); };
    var cyc = c.time % 2.4, up = cyc < 1.2, f = up ? cyc / 1.2 : (cyc - 1.2) / 1.2, nn = S.n, t = P.transition(nn, nn > 2 ? 2 : 1), col = t.color ? P.rgb(t.lambda) : '#B7AEE0';
    s += G.rect(60, 60, 480, 56, '#2B424B', { rx: 28, s: '#9CC3C4' }) + G.rect(80, 74, 440, 28, '#F06AA8', { rx: 14, op: .55 + .25 * Math.sin(c.time * 6) }) + G.rect(40, 70, 26, 36, '#8FA3A8', { rx: 3 }) + G.rect(534, 70, 26, 36, '#8FA3A8', { rx: 3 });
    s += G.f(300, 146, 'разряд возбуждает атомы → они светятся', { s: 15, a: 'middle', f: '#C9D6D4' });
    for (j = 1; j <= 5; j++) s += G.line(330, lv(j), 560, lv(j), 1, '#B7AEE0', j === 1 ? 3 : 1.5) + (j <= 3 ? G.f(325, lv(j) + 5, 'n=' + j, { s: 13, a: 'end', f: '#C9D6D4' }) : '');
    var low = nn > 2 ? 2 : 1, ey = up ? lv(low) - (lv(low) - lv(nn)) * Math.min(1, f * 2) : lv(nn) + (lv(low) - lv(nn)) * Math.min(1, f * 2);
    s += G.electron(445, ey - 9, 9);
    if (!up && f > .5) s += G.wave(460, lv(low) - 30, 460 + 120 * (f - .5) * 2, lv(low) - 60, 4, 6, col, 3);
    s += G.rect(40, 200, 230, 40, '#0B161B', { rx: 4 }); [656.3, 486.1, 434, 410.2].forEach(function (l) { s += G.rect(40 + (l - 380) / 400 * 230 - 2, 200, 4, 40, P.rgb(l), { rx: 0, op: Math.abs(l - t.lambda) < 1 ? 1 : .45 }); });
    s += G.f(155, 260, 'спектр трубки', { s: 14, a: 'middle', f: '#C9D6D4' }) + G.f(155, 300, nn + ' → ' + low + ': ' + n(t.lambda, 0) + ' нм', { s: 18, a: 'middle', f: '#fff', w: 700 });
    return s;
  });

  /* 8. Спектроскоп */
  L('spec8', 'спектроскоп: трубка → призма → экран', function (S, c) {
    var s = dark(), j, ok = S.from > S.to, t = ok ? P.transition(S.from, S.to) : null;
    s += G.rect(20, 160, 110, 40, '#2B424B', { rx: 20, s: '#9CC3C4' }) + G.rect(30, 168, 90, 24, '#F06AA8', { rx: 12, op: .7 }) + G.f(75, 228, 'водород', { s: 14, a: 'middle', f: '#C9D6D4' });
    s += G.line(130, 180, 230, 180, 1, '#fff', 4) + '<path d="M260 110L320 250H200Z" fill="#9CC9C4" fill-opacity=".5" stroke="#EAF6F4" stroke-width="2"/>';
    var lines = [656.3, 486.1, 434, 410.2]; if (t && !lines.some(l => Math.abs(l-t.lambda)<1.5) && t.color) lines.push(t.lambda);
    lines.forEach(function (l, i2) { var y = 120 + (l - 380) / 400 * 200, hl = t && Math.abs(l - t.lambda) < 1.5; s += G.line(290, 182, 520, y, 1, P.rgb(l), hl ? 4 : 2) + G.rect(520, y - 3, 50, 6, P.rgb(l), { rx: 1, op: hl ? 1 : .55 }); if (hl) s += G.circ(545,y,7,'#fff',{s:P.rgb(l),sw:3}); });
    s += G.rect(516, 100, 58, 240, 'none', { rx: 4, s: '#5C7C86' }) + G.f(545, 360, 'экран', { s: 14, a: 'middle', f: '#C9D6D4' });
    s += G.f(300, 40, t ? (t.color ? 'выбранная линия: ' + n(t.lambda, 0) + ' нм' : n(t.lambda, 0) + ' нм — ' + t.region + ', на экране не видна') : 'выберите переход сверху вниз', { s: 17, a: 'middle', f: '#fff', w: 600 });
    s += G.photon(160 + ((c.time * 60) % 60), 180, '#fff', 0, 22);
    return s;
  });

  /* 9. Лазер на стене */
  L('laser9', 'лазер и пятно на стене', function (S, c) {
    const {on,output:pw}=P.laser(S.pump);
    var s = dark(), j, rr = P.rng(Math.floor(c.time * 4));
    s += G.rect(30, 180, 120, 50, '#3B4A50', { rx: 8 }) + G.rect(150, 196, 14, 18, '#55686E', { rx: 2 }) + G.f(90, 260, 'накачка ' + S.pump + ' %', { s: 15, a: 'middle', f: '#C9D6D4' });
    s += G.rect(30, 172, 120 * S.pump / 100, 6, '#B7AEE0', { rx: 3 });
    s += G.rect(540, 60, 40, 300, '#3A5560', { rx: 4 }) + G.f(560, 380, 'стена', { s: 14, a: 'middle', f: '#C9D6D4' });
    if (on) { s += G.line(164, 205, 540, 205, 1, RED, 2 + 2 * pw) + '<circle cx="540" cy="205" r="' + (8 + 6 * pw).toFixed(1) + '" fill="#FFB1A3"/>' + G.circ(540, 205, 4, '#fff'); for (j = 0; j < 14; j++) s += G.circ(170 + rr() * 360, 195 + rr() * 20, 1.5, '#FFD0C8', { op: rr() }); }
    else s += G.f(350, 205, 'генерации нет — луча нет', { s: 18, a: 'middle', f: '#F0A994', w: 600 });
    s += G.f(300, 40, on ? 'лазер работает: узкий луч, одно пятно' : 'добавьте накачку', { s: 18, a: 'middle', f: '#fff', w: 600 });
    return s;
  });

  var NUCS = P.NUC.filter(function (q) { return q.A > 1; });

  /* 10. Масс-спектрометр: изотопы разделяются по массе */
  L('nuc10', 'масс-спектрометр: ионы отклоняются по массе', function (S, c) {
    const A=S.Z+S.N, max=A+1, x0=78, y0=288;
    let s=dark();
    s+=G.rect(26,64,548,226,'#183751',{rx:18,s:'#4f6c84'});
    for(let x=57;x<570;x+=52) for(let y=90;y<276;y+=42) {
      s+=G.circ(x,y,3.4,'none',{s:'#476684',sw:1.4})+G.circ(x,y,1.3,'#7b9eb5');
    }
    s+=G.f(300,32,'Однородное магнитное поле',{s:19,a:'middle',f:W,w:600});
    s+=G.f(300,54,'Скорость и заряд ионов одинаковы',{s:15,a:'middle',f:'#adc4d6'});
    s+=G.rect(32,y0,525,7,'#a5bccc',{rx:1});
    s+=G.rect(x0-14,y0+18,28,55,'#6b8599',{rx:8})+G.arrow(x0,y0+36,x0,y0-18,1,'#fff',2.5);
    s+=G.f(x0,384,'ионы',{s:16,a:'middle',f:'#fff'});
    const iso=[A-1,A,A+1].filter(a=>a>=S.Z && a>0);
    for(const [j,a] of iso.entries()) {
      const r=195*a/max, main=a===A, col=main?'#72f4dd':'#bbc9d8';
      const phi=((c.time*.33+j/5)%1)*Math.PI, hit=x0+2*r;
      const cap=x0+390-76*(max-a);
      s+=G.path('M'+x0+' '+y0+' a'+r+' '+r+' 0 0 1 '+(2*r)+' 0',col,main?3:1.5,{d:main?null:'4 6'});
      s+=G.circ(x0+r*(1-Math.cos(phi)),y0-r*Math.sin(phi),main?6:4,col,{s:C.night,sw:1});
      s+=G.rect(hit-2,y0-1,4,10,col,{rx:1});
      s+=G.path('M'+hit+' '+(y0+9)+' L'+cap+' 331',col,1.7);
      s+=G.f(cap,355,'A = '+a,{a:'middle',s:16,f:col,w:main?700:400});
    }
    s+=G.f(321,386,'Больше масса — больше радиус',{s:18,a:'middle',f:'#fff',w:600});
    return s;
  });

  /* 11 и 12. Сравнение атомных масс и энергии связи для выбранного нуклида. */
  const ivory='#effaff', faded='#bed3e9', mint='#84f4d4';
  function isotope(q,x,y) {
    const r=Math.min(25,88/(1.05*Math.sqrt(q.A-1)+1));
    return G.nuc(x,y,q.Z,q.A-q.Z,r);
  }
  function nuclidename(q){
    return P.ELN[q.Z].charAt(0).toUpperCase()+P.ELN[q.Z].slice(1)+'-'+q.A;
  }
  L('def11','сумма масс и масса атома',function(S,c){
    const q=NUCS[S.i], N=q.A-q.Z, b=P.binding(q.Z,q.A,q.M);
    const parts=q.Z*P.C.mH+N*P.C.mn, percent=b.dm/parts*100;
    const caption=(x,y,t,size=18,color=ivory,w=500)=>G.f(x,y,t,{s:size,f:color,w});
    let s=dark();
    s+=caption(30,40,nuclidename(q),25,ivory,600)+caption(30,68,'Нейтральный атом',17,faded);
    s+=isotope(q,146,177);
    s+=caption(275,108,q.Z+' × m(H) + '+N+' × m(n)',17,faded);
    s+=caption(275,142,n(parts,6)+' а. е. м.',23,ivory,600);
    s+=G.line(275,169,553,169,1,'#536d8c',1.5);
    s+=caption(275,203,'Масса атома '+q.sym+'-'+q.A,17,faded);
    s+=caption(275,237,n(q.M,6)+' а. е. м.',23,mint,600);
    const f=G.seg(c.k,.12,.7);
    s+=G.rect(30,285,540,88,'#153759',{rx:13,s:'#396081',sw:1.2});
    s+=G.g(caption(52,319,'Δm = '+n(b.dm,6)+' а. е. м.',20,mint,600)+caption(52,352,'Разница составляет '+n(percent,3)+' %',18),f);
    return s;
  });
  L('curve12','средняя энергия связи одного нуклона',function(S,c){
    const q=NUCS[S.i],b=P.binding(q.Z,q.A,q.M);
    let s=dark()+G.f(28,40,nuclidename(q),{s:24,f:ivory,w:600});
    s+=G.f(28,68,'A = '+q.A,{s:17,f:faded});
    s+=isotope(q,150,185);
    const row=(y,t,v,color=ivory)=>G.f(287,y,t,{s:17,f:faded})+G.f(287,y+40,v,{s:27,w:600,f:color});
    s+=row(100,'Энергия связи',n(b.E,2)+' МэВ');
    s+=row(202,'На один нуклон',n(b.perA,2)+' МэВ',mint);
    s+=G.rect(30,300,540,17,'#355471',{rx:8})+G.rect(30,300,540*b.perA/9*G.seg(c.k,0,.7),17,mint,{rx:8});
    for(let tick=0;tick<=9;tick++){
      const x=30+tick*60;
      s+=G.line(x,320,x,326,1,faded,1.4)+G.f(x,345,String(tick),{s:16,a:'middle',f:faded});
    }
    s+=G.f(300,382,'МэВ на нуклон',{a:'middle',s:18,f:mint,w:600});
    return s;
  });
  var RXL = [['α', 'N', 'p'], ['α', 'Be', 'n'], ['p', 'Li', 'α α'], ['α', 'Al', 'n']];
  L('react13', 'пучок частиц бьёт в мишень', function (S, c) {
    var s = dark(), rx = RXL[S.r], ev = G.events(c.time, 3, 1.2, S.r + 3), j;
    s += G.rect(20, 175, 110, 50, '#55686E', { rx: 8 }) + G.f(75, 248, 'пучок ' + rx[0], { s: 15, a: 'middle', f: '#C9D6D4' });
    for (j = 0; j < 6; j++) s += G.circ(140 + ((c.time * 260 + j * 40) % 240), 200, 5, '#F2C36B');
    s += G.rect(380, 120, 20, 160, '#8C9EA2', { rx: 3 }) + G.f(390, 300, 'мишень ' + rx[1], { s: 15, a: 'middle', f: '#C9D6D4' });
    ev.forEach(function (e) { var a = (e.r() - .5) * 2.4, d = 30 + e.age * 260, o = 1 - e.age / 1.2; s += G.circ(390 + d * Math.cos(a), 200 + d * Math.sin(a), 6, '#5CC1B8', { op: o }) + G.circ(390, 200, 18 * (1 - e.age / .3), '#FFF0B8', { op: Math.max(0, 1 - e.age / .3) }); });
    s += G.rect(520, 60, 60, 280, '#2B424B', { rx: 8 }) + G.f(550, 360, 'детектор', { s: 14, a: 'middle', f: '#C9D6D4' });
    s += G.f(300, 40, 'вылетают: ' + rx[2] + '; в мишени появляется новый элемент', { s: 16, a: 'middle', f: '#fff', w: 600 });
    return s;
  });

  /* 14. Камера Вильсона */
  L('decay14', 'камера Вильсона с препаратом', function (S, c) {
    var s = dark(), ev = G.events(c.time, 5, 1.5, 14);
    s += G.circ(300, 200, 170, '#1C313A', { s: '#5C7C86', sw: 2 }) + G.circ(300, 200, 8, '#F2C36B');
    ev.forEach(function (e) {
      var kind = e.r(), a = e.r() * 6.283, o = Math.max(0, 1 - e.age / 1.5), grow = Math.min(1, e.age / .15);
      if (kind < .45) s += G.line(300, 200, 300 + 60 * grow * Math.cos(a), 200 + 60 * grow * Math.sin(a), 1, '#F0A994', 7).replace('/>', ' opacity="' + o.toFixed(2) + '"/>');
      else if (kind < .9) { var pts = [], x = 300, y = 200; for (var k2 = 0; k2 < 30 * grow; k2++) { a += (e.r() - .5) * .5; x += 5 * Math.cos(a); y += 5 * Math.sin(a); pts.push([x, y]); } if (pts.length > 1) s += G.path(G.poly([[300, 200]].concat(pts)), '#F2C36B', 1.5, { op: o }); }
    });
    s += G.f(300, 30, 'толстые короткие — α, тонкие извилистые — β', { s: 16, a: 'middle', f: '#fff', w: 600 }) + G.f(300, 392, 'γ-кванты следа почти не оставляют', { s: 14, a: 'middle', f: '#B7AEE0' });
    return s;
  });

  /* 15. Распад в реальном времени + счётчик */
  var ISO = [['Иод-131', 8.02, 'сут'], ['Цезий-137', 30.1, 'лет'], ['Углерод-14', 5730, 'лет'], ['Радон-222', 3.82, 'сут']];
  L('law15', 'образец и счётчик: активность падает', function (S, c) {
    var iso = ISO[S.iso], per = (c.time % 12) / 3, s = bg(), rr = P.rng(15), j, alive = 0;
    for (j = 0; j < 100; j++) { var life = -Math.log(1 - rr()) / Math.LN2; var ok = life > per; if (ok) alive++; s += G.circ(50 + (j % 10) * 22, 70 + Math.floor(j / 10) * 22, 8, ok ? '#F2C36B' : '#D8DED8', { s: ok ? C.ambd : '#B8C2BE', sw: 1 }); }
    s += G.f(150, 310, 'осталось: ' + alive + ' из 100', { s: 19, a: 'middle', w: 700 });
    var clicks = G.events(c.time, 6 * Math.pow(2, -per), 2, 15);
    s += G.rect(330, 70, 230, 150, '#E8E1D0', { rx: 14, s: C.ink2 }) + G.f(445, 100, 'счётчик', { s: 16, a: 'middle', w: 600 });
    clicks.forEach(function (e) { s += G.rect(345 + (2 - e.age) / 2 * 200, 130, 4, 60, C.ter, { rx: 1, op: 1 - e.age / 2 }); });
    s += display(330, 250, 230, 'прошло ' + n(per * iso[1], iso[1] > 100 ? 0 : 1) + ' ' + iso[2], n(per, 2) + ' T½ · ' + iso[0]);
    return s;
  });

  /* 16. Счётчик Гейгера */
  var NS = [16, 100, 400, 2500];
  L('stat16', 'счётчик Гейгера: щелчки случайны', function (S, c) {
    var N = NS[S.ni], rate = Math.min(40, 1 + N / 70), ev = G.events(c.time, rate, 3, 16), s = bg(), win = Math.floor(c.time), counts = [], j;
    s += G.rect(40, 50, 520, 110, '#E8E1D0', { rx: 14, s: C.ink2 }) + G.f(60, 78, 'щелчки за последние 3 с', { s: 15, f: C.ink2 });
    ev.forEach(function (e) { s += G.rect(60 + (3 - e.age) / 3 * 480, 92, 3, 54, C.ter, { rx: 1 }); });
    for (j = 0; j < 8; j++) { var cnt = G.events(win - j, rate, 1, 16).length; counts.push(cnt); }
    var mx = Math.max.apply(null, counts) || 1;
    counts.reverse().forEach(function (v, i2) { s += G.rect(60 + i2 * 62, 330 - 130 * v / mx, 44, 130 * v / mx, C.teal, { rx: 4 }) + G.f(82 + i2 * 62, 350, v, { s: 15, a: 'middle', w: 600 }); });
    s += G.f(300, 190, 'число импульсов за секунду колеблется', { s: 16, a: 'middle', w: 600 }) + G.f(300, 385, 'образец: ' + N + ' ядер (частота условная)', { s: 14, a: 'middle', f: C.ink2 });
    return s;
  });

  /* 17. Дозиметр у источника */
  L('dose17', 'дозиметр у источника', function (S, c) {
    var s = bg(), rate = Math.pow(2, -S.sh) / (S.r * S.r), x = 130 + S.r * 55, j, ev = G.events(c.time, Math.min(30, 8 * rate + .3), 1, 17), dose = rate * ((c.time * 4) % (S.t + .001));
    s += G.circ(70, 210, 18, '#F2C36B', { s: C.ink }) + G.f(70, 216, '☢', { s: 16, a: 'middle' });
    for (j = 0; j < S.sh; j++) s += G.rect(x - 40 - j * 10, 140, 7, 140, '#9FB2B4', { rx: 2 });
    ev.forEach(function (e) { var f = Math.min(1, e.age * 2); s += G.photon(90 + (x - 100) * f, 210 + (e.r() - .5) * 60 * f, C.vio, 0, 16); });
    s += G.circ(x, 170, 15, '#5CC1B8') + G.rect(x - 14, 187, 28, 64, '#5CC1B8', { rx: 10 }) + G.rect(x - 22, 120, 44, 24, '#10221F', { rx: 4 });
    s += display(330, 300, 250, n(dose, 2) + ' отн. ед.', 'накоплено за ' + Math.round((c.time * 4) % (S.t + .001)) + ' из ' + S.t + ' мин');
    s += G.f(300, 40, n(S.r, 1) + ' м · ' + S.sh + ' слоёв экрана · мощность ' + n(rate, 3), { s: 16, a: 'middle', w: 600 });
    return s;
  });

  /* 18. Активная зона: нейтроны и деления */
  L('fis18', 'активная зона: нейтроны и деления', function (S, c) {
    var s = dark(), rate = Math.max(.3, 10 * Math.pow(S.k, (c.time % 10) * 3)), ev = G.events(c.time, Math.min(60, rate), 1, 18), j;
    s += G.rect(40, 40, 520, 300, '#1C313A', { rx: 16, s: '#5C7C86' });
    for (j = 0; j < 30; j++) s += G.circ(80 + (j % 6) * 90, 80 + Math.floor(j / 6) * 60, 9, '#E0A12E', { op: .5 });
    ev.forEach(function (e) { var x = 80 + Math.floor(e.r() * 6) * 90, y = 80 + Math.floor(e.r() * 5) * 60, o = 1 - e.age; s += G.circ(x, y, 22 * (1 - o) + 6, '#FFF0B8', { op: o * .8 }); for (var k2 = 0; k2 < 2; k2++) { var a = e.r() * 6.283; s += G.circ(x + 70 * e.age * Math.cos(a), y + 70 * e.age * Math.sin(a), 4, NE, { op: o }); } });
    s += G.f(300, 372, S.k > 1.004 ? 'k > 1: делений всё больше (сброс каждые 10 с)' : S.k < .996 ? 'k < 1: реакция гаснет' : 'k = 1: ровная мощность', { s: 16, a: 'middle', f: S.k > 1.004 ? '#F0A994' : '#fff', w: 600 });
    s += G.f(300, 26, 'делений в секунду ≈ ' + n(Math.min(60, rate), 0) + (rate > 60 ? '+' : ''), { s: 17, a: 'middle', f: '#F2C36B', w: 700 });
    return s;
  });

  /* 19. Плазма: тепловое движение и слияния */
  L('fus19', 'горячая плазма дейтерия и трития', function (S, c) {
    const v=Math.sqrt(S.T/15), rr=P.rng(19);
    // Скорости двух изотопов в проекции, отражение частицы при выходе из окна.
    // Плотность вспышек условна и не предназначена для оценки выхода реакции.
    const ev=G.events(c.time,24/(1+Math.pow(90/S.T,2.1)),.6,19);
    let s=dark()+G.rect(30,50,540,290,'#172e41',{rx:16,s:'#46647e'});
    const mirror=(d,w)=>Math.abs(((d%(2*w))+2*w)%(2*w)-w);
    for(let j=0;j<40;j++){
      const radius=Math.sqrt(-2*Math.log1p(-rr())),angle=2*Math.PI*rr();
      const advance=c.time*23*v*radius*(j%2?1:Math.sqrt(2/3));
      const x=40+mirror(rr()*520+advance*Math.cos(angle),520), y=60+mirror(rr()*270+advance*Math.sin(angle),270);
      s+=G.circ(x,y,j%2?4.6:5.4,j%2?PR:NE,{op:.92});
    }
    ev.forEach(e=>{
      const x=80+e.r()*440,y=90+e.r()*210,o=1-e.age/.6;
      s+=G.circ(x,y,20*(1-o)+5,'#fff3b7',{op:o});
    });
    s+=G.f(132,32,'T = '+S.T+' млн К',{s:21,a:'middle',f:'#fff',w:700})+
      G.f(341,32,'дейтерий',{s:18,a:'middle',f:PR,w:650})+G.f(480,32,'тритий',{s:18,a:'middle',f:NE,w:650})+
      G.f(300,374,'Вспышки обозначают слияния. Частота условная.',{s:17,a:'middle',f:'#f5db97',w:600});
    return s;
  });

  /* 20. Камера с полем: треки выбранной частицы + космические */
  var PT = [['электрон', -1, '#F2C36B'], ['позитрон', 1, '#5CC1B8'], ['протон', 1, PR], ['α', 2, '#B7AEE0']];
  L('part20', 'пузырьковая камера в магнитном поле', function (S, c) {
    var s = dark(), q = PT[S.pt], R = P.trackRadius(S.p, q[1], S.B) * 1200, ev = G.events(c.time, 2.5, 1.4, 20);
    s += G.rect(20, 20, 560, 360, '#1C313A', { rx: 14, s: '#5C7C86' });
    for (var yy = 65; yy < 350; yy += 65) for (var xx = 70; xx < 550; xx += 80) s += G.path('M' + (xx - 4) + ' ' + (yy - 4) + 'l8 8m0 -8l-8 8', '#5C7C86', 1);
    s += G.f(300, 42, '× B от наблюдателя · R = ' + n(R / 12, 1) + ' см', { s: 16, a: 'middle', f: '#E9F0EE' });
    ev.forEach(function (e) {
      var o = 1 - e.age / 1.4, grow = Math.min(1, e.age * 2.5), y0 = 60 + e.r() * 280, up = q[1] > 0, cy = y0 + (up ? -R : R), pts = [];
      for (var a = 0; a <= Math.min(5.5, 560 / R) * grow; a += .03) { var px = 40 + R * Math.sin(a), py = cy + (up ? 1 : -1) * R * Math.cos(a); if (px > 575 || py < 25 || py > 375) break; pts.push([px, py]); }
      if (pts.length > 1) s += G.path(G.poly(pts), q[2], S.pt === 3 ? 4 : 2, { op: o });
    });
    s += G.f(300, 396, q[0] + ', ' + S.p + ' МэВ/c, ' + n(S.B, 1) + ' Тл', { s: 14, a: 'middle', f: '#C9D6D4' });
    return s;
  });

  /* 21. Экран с двумя щелями: фотоны по одному */
  L('model21', 'две щели: фотоны копятся на экране', function (S, c) {
    var s = dark(), rate = Math.pow(10, S.lg) / 4, total = Math.min(Math.pow(10, S.lg), rate * (c.time % 8)), N = Math.min(2500, Math.round(total)), rr = P.rng(21), j;
    s += G.rect(40, 40, 520, 300, '#0B161B', { rx: 8 });
    for (j = 0; j < N; j++) { var x, t; do { x = rr(); var u = (x - .5) * 2; t = Math.pow(Math.cos(9 * u), 2) * Math.exp(-u * u * 1.4); } while (rr() > t); s += G.circ(50 + x * 500, 50 + rr() * 280, 1.6, '#FFE9A8'); }
    s += G.f(300, 372, 'N = ' + Math.round(total).toLocaleString('ru') + (total > 2500 ? ' · выборка 2500 точек' : ' фотонов') + ' · цикл 8 с', { s: 16, a: 'middle', f: '#fff', w: 600 });
    return s;
  });

  /* 22. Стол исследователя */
  L('case22', 'стол исследователя: три улики', function (S, c) {
    var s = bg(), j, glow = .6 + .3 * Math.sin(c.time * 5), wave = c.i === 0 ? [434, 486, 656][S.li == null ? 1 : S.li] : 486, fraction = c.i === 0 && S.frac != null ? S.frac : 12.5;
    s += G.rect(30, 70, 200, 36, '#2B424B', { rx: 18, s: '#9CC3C4' }) + G.rect(40, 77, 180, 22, '#F06AA8', { rx: 11, op: glow }) + G.f(130, 130, '1: трубка', { s: 16, a: 'middle', w: 600 });
    s += G.rect(30, 150, 200, 34, '#0B161B', { rx: 4 }); [656, 486, 434].forEach(function (l) { s += G.rect(30 + (l - 380) / 400 * 200 - 2, 150, 4, 34, P.rgb(l), { rx: 0 }); });
    var p = P.photo(wave, 2.14, 60); s += '<ellipse cx="400" cy="110" rx="90" ry="58" fill="#DCEBEA" stroke="#8FB7B5" stroke-width="2"/>' + G.rect(340, 75, 10, 70, '#8C9EA2', { rx: 2 }) + G.rect(450, 82, 6, 56, '#8C9EA2', { rx: 2 });
    s += G.wave(280, 30, 340, 85, 4, 5, P.rgb(wave), 3);
    if (p.emits) for (j = 0; j < 3; j++) s += G.electron(360 + ((c.time * 80 + j * 30) % 90), 95 + j * 15, 6);
    s += G.f(400, 196, '2: ' + wave + ' нм, ' + (p.emits ? 'ток есть' : 'тока нет'), { s: 16, a: 'middle', w: 600 });
    s += G.circ(300, 300, 62, '#1C313A', { s: '#C9D6D4', sw: 2 }); for (j = 0; j < 12; j++) { var a = j * Math.PI / 6; s += G.circ(300 + 48 * Math.cos(a), 300 + 48 * Math.sin(a), 4, '#B6F28A', { op: .25 + .2 * Math.sin(c.time * 2 + j) }); }
    s += G.line(300, 300, 300, 260, 1, '#B6F28A', 3) + G.f(400, 285, '3: тритий', { s: 18, w: 600 }) + G.f(400, 315, n(fraction, 1) + ' % активности', { s: 16, w: 600 }) + G.f(400, 340, n(-Math.log2(fraction / 100) * 12.3, 1) + ' лет', { s: 18, w: 600 });
    return s;
  });

})();
