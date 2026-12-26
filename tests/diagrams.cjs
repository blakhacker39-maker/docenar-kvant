/* Проверка в браузере с настоящими локальными шрифтами. */
const fs=require('node:fs'), path=require('node:path');
require('./browser.cjs')(async({p,l,ev,goto,arg,out,assert})=>{
  await goto('gallery.html');
  await ev(async()=>{
    for(const font of ['400 20px "Golos Text"','600 20px "Golos Text"','400 22px "PT Serif"','italic 22px "PT Serif"'])await document.fonts.load(font,'вес Ао П h A 10');
    await document.fonts.ready;
    const canvas=document.createElement('div');
    canvas.id='observatory';canvas.style.cssText='position:absolute;top:0;left:0;z-index:200;background:white';
    document.body.append(canvas);
    window.inspectGraph=function(svg){
      const tags=[...svg.querySelectorAll('text')],found=[],box=svg.getBoundingClientRect();
      const vb=svg.viewBox.baseVal,scale=vb.width/box.width;
      const labels=[];
      for(const e of tags) {
        let el=e,opacity=1;
        for(;el!==svg;el=el.parentElement) opacity *= getComputedStyle(el).opacity;
        if(opacity<.55)continue;
        const b=e.getBoundingClientRect(),L=(b.left-box.left)*scale,T=(b.top-box.top)*scale,R=L+b.width*scale,B=T+b.height*scale;
        if(!b.width || !e.textContent.trim())continue;
        const text=e.textContent.trim().replace(/\s+/g,' ');
        const a={text,L,T,R,B};
        if(L< -1 || T< -2 || R>vb.width+1 || B>vb.height+2)found.push(['edge',text,...[L,T,R,B].map(Math.round)]);
        for(const j of labels) {
          const overlapX=Math.min(j.R,R)-Math.max(j.L,L);
          const overlapY=Math.min(j.B,B)-Math.max(j.T,T);
          if(overlapX>2.5 && overlapY>Math.min(B-T,j.B-j.T)*.34)
            found.push(['overlap',j.text,text,Math.round(overlapX)+'×'+Math.round(overlapY)]);
        }
        if(/NaN|Infinity|undefined|\{}|[_^]\{/.test(text))found.push(['formula',text]);
        labels.push(a);
      }
      return found;
    };
  });
  const problems={},counts={panels:0,frames:0,};
  const ids=await ev(()=>Object.keys(QB.steps));
  assert.equal(ids.length,22);
  for(const name of ids){
    const data=await ev(({name,stress})=>{
      const left='0 0 600 400',D=QB.steps[name],canvas=document.getElementById('observatory');
      const S={},reports={},tags=[],controls=D.params||[];
      for(const p of controls)S[p.k]=p.value;
      let size=0,frames=0;
      canvas.replaceChildren();
      for(const [i,step] of D.steps.entries()){
        Object.assign(S,step.set||{});
        const group=QB.h('div',{style:'display:flex;gap:2px;align-items:center;background:#e7eef2;padding:3px;'});
        const panels=[];
        for(const pos of ['left','right']){
          if(!D[pos])continue;
          const vb=(pos==='left'?D.lvb:D.rvb)||left;
          const a=vb.split(/\s+/).map(Number);
          const svg=QB.s('svg',{viewBox:vb,width:a[2],height:a[3],style:'background:#fff;display:block'});
          panels.push({svg,pos});group.append(svg);size++;
        }
        canvas.append(group);
        const variants=[['default',{}]];
        if(stress)for(const p of controls) {
          if(p.steps&&!p.steps.includes(i))continue;
          for(const v of [p.min,p.max])variants.push([p.k+'='+v,{[p.k]:v}]);
        }
        if(stress && controls.length>1) for(const end of ['min','max']){
          variants.push(['all-'+end,Object.fromEntries(controls.map(p=>[p.k,p[end]]))]);
          for(const [i,p] of controls.entries()) {
            const values=Object.fromEntries(controls.map((p,j)=>[p.k,p[j===i?end:end==='max'?'min':'max']]));
            variants.push([p.k+'-'+end,values]);
          }
        }
        for(const [varName,changes] of variants.reverse()){
          const state={...S,...changes};
          for(const k of varName==='default'?[0,.35,.7,1]:[.7,1]){
            const c={i,k,time:k*3,step,S:state,on:j=>j<i?1:j===i?k:0};
            for(const {svg,pos} of panels){
              const markup=D[pos](state,c);
              if(/NaN|undefined|Infinity/.test(markup))reports[[i,pos,'invalid']]=[varName,k,'invalid'];
              svg.innerHTML=markup;
              frames++;
              for(const item of inspectGraph(svg)){
                const sig=[i+1,pos,...item.slice(0,item[0]==='overlap'?3:2)].join(' ');
                if(!reports[sig])reports[sig]=[varName,k,...item.slice(item[0]==='overlap'?3:2)];
              }
            }
          }
        }
      }
      return {size,frames,reports};
    },{name,stress:!process.env.QUICK});
    if(process.env.DRAW){
      const dest=path.join(out,'diagrams');fs.mkdirSync(dest,{recursive:true});
      await ev(()=>{const e=document.querySelector('#observatory');e.style.width='max-content';e.style.position='relative';document.body.replaceChildren(e);});
      await l('#observatory').screenshot({path:path.join(dest,name+'.png')});
    }
    counts.panels+=data.size;counts.frames+=data.frames;
    if(Object.keys(data.reports).length)problems[name]=data.reports;
  }
  await ev(()=>document.getElementById('observatory').remove());
  const issues=Object.values(problems).flatMap(x=>Object.keys(x)).length;
  fs.writeFileSync(path.join(out,'diagram-'+arg+'.json'),JSON.stringify(problems,null,1));
  console.log(arg,counts,issues);
  assert.equal(issues,0,'см. diagram-'+arg+'.json');
});
