/* node tools/check.cjs [cr1366|cr320|wk390|...] [home|opening|...]
   Для браузерных тестов нужен работающий локальный сервер и Playwright. */
const fs=require('node:fs'), path=require('node:path'), os=require('node:os');
const {spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const list=process.argv.slice(2);
const mode=list.shift()||'data';
const files={
  data:['source','physics','answers','mentor','metadata'],
  browser:['home','keyboard','routes','opening','reading','laboratory','lab-physics','investigation',
    'practice','writing','recap','tabs','paper','board','teacher','pilot','gallery','checker','video','links','orbital','access']
};
const set=files[mode==='data'?'data':'browser'];
const variants=list.length?list:set;
if(!/^(?:data|(?:cr|wk)\d+(?:cpu|move)?)$/.test(mode)||variants.some(a=>!set.includes(a)))throw Error('Укажите режим и имена проверок.');
const folder=path.join(process.env.OUTPUT||os.tmpdir(),'checks-'+mode);
fs.mkdirSync(folder,{recursive:true});
const failing=[];
for(const name of variants){
  const start=Date.now();
  const args=mode==='data'?[]:[mode];
  const result=spawnSync(process.execPath,[path.join(root,'tests',name+'.cjs'),...args],{
    cwd:root,env:{...process.env,OUTPUT:folder},encoding:'utf8',maxBuffer:8388608
  });
  const output=[result.stdout,result.stderr,result.error?.message].filter(Boolean).join('\n');
  fs.writeFileSync(path.join(folder,name+'.log'),output);
  console.log(mode,name,result.status===0?'ok':'FAIL',((Date.now()-start)/1000).toFixed(1)+'s');
  if(result.status!==0){failing.push(name);console.error(output.slice(-900));}
}
if(failing.length){console.error(failing.join(', '));process.exitCode=1;}
else console.log('Passed '+variants.length);
