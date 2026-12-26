'use strict';
const assert=require('node:assert/strict'),P=require('../lib/physics.js');
const near=(v,target,eps=1e-6)=>assert(Math.abs(v-target)<=eps, v+' vs '+target+' ± '+eps);
const relative=(v,target,eps=1e-6)=>near(v/target,1,eps);
const C=P.C;
near(C.h*C.c/C.e*1e9,C.hc_eVnm,1e-6);
relative(C.h/C.e,C.h_eVs,1e-9);
for(let n=150;n<=550;n++){
  const A=n/100,t=C.hc_eVnm/A;
  const edge=P.photo(t,A,50);
  assert(edge.emits);assert.equal(edge.Emax,0);assert.equal(edge.Uz,0);
  assert(P.photo(t*(1-1e-10),A,1).Emax>0);
  assert.equal(P.photo(t*(1+1e-10),A,100).emits,false);
  for(const l of [200,300,400,539,650,700]){
    const s=P.photo(l,A,0),lo=P.photo(l,A,7),hi=P.photo(l,A,70);
    assert.equal(s.emits,false);assert.equal(s.Emax,null);assert.equal(s.rate,0);
    assert.equal(lo.Emax,hi.Emax);assert.equal(lo.Uz,hi.Uz);
    if(hi.emits){
      near(lo.rate*10,hi.rate);near(lo.Uz+A,P.photonE(l),1e-12);
    }else assert.equal(hi.Uz,null);
  }
}
near(P.photo(400,2.3,80).Uz,.8,.001);
near(P.photo(650,2.3,99).Ef,1.91,.005);
assert(!P.photo(650,2.3,99).emits);
for(let l=100;l<=1500;l++){
  const j=P.photonE(l)*C.e;
  relative(j,C.h*P.freq(l),1e-9);
  relative(P.photonMomentum(l),j/C.c,1e-9);
  near(P.photonFlux(1,l)*j,1);
  near(P.lambdaFromE(P.photonE(l)),l,2e-10);
  assert(!P.rgb(l).includes('NaN'));
}
near(P.lightPressure(300,1),2*P.lightPressure(300,0),1e-18);
near(P.lightPressure(C.c,0),1);
near(P.ruthAngle(0,3),180);near(P.ruthAngle(1.5,3),90);
near(P.closestApproach(2,79,5),45.504);
for(let n=1;n<=5;n++){
  near(P.bohrE(n)*n*n,-C.Ry);
  near(P.bohrR(n)/P.bohrR(1),n*n);
  let norm=0,mean=0;
  const dx=.0025;
  for(let i=0;i<64000;i++){
    const r=(i+.5)*dx,pdf=(r*P.hydrogenS(n,r))**2;
    norm+=pdf*dx;mean+=pdf*dx*r;
  }
  near(norm,1,2e-8);near(mean,1.5*n*n,2e-6);
  for(let k=1;k<=6;k++){
    const v=P.transition(n,k),u=P.transition(k,n);
    if(n===k){assert(!v.lambda&&!v.E);continue;}
    assert.equal(v.lambda,u.lambda);assert.equal(v.absorption,n<k);
    near(v.E,P.photonE(v.lambda));near(v.E,Math.abs(P.bohrE(n)-P.bohrE(k)));
  }
}
// Приближение Бора с неподвижным ядром. Сравнение с Hα, Hβ, Hγ, Hδ в воздухе.
for(const [n,l] of [656.28,486.13,434.05,410.17].entries())near(P.transition(n+3,2).lambda,l,.25);
assert.equal(P.NUC.length,19);
const mass=(s,A)=>P.nuclide(s,A).M,n=P.C.mn;
for(const v of P.NUC){
  assert.equal(P.EL[v.Z],v.sym);
  const b=P.binding(v.Z,v.A,v.M);
  assert(b.dm>=0&&b.perA<9);
  near(b.perA*v.A,b.E);
}
near(P.binding(1,1,mass('H',1)).dm,0,1e-14);
near(P.binding(2,4,mass('He',4)).E,28.29566,.0001);
near(P.binding(26,56,mass('Fe',56)).perA,8.79036,.00001);
near(P.reactionQ([mass('H',2),mass('H',3)],[mass('He',4),n]),17.5893,.0001);
near(P.reactionQ([mass('H',2),mass('H',2)],[mass('He',3),n]),3.26891,.0001);
near(P.reactionQ(Array(4).fill(C.mH),[mass('He',4)]),26.73097,.0001);
near(P.reactionQ([mass('U',235),n],[mass('Ba',141),mass('Kr',92),n,n,n]),173.278,.001);
let nuclear={Z:92,A:238};
for(const k of 'abbaaaaabbabba')nuclear=P.decayStep(nuclear.Z,nuclear.A,k==='a'?'alpha':'beta');
assert.deepEqual(nuclear,{Z:82,A:206});
for(let i=0;i<12;i++){
  near(P.decayN(2048,i*3,3),2048/2**i,1e-8);
  near(P.decayProb(i*3,3),1-2**-i,1e-12);
}
let survivors=0;
for(let seed=0;seed<256;seed++){
  const curve=P.simulateDecay(2048,4,1,12,seed);
  assert.deepEqual(P.simulateDecay(2048,4,1,12,seed),curve);
  assert(curve.every((v,i)=>Number.isInteger(v)&&v>=0&&(!i||v<=curve[i-1])));survivors+=curve[4];
}
near(survivors/256,1024,6);
near(P.trackRadius(299.792458,-1,2),.5);
near(P.invSquare(6,2),1/9);
near(P.chain(80,1.5,2),180);
for(let pump=0;pump<=100;pump++){
  const open=P.laser(pump,false),closed=P.laser(pump);
  assert(!open.on);
  assert.equal(closed.on,pump>70);
  assert.equal(closed.neutral,pump===50);
  assert.equal(closed.inverse,pump>50);
  assert.equal(closed.balance,pump>=70);
  near(open.fraction,pump/(pump+50));
  if(pump>70)near(closed.fraction,7/12);
}

near(P.decaySpread(1600,1,1),20);
near(P.decaySpread(64,2,1),Math.sqrt(12));
near(P.decaySpread(6400000,2,1),Math.sqrt(1200000));
near(P.decaySpread(100,0,1),0);
for(const T of [1,5,9,10,11,15,150,200]){
  const v=P.thermalRms(T*1e6,C.mD);
  relative(v*v*C.mD/2,1.5*C.kB*T*1e6,1e-12);
  near(P.thermalRms(4*T*1e6,C.mD),2*v);
}
near(P.thermalRms(15e6,C.mD)/1000,431,1);

for(const [s,v] of [['0,5',.5],['−2.45e-3',-.00245],['1·10⁻⁹',1e-9],['3 × 10^(−5)',3e-5],['10^3',1000],['1 500,2',1500.2],['6е23',6e23]])assert.equal(P.parseNum(s),v);
for(const s of ['1)2','1,2,3','NaN','3/0','1эВ','1e-999','e10','',null,{}])assert(Number.isNaN(P.parseNum(s)),String(s));
for(const x of [1.6e-19,-6.62e-34,4,12.1,2e16]){
  assert(P.checkNum(x*1.02,x).ok);
  assert(!P.checkNum(x*1.0201,x).ok);
  assert(P.checkNum(-x,x).sign);
  assert(P.checkNum(x*100,x).power10);
  assert(!P.checkNum(x*100,x).ok);
  assert(!P.checkNum(0,x).ok);
}
console.log('Physics OK. 401 thresholds, 1401 wavelengths, 5 orbitals, 19 atomic masses, 4 reactions, 256 decay series and numerical input.');
