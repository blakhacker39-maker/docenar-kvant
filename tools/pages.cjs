// Обложки, оглавления и чистый бланк для tools/handouts.py.
const pw=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=process.argv[2];
const books=JSON.parse(fs.readFileSync(path.join(dir,'book.json'),'utf8'));
const faces=fs.readFileSync('lib/style.css','utf8').split('\n').filter(s=>s.startsWith('@font-face')).join('\n').replaceAll('../assets/','assets/');
const root=process.env.SITE||'http://127.0.0.1:8851/docenar-kvant/';
const website='https://blakhacker39-maker.github.io/docenar-kvant/';
const base=faces+`
:root{--teal:#007367;--ink:#101f35;--muted:#425b70;--line:#cfdee3}
*{box-sizing:border-box}html,body{margin:0;color:var(--ink);font-family:"Golos Text",sans-serif;font-size:16px;background:white;line-height:1.45;print-color-adjust:exact;-webkit-print-color-adjust:exact}
a{color:var(--teal);text-decoration:none}
@page{size:A4;margin:0}
.page{width:209.8mm;height:296.6mm;position:relative;overflow:visible;break-after:page;padding:14mm}
.page:last-child{break-after:auto}
.nav{height:42px;display:flex;align-items:center;gap:11px;font-weight:600;letter-spacing:-.03em;font-size:23px}
.nav svg{width:26px;height:32px}
.nav b{font-weight:600;color:var(--teal);border-left:1px solid #bed0d4;padding-left:12px}
.nav span{margin-left:auto;font-size:16px;letter-spacing:.03em;font-weight:500;color:var(--muted)}
.front{padding-top:14mm}
.band{display:flex;align-items:center;justify-content:space-between;font-size:17px;letter-spacing:.08em;font-weight:500;color:var(--teal);margin-top:40px;text-transform:uppercase}
h1{font-size:63px;line-height:.98;font-weight:600;letter-spacing:-.065em;margin:18px 0;max-width:620px;text-wrap:balance}
p{margin:0}
.cover{height:423px;border-radius:24px;background:radial-gradient(ellipse at 53% 54%,#1b4465,#102842 55%,#0a192b 96%);margin:24px 0 27px;display:flex;align-items:center;justify-content:center;position:relative}
.cover:before{content:'';position:absolute;inset:9px;background:radial-gradient(circle,#dfefff36 1px,transparent 1px) center/24px 24px}
.cover img{width:100%;height:436px;object-fit:contain;position:relative}
.meta{margin-top:17px;font-size:21px;line-height:1.38;max-width:638px;color:var(--muted)}
.sign{position:absolute;bottom:14mm;left:14mm;right:14mm;border-top:1.5px solid var(--line);padding-top:18px;display:flex;justify-content:space-between;align-items:center;gap:20px}
.sign div{max-width:490px;font-size:16px;color:var(--muted)}
.sign strong{font-size:19px;color:var(--ink);display:block;margin:0 0 6px}
.sign a{display:inline-flex;align-items:center;gap:14px;font-size:14px;font-weight:500}
.sign em{text-align:right;font-style:normal}
.sign img{width:124px;height:124px}
h2{font-size:43px;font-weight:600;letter-spacing:-.05em;margin:0;line-height:1.1}
.sub{display:flex;align-items:baseline;justify-content:space-between;gap:10px;color:var(--ink);padding:18px 0 9px}
.sub>span{font-size:16px;color:var(--muted)}
.head{display:flex;align-items:center;gap:10px;padding-top:6px;line-height:1.12;min-height:37px;font-size:17px;font-weight:600;letter-spacing:-.02em;margin-top:7px;color:var(--teal)}
.head svg{width:22px}
.head b{margin-right:auto}
.head span{font-size:13px;letter-spacing:0;min-width:68px;text-align:center}
.line{display:flex;align-items:center;gap:10px;border-bottom:1px solid var(--line);font-size:16px;min-height:29px}
.line strong{display:block;flex:1;font-weight:400}
.line .num{width:37px;flex-shrink:0;font-size:14px;color:#4c6577;font-weight:500}
.anchor{font-weight:600;min-width:68px;text-align:center;background:#e9f7f4;border-radius:6px;font-size:15px}
.anchor.min{background:#ecf1fa;color:#34588f}
.help{padding-top:18px;font-size:14px;color:var(--muted)}
.manual .line{min-height:36px}
.answers .line{min-height:26px}
.answers .head{min-height:34px;margin-top:6px}
.answers .help{padding-top:12px}
.grid{border-collapse:collapse;table-layout:fixed;width:100%;margin:18px 0 0;font-size:15px}
td,th{text-align:center;border:1px solid #acbdc5;height:34px;color:var(--ink)}
th{background:#ecf4f6;font-weight:600}
.observation p{margin-block:12px}
.points{font-size:15px;line-height:1.42;color:var(--muted)}
.blank{height:32px;border-bottom:1px solid #999}
`;
const num=v=>String(v).padStart(2,'0');
const jump=(p,cls='',caption=p)=>`<a class="${cls}" href="https://goto.invalid/${p}">${caption}</a>`;
function layout(book,mark){
  const teacher=book.code==='Lessons',guide=book.code==='Guide';
  const header=`<header class="nav">${mark} DOCENAR<b>Квант</b><span>Физика · XI класс</span></header>`;
  const cover=`<section class="page front">${header}
    <div class="band">${book.audience}</div>
    <h1>${book.title.replace(' ','<br>')}</h1>
    <p class="meta">${book.description}</p>
    <div class="cover"><img src="assets/atlas/${book.img}.webp" alt=""></div>
    <div class="sign"><div><strong>Слепенчук Илья Олегович</strong>Гомельский государственный<br>автомеханический колледж<br>Гомель, 2026</div>
      <a href="${website}"><em>Открыть<br>«Квант»</em><img src="assets/images/qr.svg" alt="Код для открытия сайта"></a></div>
  </section>`;
  const toc=`<section class="page contents ${guide?'manual':book.code==='Answers'?'answers':''}">${header}
    <div class="sub"><h2>Содержание</h2><span>${book.title}</span></div>
    ${book.groups.map((title,i)=>`<div class="head"><b>${title}</b>${teacher?'<span>45 мин</span><span>10 мин</span>':'<span>Страница</span>'}</div>
    ${book.rows.filter(x=>x.part===i+1).map(row=>`<div class="line"><span class="num">${row.id.slice(1)}</span><strong>${row.name}</strong>${jump(row.p,'anchor')}${row.p2?jump(row.p2,'anchor min'):''}</div>`).join('')}`).join('')}
    <p class="help">${teacher?'Выберите номер страницы под нужной продолжительностью.':'Нажмите на номер страницы, чтобы перейти к материалу.'} ${book.code==='Practice'?'Для двусторонней печати выберите страницы 3–46 и переворот по длинной стороне.':'Внизу каждой страницы есть ссылка на электронный ресурс.'}</p>
  </section>`;
  const form=`<section class="page observation">${header}
    <div class="sub"><h2>Наблюдения по группе</h2></div>
    <p>Тема ____________________________________ &nbsp; Дата ____________________</p>
    <p>Положите вместе листы А и Б одного участника. Запишите баллы за каждую работу в одну строку без имён. Разность равна баллу Б за вычетом балла А. В каждом бланке можно набрать до 6 баллов.</p>
    <table class="grid"><tr>${['Пара','А','Б','Разность','Пара','А','Б','Разность'].map(v=>'<th>'+v+'</th>').join('')}</tr>${Array.from({length:16},(_,k)=>[k+1,k+17].map(n=>`<td>${n}</td><td></td><td></td><td></td>`).join('')).map(q=>'<tr>'+q+'</tr>').join('')}</table>
    <p class="points">Полных пар ______ &nbsp; Листов без пары ______ &nbsp; Среднее А ______ &nbsp; Среднее Б ______</p>
    <p class="points">Сравнивайте только полные пары. Изменение среднего в группе за один урок само по себе не доказывает эффективность метода.</p>
    <p>Какую ошибку обсудить на следующем занятии?</p><div class="blank"></div><div class="blank"></div>
  </section>`;
  return cover+toc+(guide?form:'');
}

(async()=>{
  const b=await pw.chromium.launch({executablePath:process.env.CHROME_PATH});
  try{
    const page=await b.newPage({viewport:{width:794,height:1123},reducedMotion:'reduce',locale:'ru'});
    await page.goto(new URL('index.html',root).href);const mark=await page.evaluate(()=>QB.MARK);
    const render=async (file,body,css='')=>{
      await page.setContent(`<!doctype html><html lang="ru"><head><meta charset="utf-8"><base href="${root}"><style>${base}${css}</style></head><body>${body}</body></html>`);
      await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()));});
      const status=await page.evaluate(()=>[...document.querySelectorAll('.page')].map(p=>{
        const r=el=>el.getBoundingClientRect(),top=r(p).top;
        const gap=p.querySelector('.sign')?r(p.querySelector('.sign')).top-r(p.querySelector('.cover')).bottom:0;
        return [Math.round(r(p).bottom-r(p.lastElementChild).bottom),Math.round(gap),p.scrollWidth-p.clientWidth];
      }));
      console.log(file,status);
      for(const [space,gap,over] of status)assert(space>=36&&gap>=0&&over<=1);
      await page.pdf({path:path.join(dir,file+'.pdf'),printBackground:true,preferCSSPageSize:true});
    };
    for(const book of books)await render(book.code,layout(book,mark));
    await render('foot',books.map(x=>`<footer><span>К содержанию</span><b>${x.caption} <svg aria-hidden="true" width="13" height="13" viewBox="0 0 18 18" style="vertical-align:-2px"><path d="M3 14L14 3M5 3H14V12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></b></footer>`).join(''),`
     @page{size:210mm 10.6mm}
     footer{width:186mm;height:10mm;display:grid;grid-template-columns:1fr 1fr 1fr;align-items:center;
      color:#00675f;font-size:12.3px;line-height:18px;font-weight:500;margin:0 auto;border-top:1px solid #d6e3eb;break-after:page}
     footer b{text-align:center;font-weight:500}footer:last-child{break-after:auto}`);
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
