/* node tools/build-index.cjs [--check]. No network, no run-time build. */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.join(__dirname, '..');
const offline = 'Обсуждение в парах и запись вывода в тетрадь после исследования.';
const chapters = [
  ['I','Фотоны. Действия света','Свет и фотоны',5],
  ['II','Физика атома','Атом',4],
  ['III','Физика ядра. Элементарные частицы','Ядро и частицы',11],
  ['IV','Единая физическая картина мира','Картина мира',2]
].map(([n,title,short,hours],i)=>({n,title,short,hours,topic:'Тема '+(5+i)+' программы'}));
const names = [
  'Внешний фотоэффект','Гипотеза Планка. Фотон','Уравнение Эйнштейна','Измерение постоянной Планка','Давление света',
  'Опыт Резерфорда','Постулаты Бора','Атомные спектры','Лазеры','Строение ядра','Дефект масс','Энергия связи',
  'Ядерные реакции','Виды излучения','Период полураспада','Статистика распада','Доза излучения','Цепная реакция',
  'Ядерный синтез','Элементарные частицы','Границы моделей','Итоговое расследование'
];
const list=[], search=[], plans=[];
const readable = v => String(v || '').replace(/<[^>]*>/g,'').replace(/\u00a0/g,' ').trim();
function snippet(str) {
  const clean=readable(str);
  if (clean.length<168) return clean;
  const end=clean.slice(0,166).replace(/\s+\S*$/,'');
  return (end.split('$').length%2 ? end : end.slice(0,end.lastIndexOf('$'))).replace(/[,:;\s—]+$/,'')+'…';
}
global.window=global;
global.QB={module(m) {
  const {id,n,part,title,question,program,time,results,goal,prior,tasks,teacher,hook,lab,quiz}=m;
  assert.equal(n,list.length+1);
  assert.equal(id,'m'+String(n).padStart(2,'0'));
  assert.equal(quiz.length,7);
  const subject=names[n-1];
  list.push({ id,n,part,title,subject,question,program,time,q:quiz.length,qids:quiz.map(q=>q.id),results,scene:m.scene,sim:lab.sim,predict:hook.predict?.a });
  const minutes=Array.from(teacher.timing.matchAll(/(\d+) мин/g),m=>Number(m[1]));
  assert.equal(minutes.length,6,id+' phases');assert.equal(minutes.reduce((a,b)=>a+b,0),45,id+' time');
  // Последние минуты делятся между самостоятельным объяснением и общим итогом.
  minutes.push(minutes[5]>=5?2:1);minutes[5]-=minutes[6];
  plans.push({ id, goal, prior, tasks, minutes, timing:teacher.timing, notes:teacher.notes,
    offscreen:teacher.offscreen || offline, results, forecast:hook.predict.q,
    reading:m.theory.map(item=>item.h).filter(Boolean), worked:m.example.task, observation:lab.tasks[0],
    writing:m.transfer.q, criteria:m.transfer.r2 });
  const add=(k,t,d,s)=>search.push({m:id,k,t,d,s});
  add('m',title,subject+' · '+question,'hook');
  m.glossary.forEach(([t,d])=>add('g',t,d,'sum'));
  for (const b of m.theory) {
    if (b.h) add('t',b.h,snippet(b.p?.[0] || b.list?.[0] || b.note || b.warn),'theory');
    if (b.formula) {
      for (const [formula,legend] of (Array.isArray(b.formula[0]) ? b.formula : [b.formula])) {
        add('f','$'+formula+'$',legend || subject,'theory');
      }
    }
  }
  add('l',subject,snippet(lab.intro),'lab');
  quiz.forEach((q,i)=>add('q',subject+' · № '+(i+1),q.q,'q-'+q.id));
}};
for(let i=1;i<=22;i++) require(path.join(root,'modules','data','m'+String(i).padStart(2,'0')+'.js'));
for(const [i,c] of chapters.entries()) assert.equal(list.filter(m=>m.part===i+1).length,c.hours);
function emit(file,source) {
  const output='/* node tools/build-index.cjs */\n'+source+'\n';
  const to=path.join(root,'lib',file);
  if (process.argv.includes('--check')) assert(fs.readFileSync(to,'utf8')===output, 'Run node tools/build-index.cjs to update '+file);
  else fs.writeFileSync(to,output);
}
function rows(data) {return '[\n'+data.map(r=>'  '+JSON.stringify(r)).join(',\n')+'\n]';}
emit('toc.js',`(function(Q){
  const list = ${rows(list)};
  Q.TOC = {list, byId:Object.fromEntries(list.map(m=>[m.id,m])), parts:${rows(chapters)}};
})(window.QB);`);
emit('search.js','window.QB.INDEX = '+rows(search)+';');
emit('teacher-data.js','window.QB.TEACHING = '+rows(plans)+';');
console.log(list.length+' lessons, '+plans.length+' plans, '+search.length+' search entries');

// Заголовки и вопросы в превью должны следовать за редактированием занятий.
const base='https://blakhacker39-maker.github.io/docenar-kvant/';
const esc=value=>readable(value).replace(/&/g,'&amp;').replace(/"/g,'&quot;');
const paths=['index','teacher','gallery','about','pilot'].map(p=>[p+'.html',null])
  .concat(list.map(m=>['modules/'+m.id+'.html',m])).concat([['qa.html',null]]);
for(const [name,m] of paths){
  const file=path.join(root,name);
  const orig=fs.readFileSync(file,'utf8');
  if(name==='qa.html')continue;
  const title=m?esc((m.title.startsWith(m.subject)?m.title:m.subject+' · '+m.title)+' — DOCENAR Квант'):orig.match(/<title>(.+)<\/title>/)[1];
  const desc=m?esc(m.question):orig.match(/<meta name="description" content="([^"]+)"/)[1];
  const canonical=base+name;
  const image=m?'assets/covers/'+m.id+'.jpg':'assets/images/og-kvant.png';
  assert(fs.existsSync(path.join(root,image)),image);
  const alt=m?'Квант. Занятие '+m.n+'. '+m.subject:'Квант. От света к устройству материи. Опыт со светом.';
  const props={title,description:desc,'site_name':'DOCENAR Квант',locale:'ru_BY',url:canonical,
    type:m?'article':'website',image:base+image,'image:width':1200,'image:height':630,'image:alt':esc(alt)};
  const lines=[
    '<link rel="canonical" href="'+canonical+'">',
    '<meta name="description" content="'+desc+'">',
    ...Object.entries(props).map(([p,v])=>'<meta property="og:'+p+'" content="'+v+'">'),
    '<meta name="twitter:card" content="summary_large_image">'
  ];
  const next=orig.replace(/^<(?:meta (?:property="og:[^"]+"|name="(?:description|twitter:card)")|link rel="canonical")[^>]*>\r?\n/gm,'')
    .replace('</title>\n',()=>'</title>\n'+lines.join('\n')+'\n');
  if(process.argv.includes('--check'))assert.equal(next,orig,name);
  else if(next!==orig)fs.writeFileSync(file,next);
}
