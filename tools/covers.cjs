/* Обложки для ссылок на занятия. Берём действующие заголовки, оформление
   и иллюстрации самого ресурса. Размещение файлов также проверяет tests/metadata.cjs. */
const pw=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=path.join(__dirname,'..','assets');
const dir=path.join(base,'covers');
fs.mkdirSync(dir,{recursive:true});
(async()=>{
  const browser=await pw.chromium.launch({executablePath:process.env.CHROME_PATH});
  try{
    const page=await browser.newPage({viewport:{width:1200,height:630},deviceScaleFactor:1,reducedMotion:'reduce',locale:'ru'});
    await page.goto(new URL('index.html',process.env.SITE||'http://127.0.0.1:8851/docenar-kvant/').href);
    await page.addStyleTag({content:`
      body { margin:0; background:#091728; }
      html { scrollbar-gutter:auto; }
      .hero { height:630px; width:1200px; border-radius:0; padding:0 0 0 62px; line-height:1.1; display:flex; align-items:center }
      .hero>.brand { color:#fff; --teal:var(--aqua); position:absolute; top:54px; left:60px; font-size:32px; gap:14px }
      .hero>.brand strong { padding-left:16px; border-color:#597187; }
      .hero>.brand i { width:39px; height:45px }
      .intro { width:605px; z-index:2; padding:0; }
      .intro h1 { font-size:76px; margin:30px 0 0; font-weight:600; text-wrap:balance; }
      .intro em { font-size:1.085em }
      .kicker-light { font-size:21px; font-weight:500 }
      .instrument,.atlas { position:absolute; right:-23px; top:53px; width:710px; max-width:none }
      .atlas { width:695px; height:475px; right:-23px; top:74px; object-fit:contain }
      .optical { position:absolute; inset:0; height:100%; align-self:stretch; padding:0 }
      .selector,.outcome,.hero .blurb,.hero-actions { display:none }
      .caption { position:absolute; bottom:56px; font-size:26px; color:#cfdeed; font-weight:400; letter-spacing:-.016em }
      .caption i { display:inline-block; width:7px; height:7px; background:var(--aqua); border-radius:50%; margin:0 16px 6px; }
      .hero.subject .intro { width:515px; }
      .hero.subject .intro h1 { letter-spacing:-.045em; margin:24px 0 0; font-size:72px; line-height:1.04; }
      .hero.subject .caption { font-size:25px; line-height:1.22; width:520px; text-wrap:balance }
      .hero.subject .intro { transform:translateY(-2px) }
    `});
    await page.evaluate(async()=>{
      const hero=document.querySelector('.hero');
      const img=hero.querySelector('.apparatus');
      img.removeAttribute('srcset');
      hero.prepend(QB.brand());
      const c=QB.h('div',{class:'caption',raw:'22 занятия<i></i>Опыты и задачи'});
      hero.append(c);
      document.body.replaceChildren(hero);
      await img.decode();await document.fonts.ready;
      const r=img.getBoundingClientRect();
      if(r.top<0||r.bottom>innerHeight)throw Error('Обложка не помещается по высоте');
    });
    await page.screenshot({path:path.join(base,'images','og-kvant.png')});
    const ids=await page.evaluate(()=>QB.TOC.list.map(m=>m.id));
    for(const id of ids){
      const details=await page.evaluate(async id=>{
        const m=QB.TOC.byId[id],g=document.querySelector('.hero'),k=g.querySelector('.kicker-light');
        g.classList.add('subject');
        const subject=g.querySelector('h1'),caption=g.querySelector('.caption');
        k.firstChild.textContent='Занятие '+id.slice(-2);
        k.lastChild.textContent='11 класс';
        subject.textContent=m.subject;
        const topic=QB.TOC.parts[m.part-1].short;
        caption.textContent=m.subject===m.title?'Квантовая физика · '+topic:m.title;
        const img=QB.h('img',{src:'assets/atlas/'+id+'.webp',class:'atlas',alt:''});
        g.querySelector('.optical,.atlas').replaceWith(img);
        await img.decode();await document.fonts.ready;
        for(let size=72;size>=48;size--){
          subject.style.fontSize=size+'px';
          if(subject.scrollWidth<=subject.clientWidth && subject.clientHeight<=212)break;
        }
        return [id,subject.style.fontSize,subject.scrollWidth-subject.clientWidth,subject.getBoundingClientRect().bottom,caption.getBoundingClientRect().top];
      },id);
      console.log(...details);assert(details[2]===0&&details[3]+12<details[4]);
      await page.screenshot({type:'jpeg',quality:94,path:path.join(dir,id+'.jpg')});
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
