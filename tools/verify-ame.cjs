// node tools/verify-ame.cjs /path/to/mass_1.mas20.txt
// https://www-nds.iaea.org/amdc/ame2020/mass_1.mas20.txt
const fs=require('node:fs'),assert=require('node:assert/strict'),P=require('../lib/physics.js');
const lines=fs.readFileSync(process.argv[2],'utf8').split(/\r?\n/);
let count=0;
for(const {Z,A,M,sym} of [...P.NUC,{sym:'n',Z:0,A:1,M:P.C.mn}]){
  const line=lines.find(l=>Number(l.slice(9,14))===Z&&Number(l.slice(14,19))===A&&l.slice(20,23).trim()===sym);
  assert(line,'missing '+sym+A);
  const [a,b]=line.trim().split(/\s+/).slice(-3);
  const value=Number(a)+Number(b)*1e-6;
  const perA=Number(line.slice(54,67));
  const name=sym+'-'+A;
  assert(Math.abs(value-M)<1e-12,name+' mass');
  const binding=P.binding(Z,A,M).perA*1000;
  assert(Math.abs(binding-perA)<.01,name+' binding energy per nucleon');
  console.log(name,M.toFixed(9),binding.toFixed(4),perA);
  count++;
}
assert.equal(P.C.mH,P.nuclide('H',1).M);
console.log('Atomic mass and binding energy checks:',count);
