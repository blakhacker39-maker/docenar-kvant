/* Независимый пересчёт всех числовых ключей. Порядок совпадает с порядком
   числовых вопросов внутри темы, единицы отражают поля на экране. */
const assert=require('node:assert/strict'),P=require('../lib/physics.js');
global.window=global;
const modules={};
global.QB={P,module:m=>modules[m.n]=m};
require('../lib/practice.js');
const hc=1240, c=3e8, e=1.6e-19, u=931.5;
const main=[
  [hc/400,hc/2.30],
  [hc/620,c/(500e-9)/1e14,2/4e-19/1e18],
  [4.5-2.5,1.5,5-1.8],
  [e*.83/2e14/1e-34,2.3],
  [600/c*1e6,2*50*1500/c*1e3],
  [1e-10/1e-14/1000],
  [-13.6/4,13.6*(1-1/4),13.6/4],
  [3.40-.85,hc/2.55],
  [.010/5e-6/1000],
  [27-13,17+20],
  [.04*u,1.007825+1.008665-2.014102,39.2/u],
  [92.2/12,240*(8.4-7.5)],
  [27+1-4,13-2,.005*u],
  [(238-206)/4,82-(92-2*8)],
  [8000*.5**(15/5),100*(1-.5**2),24/Math.log2(8),5730*Math.log2(1/.25)],
  [.5**2,Math.sqrt(1600*.5*(1-.5))],
  [.35/70*1e3,80/4**2,100/2**3],
  [236-144-89,100*2**5],
  [.0189*u,26.7/4],
  [2*.511,.10*e/1.67e-27/1e6],
  [1e-3/(2*e)/1e15],
  [hc/2.14,12*Math.log2(4)]
];
const extra=Array.from({length:3},(_,i)=>{
  const x=i+1,w=[310,500,800][i];
  return [
    hc/w,hc/w,4+x-2.5,e*(.83*(x+1))/(2*(x+1)*1e14)/1e-34,
    x*300/c*1e6,1e-10/(x*1e-15),-13.6/(x+2)**2,hc/[1.89,2.86,3.02][i],
    x*5e-3/5e-6/1e3,[6,8,12][i],u*x/100,[28.3/4,39.2/7,492.2/56][i],
    u*x/100,4*x,4*x*Math.log2(8),.5**[1,3,4][i],.02*x/2*1e3,50*2**x,
    u*x/100,x+1,(x+1)*1e-3/(2*e)/1e15,4*x*Math.log2(8)
  ];
});
let count=0;
for(let i=1;i<=22;i++){
  const id='m'+String(i).padStart(2,'0');
  require('../modules/data/'+id+'.js');
  const m=modules[i];
  const items=m.quiz.filter(q=>q.type==='num');
  assert.equal(items.length,main[i-1].length,id);
  const variants=QB.practiceBank(m).filter(q=>q.id.startsWith('practice-v'));
  assert.equal(variants.length,3);
  for(const [kind,qs] of [['base',items],['practice',variants]]){
    qs.forEach((q,j)=>{
      const expectation=kind==='base'?main[i-1][j]:extra[j][i-1];
      const tag=[id,q.id,q.a,expectation].join(' ');
      assert(P.checkNum(expectation,q.a,q.tol).ok,tag);
      assert(Math.abs(q.a-expectation)<=Math.abs(expectation)*.002 || Math.abs(q.a-expectation)<1e-10,tag+' rounding');
      assert(!P.checkNum(-expectation,q.a,q.tol).ok,tag+' sign');
      assert(!P.checkNum(10*expectation,q.a,q.tol).ok,tag+' exponent');
      count++;
    });
  }
}
console.log(count-66,'base numbers and 66 variants checked independently.');
