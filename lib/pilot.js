/* Бумажные формы и расчёт по парам без ввода имён и текстов ответов. */
(function(){
  'use strict';
  const Q=window.QB,{h,link,button,icon}=Q;
  const {text,title,pane,paragraph:p,list,print,handbook}=Q.handbook;
  const items=[['trial','Пробное занятие','time'],['in','Бланк А','note'],['out','Бланк Б','note'],
    ['key','Ключи и критерии','key'],['results','Сравнить ответы','pie'],['review','Обратная связь','user'],
    ['errors','Наблюдения','list'],['teacher','Планы занятий','school','teacher.html#plans']];
  if(Q.board)items.splice(items.findIndex(a=>a[0]==='key'),1);
  const stack=(...els)=>h('div',{class:'guide-stack'},els);
  const row=(...els)=>h('div',{class:'guide-actions noprint'},els);
  const lines=n=>h('div',{class:'pilot-lines','aria-hidden':'true'},Array.from({length:n},()=>h('i')));
  const abc='АБВГ';
  const forms=[
    [
      ['Свет выбивает электроны из металла. Интенсивность увеличили вдвое без изменения цвета. Что стало с максимальной скоростью электронов?',
        ['удвоилась','выросла, но меньше чем вдвое','не изменилась','уменьшилась'],2],
      ['Красный свет не выбивает электроны из пластины. Как добиться эмиссии с той же поверхности?',
        ['увеличить интенсивность','светить дольше','взять свет с частотой выше пороговой','взять более толстую пластину из того же металла'],2],
      ['От чего зависит энергия одного фотона?',
        ['от интенсивности света','от частоты света','от площади пучка','от расстояния до источника'],1],
      ['Мощности двух монохроматических пучков одинаковы. В каком из них за секунду проходит больше фотонов?',
        ['в красном','в синем','в обоих поровну'],0],
      ['Почему слабый ультрафиолет выбивает электроны из цинка, а яркий красный свет — нет? Свяжите цвет и интенсивность света с наблюдением.']
    ],[
      ['Свет выбивает электроны из металла. Интенсивность уменьшили в четыре раза, цвет сохранили. Как изменилось максимальное значение кинетической энергии электронов?',
        ['уменьшилось в четыре раза','уменьшилось вдвое','не изменилось','выросло'],2],
      ['Даже при увеличении мощности инфракрасного лазера электронов нет. Как это объяснить, если поверхность освещена и установка исправна?',
        ['мала площадь пятна','мало время облучения','энергия фотона меньше работы выхода','свет когерентен'],2],
      ['Частота света увеличилась вдвое. Что произошло с энергией фотона?',
        ['не изменилась','удвоилась','выросла в четыре раза','уменьшилась вдвое'],1],
      ['Мощности пучков с длинами волн 400 и 800 нм одинаковы. В каком из них за секунду проходит больше фотонов?',
        ['при 400 нм','при 800 нм','в обоих поровну'],1],
      ['Фотокатод испускает электроны под слабым синим светом, но не под ярким красным. Почему усиление красного света не помогает? Объясните роль цвета и интенсивности.']
    ]
  ];
  const stages=[
    ['0–5','Бланк А','Дайте пять минут на работу без обсуждения. Соберите листы и отложите разбор.'],
    ['5–10','Прогноз','Спросите, что произойдёт при увеличении интенсивности. Пусть каждый запишет свою версию.'],
    ['10–18','Теория','Покажите на схеме, как фотон передаёт энергию электрону. Обсудите роль поверхности.'],
    ['18–22','Пример','Разберите по шагам расчёт для света с длиной волны 400 нм.'],
    ['22–33','Парный опыт','Сравните два значения интенсивности при одном цвете. Затем измените только длину волны. Запишите, что меняется в каждом случае.'],
    ['33–36','Обсуждение','Закройте экраны. Сформулируйте в тетради, какая величина определяет энергию одного фотона.'],
    ['36–42','Практика','Решайте задания по порядку. Отметьте, до какого задания успели дойти. Остальные можно закончить самостоятельно.'],
    ['42–45','Итог','Сравните ответ с прогнозом. Попросите назвать наблюдение, которое заставило пересмотреть либо подтвердить прогноз.']
  ];
  function trial(){
    const cover=h('header',{class:'guide-hero'},[
      h('img',{src:'assets/atlas/m01.webp',class:'plan-cover',width:1000,height:640,alt:''}),
      h('div',{class:'hero-title'},[
        text('span','Апробация · 45 минут','guide-kicker'),text('h2','Урок о фотоэффекте'),
        p('Проверьте, различают ли учащиеся энергию одного фотона и число фотонов. Отдельно отметьте, хватило ли времени и где потребовалась помощь.'),
        row(link('#in','Бланк для начала','note','btn'),link('modules/m01.html?board=1#hook','Показать классу','view','link-btn'))
      ])
    ]);
    return stack(row(print()),cover,pane('До занятия',
      p('Подготовьте компьютер или планшет на пару, большой экран для демонстрации и распечатки бланка А. Откройте опыт на каждом устройстве, проверьте изменение параметров.'),
      p('Раздайте случайные коды на отдельных карточках. Учащийся хранит карточку до второй диагностики и ставит один код на обоих листах. Не собирайте имена. Для работы без сети заранее проверьте локальную копию.')),
      pane('Ход занятия',h('ol',{class:'plan-steps'},stages.map(([t,label,task])=>h('li',{},[text('span',t+' мин','plan-at'),h('div',{},[text('h4',label),p(task)])])))),
      pane('На следующем занятии',
        p('До разбора ответов дайте пять минут на бланк Б. Сравнивайте листы с одинаковым кодом, выполненные посетившими занятие учащимися. Листы без пары учитывайте отдельно.'),
        row(link('#out','Бланк Б','note','btn'),!Q.board&&link('#key','Ключи и критерии','key','link-btn'),link('#results','Сравнить ответы','arrow','link-btn'))));
  }
  function sheet(i){
    const type=i?'Б':'А';
    return stack(title('Бланк '+type+' · Фотоэффект',print()),
      h('div',{class:'paper-label'},[text('b',i?'После занятия':'До занятия'),text('span','5 минут'),text('span','Код __________')]),
      p('В вопросах 1–4 обведите по одной букве. К вопросу 5 запишите объяснение в двух-трёх предложениях. Рассматривайте однофотонный фотоэффект. Фамилию писать не нужно.'),
      h('ol',{class:'paper-issues'},forms[i].map(([q,options])=>h('li',{},[
        p(q),options?h('ul',{class:'options-print'},options.map((t,n)=>h('li',{},[text('b',abc[n]),text('span',t)]))):lines(5)
      ]))),
      p('Для печати этого листа нажмите «Печать». Ключи находятся на отдельной странице.','noprint guide-count'),
      row(link(i?'#in':'#out',i?'Бланк А':'Бланк Б','note','btn'),link('#trial','План апробации','left','link-btn')));
  }
  const concepts=['Максимальная энергия','Порог эмиссии','Энергия фотона','Число фотонов'];
  const answers=[
    'При неизменных частоте света и работе выхода максимальная кинетическая энергия и соответствующая скорость остаются прежними.',
    'Для выхода электрона нужна энергия фотона не ниже работы выхода. Увеличение числа фотонов недостаточной энергии порог не меняет.',
    'Энергия одного фотона пропорциональна частоте. Двукратное увеличение частоты удваивает энергию.',
    'Число фотонов за секунду при заданной мощности обратно пропорционально энергии фотона. Большей длине волны соответствует меньшая энергия.'
  ];
  function keys(){
    const dl=h('dl',{class:'assessment-levels'});
    for(const [i,t] of [
      'Названы наблюдения без объяснения, сделан неверный вывод или ответа нет.',
      'Есть верная идея о роли частоты либо энергии фотона, но связь с работой выхода или роль интенсивности не объяснена.',
      'Сопоставлены энергия одного фотона и работа выхода. Объяснено, почему увеличение числа фотонов при той же частоте не меняет энергию каждого из них.'
    ].entries())dl.append(text('dt',String(i)),text('dd',t));
    return stack(title('Ключи и критерии',print()),p('В вопросах 1–4 за верный вариант начисляется один балл. За объяснение в вопросе 5 можно получить от нуля до двух баллов. Всего в каждой форме шесть баллов.'),
      pane('Вопросы 1–4',h('ol',{class:'guide-list rubric-key'},concepts.map((t,i)=>h('li',{},[text('h4',t),text('b','Бланк А — '+abc[forms[0][i][2]]+'  ·  Бланк Б — '+abc[forms[1][i][2]]),p(answers[i])])))),
      pane('Вопрос 5',dl,p('Смысл важнее совпадения слов. Принимайте равносильные объяснения с частотой, длиной волны или энергией. Используйте одни критерии до и после занятия.')),
      row(link('#results','Ввести результаты','pie','btn pri')));
  }
  // Храним только баллы в памяти страницы. Буквы, имена и шифры не сохраняются.
  const pairs=[];
  let unpaired=0;
  const sum=a=>a.reduce((x,y)=>x+y,0);
  const number=v=>v.toLocaleString('ru-RU',{maximumFractionDigits:2});
  function stats(){
    const n=pairs.length;
    const value=(j,k)=>pairs.map(pair=>k<5?pair[j][k]:sum(pair[j]));
    const results=[...concepts,'Объяснение из 2','Итого из 6'].map((name,k)=>{
      const avg=j=>sum(value(j,k))/Math.max(n,1);
      const [a,b]=[avg(0),avg(1)];
      const format=(v,signed=false)=>!n?'—':(signed&&v>0?'+':'')+number(v*(k<4?100:1))+(k<4?signed?' п. п.':' %':'');
      return [name,format(a),format(b),format(b-a,true)];
    });
    const changes=pairs.map(([a,b])=>sum(b)-sum(a));
    return {results,more:changes.filter(v=>v>0).length,less:changes.filter(v=>v<0).length,same:changes.filter(v=>v===0).length};
  }
  function csv(summary){
    const {results,more,less,same}=summary;
    const lines=[['Показатель','А','Б','Изменение'],...results,['Полные пары',pairs.length],
      ['Отдельные листы',unpaired],['Выше',more],['Без изменения',same],['Ниже',less]];
    const text=lines.map(row=>row.map(v=>'"'+String(v).replace(/^\+/,'').replace(/"/g,'""')+'"').join(';')).join('\r\n');
    const url=URL.createObjectURL(new Blob(['\uFEFF'+text],{type:'text/csv;charset=utf-8'}));
    const a=h('a',{href:url,download:'kvant-pilot.csv'});
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  function results(){
    const total=h('section',{class:'guide-panel tally','aria-label':'Итоги сравнения'});
    const log=h('ol',{class:'pair-log'});
    const msg=h('p',{role:'status',class:'form-help'});
    const add=button('Добавить пару',save,'check','btn pri');
    const form=h('form',{class:'record-form noprint'});
    form.onsubmit=e=>{e.preventDefault();save();};
    const pick=[[],[]];
    const fields=h('div',{class:'record-grid'},[text('span','Вопрос'),text('b','Бланк А'),text('b','Бланк Б')]);
    const reset=button('Очистить сводку',()=>{
      if(!confirm('Удалить введённые пары и число листов без пары?'))return;
      pairs.length=0;unpaired=0;form.reset();refresh();msg.textContent='Сводка очищена.';
    },'cross','link-btn danger');
    function clearError(){this.removeAttribute('aria-invalid');msg.textContent='';}
    for(let i=0;i<5;i++){
      fields.append(text('span',i<4?'№ '+(i+1):'№ 5 · балл'));
      for(let j=0;j<2;j++){
        const options=i<4?[...abc.slice(0,forms[j][i][1].length),'Нет ответа']:['0','1','2'];
        const s=h('select',{'aria-label':'Бланк '+(j?'Б':'А')+', вопрос '+(i+1)+(i===4?', балл':''),onchange:clearError,required:true},
          [h('option',{value:'',text:'Выбор'}),...options.map((word,k)=>h('option',{value:String(k),text:word}))]);
        fields.append(s);pick[j].push(s);
      }
    }
    const extra=h('input',{type:'number',min:'0',max:'5000',step:'1',inputmode:'numeric',id:'extra-count',value:String(unpaired),required:true});
    extra.oninput=()=>{
      extra.setAttribute('aria-invalid',String(!extra.validity.valid));
      if(extra.validity.valid){unpaired=extra.valueAsNumber;refresh();}
      else msg.textContent='Для отдельных листов укажите целое число от 0 до 5 000.';
    };
    extra.onchange=()=>{if(!extra.validity.valid){extra.value=String(unpaired);extra.removeAttribute('aria-invalid');}msg.textContent='';};
    const extraField=h('div',{class:'record-extra'},[h('label',{for:'extra-count',text:'Листов без пары'}),extra]);
    function save(){
      const blank=pick.flat().find(el=>el.value==='');
      if(blank){
        blank.setAttribute('aria-invalid','true');blank.focus();
        msg.textContent='Остались пустые поля. Если вопрос пропущен, выберите «Нет ответа». За пропущенное объяснение поставьте 0.';
        return;
      }
      const score=pick.map((items,j)=>items.map((el,i)=>i<4?Number(Number(el.value)===forms[j][i][2]):Number(el.value)));
      pairs.push(score);
      pick.flat().forEach(el=>el.value='');
      msg.textContent='Пара '+pairs.length+' учтена. Бланк А — '+sum(score[0])+' из 6, бланк Б — '+sum(score[1])+' из 6.';
      refresh();pick[0][0].focus({preventScroll:true});
    }
    function refresh(){
      const n=pairs.length,s=stats();
      const dl=h('div',{class:'pilot-comparison'},[text('span','Показатель'),text('b','А'),text('b','Б'),text('b','Б − А')]);
      for(const [label,a,b,d] of s.results)dl.append(text('span',label),text('span',a),text('span',b),text('b',d));
      const title=text('h3','Полных пар — '+n);
      const summary=p('Листов без пары — '+unpaired+'. Они не входят в сравнение.','guide-count');
      total.replaceChildren(title,summary);
      if(n){
        total.append(p('Итоговый балл стал выше у '+s.more+', не изменился у '+s.same+', стал ниже у '+s.less+'.'),
          dl,p('В первых четырёх строках показана доля верных ответов, изменение дано в процентных пунктах. Внизу — средний балл. Разности вычислены до округления.','guide-count'),
          row(button('Скачать сводку CSV',()=>csv(s),'save','btn download-summary'),print()));
      }else total.append(p('После ввода первой пары здесь появятся доли верных ответов и средние баллы.'));
      reset.disabled=!n&&!unpaired;
      log.replaceChildren(...pairs.map(([a,b],i)=>{
        const remove=button('Убрать',()=>{
          pairs.splice(i,1);refresh();msg.textContent='Пара исключена. Осталось пар — '+pairs.length+'.';
        },'cross','link-btn danger');
        remove.setAttribute('aria-label','Убрать пару '+(i+1));
        return h('li',{},[text('span','№ '+(i+1)+' · А — '+sum(a)+' · Б — '+sum(b)),remove]);
      }));
    }
    form.append(p('Для одной пары листов выберите ответы на вопросы 1–4 и балл за вопрос 5 по критериям. Учитывайте только пары одного участника, который был на занятии.'),
      fields,row(add,!Q.board&&link('#key','Ключи и критерии','key','link-btn')),msg,extraField);
    refresh();
    const records=pane('Листы с одинаковым кодом',form,log,row(reset));
    records.classList.add('noprint');
    return stack(title('Сравнение бланков'),
      p('Данные останутся только на этой странице до обновления или закрытия вкладки. В сводку попадают лишь общие показатели. Для сохранения скачайте CSV.','guide-count noprint'),
      total,records,pane('Как читать результат',
        p('Проверьте по отдельности каждый вопрос и объяснение. Если число верных ответов выросло, а обоснования по-прежнему неполны, вернитесь к связи энергии фотона с работой выхода.'),
        p('В двух формах различаются формулировки и ситуации. Сопоставимость по трудности не проверялась. Изменение в одной группе само по себе не доказывает, что его вызвал ресурс. При малом числе участников не публикуйте данные, по которым можно узнать человека.')));
  }
  function review(){
    const prompts=['Что стало понятнее после работы с моделью? Приведите один пример.',
      'Какой вопрос остался без ответа?','Что мешало работе и как это можно изменить?'];
    return stack(title('Отзыв о занятии',print()),p('Заполнять этот лист можно по желанию. Пропустите любой вопрос, если не хотите на него отвечать. Не указывайте имя, код, группу или другие личные сведения.'),
      ...prompts.map(t=>pane(t,lines(6))),p('Собирайте отзывы отдельно от диагностики. Для обсуждения с группой используйте обобщённые наблюдения.','noprint guide-count'));
  }
  function errors(){
    return stack(title('Наблюдения на занятии',print()),p('Запишите только обстоятельства и шаги, которые помогут воспроизвести трудность. Не включайте имена и записи учащихся.'),
      pane('Ход работы',p('Дата ____________     Тема ________________________________'),p('Планировали ________ мин. Заняло ________ мин.'),
        text('h4','Что удалось, а что пришлось изменить'),lines(3)),
      ...[1,2].map(i=>pane('Затруднение '+i,p('Занятие и шаг _____________________________'),
        p('Устройство и браузер ______________________________'),
        text('h4','Действия и результат'),lines(3),text('h4','Как решили и что проверить ещё раз'),lines(3))));
  }
  let tally;
  const sections={trial,in:()=>sheet(0),out:()=>sheet(1),key:keys,results:()=>tally||(tally=results()),review,errors};
  if(Q.board)delete sections.key;
  const ui=handbook({name:'Апробация',items,resolve:q=>Object.hasOwn(sections,q)?q:'trial',render:q=>sections[q]()});
  ui.bar.append(link('teacher.html','К плану урока','left','link-btn'));
})();
