/* Локальная формирующая обратная связь. Ближайшие примеры для каждого
   критерия, веса TF-IDF по фразам. Модель ищет затронутые темы, но не
   приравнивает близость фраз к доказательству и не выставляет балл. */
(function(){
  'use strict';
  const Q=window.QB;
  const stop=new Set('а в бы на от у из за по о и к то для если это даже также их как что до есть эти когда при оказывается во или тогда так можно очень чем его ее того поэтому будет лишь который между каждое только сильнее надо одном своего этот примеру нашем такой'.split(' '));
  function normalize(s){
    return s.toLowerCase().trim().replace(/ё/g,'е').replace(/(\d),(?=\d)/g,'$1.')
      .replace(/[⁻−–]/g,'-').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉]/g,x=>String('⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉'.indexOf(x)%10))
      .replace(/[×·*^]/g,' ').replace(/α/g,' альфа ').replace(/γ/g,' гамма ').replace(/β/g,' бета ')
      .replace(/([0-9])(?=[а-я])/g,'$1 ').replace(/%/g,' процент ').replace(/\s+/g,' ');
  }
  const stem=word=>word.length<5||word.length>28?word:word.replace(/([аеёиоуыэюя])(?:ет|ют|ат|ят)$/u,'$1!').replace(/^([а-я]{3,}?)(?:остью|остей|ого|ому|ам|ов|ем|ом|ах|ый|ая|ые|ое|ею|им|ой|ий|ую|!|ить|ать|ятся|ется|ются|лась|лись|ило|али|ы|а|о|я|е|и|у|ю|ь)$/u,'$1');
  function terms(s){
    const words=(normalize(s).match(/\d+(?:\.\d+)?|[a-zа-я]+/gu)||[]).filter(w=>!stop.has(w)).map(stem);
    const features=new Map();
    for(let i=0;i<words.length;i++){
      const word=words[i];
      const number=/^\d/.test(word);
      features.set('='+word,number?1.3:1);
      if(i)features.set(words[i-1]+' '+word,.8);
      if(word.length>=4&&!number){
        const token='^'+word+'$';
        for(let j=0;j<token.length-2;j++)features.set('#'+token.slice(j,j+3),.8/Math.sqrt(word.length));
      }
    }
    return features;
  }
  let trained;
  function fit(){
    const df=new Map(),rows=[],group={};
    for(const [id,data] of Object.entries(Q.criteria)){
      group[id]=data.goals.map(goal=>goal.phrases.map(phrase=>{
        const features=terms(phrase);
        for(const k of features.keys())df.set(k,1+(df.get(k)||0));
        rows.push(features);return features;
      }));
    }
    function vector(features){
      let sum=0;
      for(const [k,tf] of features){
        const count=df.get(k)||0;
        const v=tf*(count?1+Math.log((1+rows.length)/(1+count)):3);
        features.set(k,v);sum+=v*v;
      }
      return {features,norm:Math.sqrt(sum)};
    }
    for(const id of Object.keys(group))group[id]=group[id].map(goal=>goal.map(vector));
    return {group,vector};
  }
  function score(query,example){
    if(!query.norm||!example.norm)return 0;
    let dot=0,hits=0,count=0,grams=0;
    for(const [k,f] of example.features){
      const g=query.features.get(k);
      if(k[0]==='=')count++;
      if(!g)continue;
      dot+=f*g;
      if(k[0]==='=')hits++;
      if(k[0]==='#')grams++;
    }
    if(hits===0&&grams<6||hits===1&&grams<4&&count>1)return 0;
    const cosine=dot/(query.norm*example.norm);
    const recall=Math.min(1,dot/(example.norm*example.norm));
    // Свободный порядок слов в русском языке. Засчитываем пару общих
    // основ даже при перестановке, один термин сам по себе не создаёт пару.
    const coverage=hits>1?hits/count:0;
    return .38*cosine+.36*recall+.26*coverage;
  }
  function analyze(id,text){
    const guide=Q.criteria[id],input=String(text||'').slice(0,3000);
    if(!guide)return null;
    const full=input.split(/[\n;!?]+|[.](?!\d)/u).map(v=>v.trim()).filter(v=>/,(?!\d)/u.test(v)).slice(0,30);
    const split=input.split(/[\n;!?]+|[.](?!\d)|,(?!\d)/u).map(v=>v.trim()).filter(v=>v.length>1).slice(0,60);
    const norm=input.trim().toLowerCase().replace(/ё/g,'е');
    const statements=norm.replace(/(?:^|\s)не\s+(?:увеличит|повысит|усилит|растет)[а-я]*/gu,'без изменения');
    const cue=guide.pitfalls.find(([re])=>re.test(statements))?.[1];
    const model=trained||(trained=fit());
    const sentences=split.concat(full).map(s=>[s,model.vector(terms(s))]);
    const topics=guide.goals.map((g,i)=>{
      const neighbors=model.group[id][i];
      let best=0,snippet='';
      for(const [text,features] of sentences){
        const ranked=neighbors.map(p=>score(features,p)).sort((a,b)=>b-a);
        const fit=.80*ranked[0]+.15*(ranked[1]||0)+.05*(ranked[2]||0);
        if(fit>best){best=fit;snippet=text;}
      }
      return {name:g.name,ask:g.ask,score:best,snippet,found:best>=.295};
    });
    const missing=topics.find(t=>!t.found);
    const letters=norm.match(/[a-zа-я]{2,}/gu)||[];
    const short=new Set(letters).size<3;
    const prompt=cue||missing?.ask||'Сопоставьте вывод с условием. Какое предположение в вашем решении самое важное?';
    return {topics,short,prompt,flag:!!cue};
  }
  Q.analyze=analyze;
})();
