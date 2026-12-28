/* Проверяем страницы и публичные метаданные независимо от движка браузера. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const site='https://blakhacker39-maker.github.io/docenar-kvant/';
const pages=['index','gallery','qa','about','teacher','pilot'].map(n=>n+'.html')
  .concat(Array.from({length:22},(_,n)=>'modules/m'+String(n+1).padStart(2,'0')+'.html'));
const check=(dir,file)=>{
  const key=path.join(dir,file);
  assert(!key.includes('..')&&fs.statSync(key).isFile()&&fs.statSync(key).size>0,key);
};
function dimensions(image){
  const b=fs.readFileSync(image);
  if(image.endsWith('.png')&&b.toString('ascii',1,4)==='PNG')return [b.readUInt32BE(16),b.readUInt32BE(20)];
  assert.equal(b.readUInt16BE(0),0xffd8);
  let i=2;
  while(i+10<b.length){
    assert.equal(b[i++],255);
    while(b[i]===255)i++;
    const m=b[i++];
    if([0xc0,0xc1,0xc2].includes(m))return [b.readUInt16BE(i+5),b.readUInt16BE(i+3)];
    const size=b.readUInt16BE(i);assert(size>=2);
    i+=size;
  }
  assert.fail('Нет размеров '+image);
}
const covers=new Set();
for(const file of pages){
  const html=fs.readFileSync(file,'utf8');
  assert.match(html,/<html lang="ru">/);assert.match(html,/<meta name="viewport"/);
  assert(!html.includes('127.0.0.1')&&!html.includes('localhost'));
  for(const tag of html.matchAll(/<(?:link|script|img)\b[^>]+>/g)){
    const key=tag[0].match(/(?:href|src)="([^"]+)"/)?.[1];
    if(key&&!tag[0].includes('rel="canonical"'))check(path.dirname(file),key);
  }
  if(file==='qa.html'){assert(html.includes('name="robots" content="noindex"'));continue;}
  const meta=Object.fromEntries(Array.from(html.matchAll(/property="og:([^"]+)" content="([^"]+)"/g),m=>[m[1],m[2]]));
  assert(html.includes('rel="canonical" href="'+site+file+'"'));
  assert.equal(meta.url,site+file);assert.equal(meta.locale,'ru_BY');
  assert(meta.title&&meta.description&&meta['image:alt']);
  const image=meta.image.slice(site.length);
  assert(meta.image.startsWith(site+'assets/'));
  if(file.startsWith('modules/'))assert.equal(image,'assets/covers/'+path.basename(file,'.html')+'.jpg');
  assert.deepEqual(dimensions(image),[1200,630],image);
  covers.add(image);
}
assert.equal(covers.size,23);
for(const f of ['Notes','Practice','Answers','Guide','Lessons','Card','Method']){
  const pdf=fs.readFileSync('downloads/DOCENAR-KVANT-'+f+'.pdf');
  assert.equal(pdf.toString('ascii',0,5),'%PDF-');
  for(const needle of ['127.0.0.1','goto.invalid','localhost'])assert(!pdf.includes(needle),f);
}
const mp4=fs.readFileSync('downloads/DOCENAR-KVANT.mp4');
assert.equal(mp4.toString('ascii',4,8),'ftyp');
assert(mp4.indexOf('moov')>0&&mp4.indexOf('moov')<mp4.indexOf('mdat'),'Сведения для перемотки должны быть в начале MP4.');
assert(mp4.length>20000000&&mp4.length<32000000);
const vtt=fs.readFileSync('downloads/DOCENAR-KVANT.ru.vtt','utf8');
assert(vtt.startsWith('WEBVTT')&&vtt.includes('00:02:52.400')&&vtt.match(/-->/g).length===45,'Проверьте субтитры');
const captions=vtt.trim().split(/\n\n/).slice(1);
assert.match(captions[2],/^00:00:07\.300 [^\n]+\nЗадачи конкурсного проекта\./);
assert.match(captions[8],/^00:00:24\.080 [^\n]+\nАктуальность разработки проекта\./);
assert.match(captions[13],/^00:00:36\.200 [^\n]+\nФиолетовый луч/);
const projectSource=fs.readFileSync('lib/about.js','utf8');
for(const [i,phrase] of ['базовых знаний','Систематизация знаний','самостоятельной работы','мотивации к изучению','подготовки к аттестации'].entries()){
  const item=captions[3+i].split('\n').slice(1).join(' ');
  assert(item.includes(phrase)&&projectSource.includes(item),phrase);
}
for(const phrase of ['Задачи конкурсного проекта','Актуальность разработки','текущей и промежуточной аттестации'])assert(projectSource.includes(phrase),phrase);
check('downloads','cover.jpg');
// The standalone guide and the web build must both go straight to the handbook.
for (const file of ['lib/navigation.js','downloads/DOCENAR-KVANT.html']) {
 const source=fs.readFileSync(file,'utf8');
 assert(source.includes('https://docenar-os.ilya-physics.workers.dev/posobie'),file);
}
execFileSync(process.execPath,['tools/build-index.cjs','--check']);
execFileSync(process.execPath,['tools/standalone.cjs','downloads/DOCENAR-KVANT.html','--check']);
console.log(pages.length+' pages, '+covers.size+' covers, 7 PDF, MP4, captions, local assets, metadata and portable book verified.');
