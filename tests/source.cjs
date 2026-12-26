// Проверяем сам исходный текст, включая недоступные после загрузки повторные ключи.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const parse=require('acorn').parse;
const missed=[];
function visit(node,file){
  if(!node||typeof node!=='object')return;
  if(node.type==='ObjectExpression'){
    const keys=new Map();
    for (const prop of node.properties){
      if(prop.type!=='Property'||prop.computed||prop.kind!=='init')continue;
      const name=String(prop.key.name??prop.key.value);
      if(keys.has(name))missed.push([file,keys.get(name),prop.loc.start.line,name]);
      keys.set(name,prop.loc.start.line);
    }
  }
  for(const k in node)if(!['loc','start','end'].includes(k))visit(node[k],file);
}
let checked=0;
for(const dir of ['lib','modules/data']){
  for(const name of fs.readdirSync(dir).filter(p=>p.endsWith('.js')&&!p.endsWith('.min.js'))){
    const file=path.join(dir,name);
    visit(parse(fs.readFileSync(file,'utf8'),{ecmaVersion:2024,locations:true}),file);checked++;
  }
}
if(missed.length)console.table(missed);
assert.equal(missed.length,0,'Repeated property in the source');
console.log(checked+' files with unique object keys.');
