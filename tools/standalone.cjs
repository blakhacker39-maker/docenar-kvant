/* node tools/standalone.cjs /path/to/DOCENAR-KVANT.html
   Автономная книга открывается по одному адресу на диске. Страницы, иллюстрации,
   шрифты и код взяты из того же дерева, что и выпуск для сайта. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..'),out=process.argv[2];
if(!out)throw Error('Укажите путь к выходному файлу.');
const read=k=>fs.readFileSync(path.join(root,k));
const walk=p=>fs.readdirSync(path.join(root,p),{withFileTypes:true}).flatMap(entry=>{
  const name=path.posix.join(p,entry.name);
  return entry.isDirectory()?walk(name):[name];
});
const pages={},styles={},code={},assets={},mime={
  '.js':'text/javascript','.txt':'text/plain;charset=utf-8','.png':'image/png',
  '.woff2':'font/woff2','.svg':'image/svg+xml','.webp':'image/webp'
};
const data=k=>'data:'+mime[path.extname(k)]+';base64,'+read(k).toString('base64');
const fileNames=['index','teacher','about','gallery','qa','pilot'].map(n=>n+'.html')
  .concat(walk('modules').filter(p=>p.endsWith('.html')));
for(const name of fileNames)pages[name]=read(name).toString('utf8').replace(/^[\s\S]*?<head>/i,'');
for(const k of [...walk('lib'),...walk('modules/data'),...walk('assets')]){
  if(k.endsWith('.css')){
    styles[k]=read(k).toString('utf8').replace(/url\(\.\.\/(assets\/fonts\/[^)]+\.woff2)\)/g,(m,file)=>'url("'+data(file)+'")');
  }else if(k.endsWith('.js')&&k!=='lib/gsap.min.js'){
    code[k]=read(k).toString('utf8');
  }else if(/\.(?:txt|webp|svg|png)$/.test(k)&&!/(?:og-kvant|topic-\d-sm|source-(?:violet|red)-768|lab-(?:phototube|scattering|reactor)|cover-prism)/.test(k)){
    assets[k]=data(k);
  }
}
assert.equal(Object.keys(pages).length,28);
function boot(pages,styles,code,assets){
  const key=new URLSearchParams(location.search).get('page');
  const page=Object.hasOwn(pages,key)?key:'index.html';
  const relative=path=>new URL(path,'https://local.invalid/'+page);
  const cached=new Map();
  const binary=k=>Object.hasOwn(assets,k)?assets[k]:null;
  function src(v){
    if(!v||/^(?:https?:|data:|blob:)/i.test(v))return v;
    const k=relative(v).pathname.slice(1);
    if(cached.has(k))return cached.get(k);
    let address=binary(k);
    const script=Object.hasOwn(code,k);
    if(script||k.endsWith('.txt')&&address){
      const bytes=script?code[k]:Uint8Array.from(atob(address.split(',')[1]),c=>c.charCodeAt(0));
      address=URL.createObjectURL(new Blob([bytes],{type:script?'text/javascript;charset=utf-8':'text/plain;charset=utf-8'}));
    }
    if(!address)throw Error('Нет файла '+k);
    cached.set(k,address);return address;
  }
  function href(v){
    if(!v||v[0]==='#'||/^(?:[a-z]+:|\/\/)/i.test(v))return v;
    const url=relative(v),k=url.pathname.slice(1);
    if(!Object.hasOwn(pages,k))return k.endsWith('.txt')?src(v):v;
    const q=new URLSearchParams(url.search);
    q.set('page',k);
    return '?'+q+url.hash;
  }
  window.KV_FILE={page,src,href};
  const content=pages[page]
    .replace(/<link rel="preload"[^>]*>/g,'')
    .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,p)=>'<style>'+styles[relative(p).pathname.slice(1)]+'</style>')
    .replace(/<link rel="(icon|apple-touch-icon)" href="([^"]+)"[^>]*>/g,(_,rel,p)=>'<link rel="'+rel+'" href="'+src(p)+'">')
    .replace(/<script (?:defer )?src="([^"]+)"><\/script>/g,(_,p)=>{
      const file=relative(p).pathname.slice(1);
      if(!Object.hasOwn(code,file))throw Error('Нет скрипта '+file);
      return '<script>'+code[file].replace(/<\/script/gi,'<\\/script')+'\n//# sourceURL=kvant/'+file+'\n</script>';
    });
  // В разметку попадает только комплект из репозитория. Параметры URL выбирают готовую страницу из списка.
  document.write(content);
}
const literal=v=>JSON.stringify(v).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
const source='('+boot.toString()+')('+[pages,styles,code,assets].map(literal).join(',')+');';
const html='<!doctype html>\n<html lang="ru"><head><meta charset="utf-8">\n'+
  '<noscript>Включите JavaScript и откройте файл в браузере, чтобы начать занятие.</noscript>\n'+
  '<script>'+source.replace(/<\/script/gi,'<\\/script')+'</script>\n';
if(process.argv.includes('--check')){
  if(fs.readFileSync(out,'utf8')!==html)throw Error('Пересоберите автономную книгу из текущих файлов.');
}else fs.writeFileSync(out,html);
console.log(Object.keys(pages).length+' страниц, '+Object.keys(code).length+' скриптов, '+fs.statSync(out).size+' байт.');
