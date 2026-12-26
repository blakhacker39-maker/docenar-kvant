/* Паспорт ресурса и сведения о материалах. */
(function(){
  'use strict';
  const Q=window.QB,{h,link,button,icon}=Q;
  const {text,title,pane,paragraph:p,list,detail,print,handbook}=Q.handbook;
  const items=[['passport','Визитка','user'],['course','Цель и задачи','school'],['models','О моделях','lab'],
    ['guidance','Как пользоваться','help'],['access','Доступность','view'],['data','Мои данные','save'],
    ['sources','Источники','book'],['rights','Права','note']];
  const online=!window.KV_FILE&&!Q.board;
  if(online)items.splice(1,0,['video','Видео о ресурсе','play'],['files','Материалы PDF','save']);
  const stack=(...children)=>h('div',{class:'guide-stack'},children);
  const row=(...children)=>h('div',{class:'guide-actions noprint'},children);
  const site='https://blakhacker39-maker.github.io/docenar-kvant/';
  const external=(href,caption)=>h('a',{href,target:'_blank',rel:'noopener noreferrer',class:'source-link'},[
    caption,icon('open'),text('span',', в новой вкладке','sr')
  ]);
  const nav=(href,label,ico='arrow')=>link(href,label,ico,'link-btn noprint');
  const launch=(url,caption,ico='play')=>link(url,caption,ico,'btn pri');
  const portrait=h('img',{src:'assets/atlas/m07.webp',width:1000,height:640,class:'plan-cover',alt:''});
  function passport(){
    const cover=h('header',{class:'guide-hero passport-cover'},[portrait,
      h('div',{class:'hero-title'},[
        text('span','Физика · XI класс','guide-kicker'),text('h2','DOCENAR • Квант'),
        text('p','От света к устройству материи'),
        row(launch('index.html#map','К занятиям','book'),nav('teacher.html','Преподавателю','school'))
      ])
    ]);
    const card=h('section',{class:'guide-panel calling-card'},[
      h('div',{},[text('h3','Слепенчук Илья Олегович'),text('p','Преподаватель физики','guide-count'),
        text('p','Учреждение образования «Гомельский государственный автомеханический колледж»'),
        text('p','Гомель, 2026','city'),h('div',{class:'noprint'},[external('https://ggak.by/','Сайт колледжа')])]),
      h('figure',{},[h('a',{href:site,'aria-label':'Открыть сайт Кванта'},[
        h('img',{src:'assets/images/qr.svg',alt:'QR-код сайта «Квант»',width:192,height:192})]),
        h('figcaption',{},[h('a',{href:site},[text('span','Открыть по QR-коду','noprint'),h('span',{class:'qr-print'},[new URL(site).host,h('br'),new URL(site).pathname])])])])
    ]);
    const mode=pane('О ресурсе',
      p('Интерактивный ресурс дополняет занятия по физике в XI классе на базовом уровне. Его можно использовать и в учреждениях среднего специального образования при обучении на основе общего базового образования.'),
      p('Как узнать, почему слабый фиолетовый луч выбивает электроны из металла, а яркий красный свет — нет? Сначала учащийся делает прогноз. Затем меняет условия в модели, сравнивает показания и проверяет своё объяснение в новой ситуации.'),
      h('dl',{class:'project-numbers'},[['4','модуля'],['22','занятия'],['154','задания для практики']].map(([value,label])=>h('div',{},[text('dt',label),text('dd',value)]))));
    return stack(row(print(),online&&nav('#video','Видео о ресурсе · 2:24','play'),Q.libraryLink(),nav('#course','Цель и задачи','school'),nav('#guidance','Как пользоваться','help')),cover,card,mode,
      row(launch('modules/m01.html#hook','Попробовать первое занятие'),nav('gallery.html','Посмотреть модели','view')));
  }
  function course(){
    return stack(title('Цель и задачи',print()),p('Научить объяснять квантовые явления через наблюдение, расчёт и проверку прогноза.'),
      pane('Задачи',list([
        'Выявлять, какие величины определяют наблюдаемый эффект, и менять их по одной.',
        'Связывать показания модели с законом, объяснять смысл обозначений и проверять единицы в расчёте.',
        'Отличать условное изображение от измеряемой величины и указывать границы модели.',
        'Находить причину расхождения с прогнозом и применять вывод в новой ситуации.'
      ])),
      pane('Четыре учебных модуля',
        p('Дидактический конструктор объединяет темы 5–8 учебной программы XI класса. У каждого модуля своя цель. Отдельные занятия можно открывать независимо.'),
        ...Q.TOC.parts.map((part,i)=>h('section',{class:'about-part'},[
          h('img',{src:'assets/images/topic-'+(i+1)+'.webp',width:260,height:195,alt:''}),
          h('div',{},[link('index.html#part-'+(i+1),part.n+' · '+part.title,null,'module-caption'),
            text('p',[
              'Связать энергию одного фотона с наблюдаемыми действиями света.',
              'Объяснить спектры через энергетические уровни атома и переходы между ними.',
              'Применить законы сохранения к ядру, реакциям и элементарным частицам.',
              'Выбрать модель для объяснения наблюдения и указать её ограничения.'
            ][i]),text('span',Q.unit(part.hours,['занятие','занятия','занятий']),'guide-count')])
        ])),
        row(nav('teacher.html#map','Карта программы','list'))),
      pane('Возможности ресурса',list([
        'Автономные занятия с единым порядком шагов.',
        'Поиск по понятиям, формулам и заданиям, словарь с переходом к теме.',
        'Эксперименты с пояснениями и повторными измерениями.',
        'Самопроверка с разбором ошибок и сохранением первой попытки.',
        'Личный журнал в браузере и перенос прогресса через файл.',
        'Показ на большом экране, печатные задания и планы для преподавателя.'
      ])),row(nav('pilot.html','Материалы для апробации','note')));
  }
  function models(){
    return stack(title('Как читать модели',print()),
      p('Цвет, размер частиц и скорость движения на схеме помогают различать события. Снимайте числа с приборов и графиков. По расстояниям на рисунке нельзя измерить размер атома.'),
      pane('Схема и опыт',
        p('В теории можно остановить разбор и вернуться к отдельному кадру. На шаге «Опыт» откройте «Об установке». Там указано, что изменяется в модели и какие допущения приняты.'),
        row(launch('gallery.html','Галерея моделей','view'),nav('modules/m01.html#lab','Перейти к опыту','lab'))),
      pane('Три примера',
        detail('Что понимать под фототоком',
          p('В учебной модели свет одноцветный, поверхность однородна, внешнее электрическое поле задано. Сравнивайте ток при прочих равных условиях. Точки на экране показывают механизм явления, их число не равно числу электронов в реальном приборе.'),
          nav('modules/m03.html#lab','Фотоэлектрон и напряжение')),
        detail('Почему у электрона нет нарисованной орбиты',
          p('В модели Бора уровни помогают рассчитать энергию переходов. В трёхмерной модели точки показывают выборку возможных мест обнаружения электрона в одном из состояний атома водорода. Отдельная точка не описывает его путь во времени.'),
          nav('modules/m07.html#theory','Сравнить модели атома')),
        detail('Что изменится при повторном запуске',
          p('При небольшом числе ядер результаты распада заметно различаются. Гладкая кривая показывает математическое ожидание. Сравните несколько серий при одной длительности и разном числе ядер.'),
          nav('modules/m16.html#lab','Случайный распад'))));
  }
  function guidance(){
    return stack(title('Как пользоваться',print()),
      pane('Учащемуся',list([
        'В оглавлении выберите тему или найдите её через поиск. Начните с вопроса. Даже если сомневаетесь, сделайте прогноз и запишите, почему так решили.',
        'Изучите краткий конспект по теме. Перелистывайте кадры схемы и открывайте решение примера по одному шагу.',
        'В опыте меняйте один параметр за раз. Сопоставьте результат с первым ответом. Если запутались, включите режим «С объяснением».',
        'Выполните практику, прочитайте подсказки к ошибкам. На шаге «Применение» запишите объяснение, проверьте ход мысли и сверьтесь с разбором.',
        'На шаге «Итог» проверьте, какие понятия можете объяснить без подсказки. По списку шагов вернитесь к пропущенному.'
      ],'ol'),row(launch('modules/m01.html#hook','Начать занятие'),button('Открыть словарь',Q.openGlossary,'book','link-btn'))),
      pane('Преподавателю',p('Выберите один из 22 планов. Перед показом на большом экране решите, сколько времени отвести на работу с моделью. Для короткой демонстрации у каждого плана есть версия на 10 минут.'),
        p('Нажмите «Показать классу», чтобы открыть чистую страницу. В обычном режиме ключи включаются через меню. Если даёте ссылку учащимся, копируйте её с помощью кнопки в выбранном занятии.'),
        row(launch('teacher.html#plans','Выбрать занятие','list'),nav('teacher.html#support','Как провести занятие','school'))),
      pane('Без подключения к интернету',p(window.KV_FILE?'Перед вами автономная версия. Сохраните файл целиком, чтобы перенести ресурс на другое устройство.':'Скачайте DOCENAR-KVANT.html и откройте его в браузере. Внутри все 22 занятия, опыты и самопроверка. Интернет понадобится только для перехода к внешним источникам.'),
        Q.offlineLink(),
        p('На сайте и в автономном файле ведутся отдельные журналы. Чтобы перенести записи, скачайте их через «Мой прогресс». Хранение при открытии файлов с диска зависит от настроек браузера.'),
        p('Понадобится современный браузер с включённым JavaScript. При отключённом WebGL облако электронных состояний строится на двумерном холсте.'),
        nav('qa.html','Проверить работу в этом браузере','check')));
  }
  function access(){
    return stack(title('Доступность',print()),p('Настраивайте масштаб и темп работы под себя. Изменения в меню действуют на всех занятиях этого браузера.'),
      pane('Клавиатура',list([
        'Tab перемещает фокус вперёд, Shift и Tab — назад. Enter открывает ссылки, пробел нажимает кнопки и отмечает варианты.',
        'Клавиша / открывает поиск, если вы не вводите текст. Esc закрывает диалог. Ссылка «К содержанию» появляется при первом нажатии Tab.',
        'В ползунке меняйте значение стрелками. Рядом есть кнопки «−» и «+». В трёхмерной модели стрелки поворачивают облако.'
      ]),row(button('Найти тему',Q.find,'search','btn'))),
      pane('Размер и движение',list([
        'Увеличьте масштаб в браузере или откройте в меню режим «Крупно для доски».',
        'Схемы можно остановить, увеличить и просмотреть по шагам. Учитывается системная настройка уменьшения движения.',
        'Численные результаты опыта продублированы текстом. Когда ответ неверен, появляется пояснение.',
        'В меню можно скрыть награды и напечатать занятие. Звук для прохождения не нужен.'
      ])));
  }
  function data(){
    return stack(title('Мои данные',print()),
      pane('Где хранятся записи',
        p('Регистрация не нужна. Записи, настройки и закладки хранятся в браузере на текущем устройстве. На общем компьютере их может открыть следующий пользователь того же профиля. Не пишите в ответах имена и контакты.'),
        p('Сайт не отправляет текст ответа преподавателю или внешней модели. «Проверить ход мысли» работает в браузере, ищет близкие по смыслу фрагменты и предлагает вопрос. Подсказку стоит сверить с критериями.'),
        p('В ресурс не встроены рекламные сети и счётчики. При открытии сайта или внешней ссылки сервер соответствующей площадки получает обычный сетевой запрос.'),
        row(button(Q.board?'О показе':'Мой прогресс',Q.openData,'pie','btn pri'))),
      pane('Перенос на другое устройство',list([
        'В разделе «Мой прогресс» выберите «Скачать прогресс». Файл включает ответы и черновики. Храните его у себя.',
        'На другом устройстве откройте тот же раздел. Сохраните уже имеющиеся записи отдельным файлом.',
        'Нажмите «Открыть файл», выберите сохранённый файл и проверьте сведения перед заменой записей.'
      ],'ol')),
      pane('Защита на общем компьютере',p('Очистка данных сайта, выход из приватного окна и запрет локального хранилища могут привести к потере записей. Сделайте копию заранее. После работы воспользуйтесь кнопкой удаления данных в разделе «Мой прогресс». Скачанные файлы останутся на диске.'),
        p('Показ для класса открывается без личных записей. Ответы в этом режиме остаются только на текущей странице. Сводка апробации также существует только до перезагрузки страницы.')));
  }
  function sources(){
    const refs=[
      ['OpenStax. University Physics, тома 2 и 3. Модели света, фотона, атома и ядра.',
        [['https://openstax.org/details/books/university-physics-volume-2','Том 2'],['https://openstax.org/details/books/university-physics-volume-3','Том 3']]],
      ['McKagan S. B., Handley W., Perkins K. K., Wieman C. E. A research-based curriculum for teaching the photoelectric effect. American Journal of Physics 77, 87–94 (2009). DOI 10.1119/1.2978181. Методика изучения фотоэффекта.'],
      ['NIST. CODATA 2018. Фундаментальные физические постоянные.',[['https://physics.nist.gov/cuu/Constants/ArchiveASCII/allascii_2018.txt','Таблица значений']]],
      ['Wang M. et al. The AME 2020 atomic mass evaluation (II). Tables, graphs and references. Chinese Physics C 45, 030003 (2021). Атомные массы.',[['https://www-nds.iaea.org/amdc/ame2020/mass_1.mas20.txt','Таблица AME 2020']]],
      ['Спектральные линии и периоды полураспада.',[['https://www.nist.gov/pml/atomic-spectra-database','NIST Atomic Spectra Database'],['https://www.nndc.bnl.gov/nudat3/','NNDC NuDat 3']]],
      ['Дозы излучения и естественный фон.',[['https://www.unscear.org/unscear/en/publications/2008_1.html','UNSCEAR 2008, том I'],['https://www.icrp.org/publication.asp?id=ICRP%20Publication%20103','ICRP Publication 103']]]
    ];
    return stack(title('Источники',print()),
      pane('Учебная программа',
        p('Учебная программа по учебному предмету «Физика» для X–XI классов учреждений общего среднего образования (базовый уровень). Утверждена постановлением Министерства образования Республики Беларусь от 29 июля 2025 г. № 132.'),
        p('В ресурс вошли темы 5–8 программы XI класса. Распределение материала по занятиям авторское.'),nav('teacher.html#map','Карта программы','list')),
      pane('Литература и справочные данные',
        h('ol',{class:'guide-list reference-list'},refs.map(([caption,urls])=>h('li',{},[text('p',caption),urls&&h('div',{},urls.map(([url,label])=>external(url,label)))]))),
        p('Для продолжения работы см. ссылки на шаге «Итог» каждого занятия. Отдельные значения округлены для школьных расчётов.','guide-count')),
      row(nav('#rights','Компоненты и лицензии','note')));
  }
  function rights(){
    return stack(title('Права и материалы',print()),
      pane('Разработка',p('Автор ресурса — Слепенчук Илья Олегович. Схемы, интерактивные опыты, трёхмерные иллюстрации и интерфейс созданы для «Кванта». Модели показывают физические закономерности в пределах указанных в занятиях допущений.'),
        p('При подготовке программного кода, иллюстраций и вариантов учебных формулировок использованы инструменты искусственного интеллекта.')),
      pane('Шрифты и библиотеки',p('Шрифты загружаются локально. Файлы лицензий SIL Open Font License 1.1 входят в комплект.'),
        h('div',{class:'license-links'},[['golos-text','Golos Text'],['pt-serif','PT Serif'],['playfair-display','Playfair Display']].map(([k,name])=>
          link('assets/fonts/LICENSE-'+k+'.txt',name,'note','link-btn'))),
        p('Для интерактивной трёхмерной орбитали в занятии 7 используется локальная библиотека three.js r187.'),
        link('lib/LICENSE-three.txt','Лицензия MIT для three.js','note','link-btn'),
        p('В исходном комплекте также сохранены GSAP 3.15.1 и сведения о лицензии GreenSock. Страницы занятий не требуют загрузки этой библиотеки.'),
        link('lib/LICENSE-gsap.txt','Условия GreenSock','note','link-btn')),
      pane('Внешние материалы',p('Ссылки на PhET, OpenStax, научные публикации и справочные базы ведут на независимые сайты. Доступ к ним требует интернета. Права на материалы этих сайтов принадлежат их авторам и правообладателям.'),
        nav('#sources','Список источников','book')));
  }
  function video(){
    const file='downloads/DOCENAR-KVANT.mp4';
    const player=h('video',{class:'presentation noprint',controls:true,playsinline:true,hidden:true,
      'aria-label':'Квант. От света к устройству материи',poster:'downloads/cover.jpg'},[
      h('track',{src:'downloads/DOCENAR-KVANT.ru.vtt',kind:'captions',srclang:'ru',label:'Русский'}),
      'Откройте ролик по ссылке после проигрывателя.'
    ]);
    // Некоторые движки начинают загружать файл даже с preload="none".
    const cover=h('button',{type:'button',class:'presentation-start noprint',onclick:()=>jump(0)},[
      h('img',{src:'downloads/cover.jpg',alt:'',width:1280,height:720}),
      h('span',{},[icon('play'),'Смотреть · 2:24'])
    ]);
    const save=nav(file,'Скачать MP4 · 29 МБ','save');
    save.download='DOCENAR-KVANT.mp4';
    const steps=[
      [0,'Визитка','DOCENAR «Квант» — ресурс по физике для XI класса. Автор — Слепенчук Илья Олегович, преподаватель Гомельского государственного автомеханического колледжа.'],
      [7.2,'Цвет света','Фиолетовый свет выбивает электроны из пластины. При переключении на красный свет эмиссия прекращается.'],
      [19.2,'Прогноз','Учащийся предполагает, что при удвоении интенсивности максимальная энергия электронов тоже удвоится. Затем рассматривает прибор и схему.'],
      [38.4,'Два опыта','При 400 нм и работе выхода 2,30 эВ поток электронов в модели вырос вдвое. Максимальная энергия осталась 0,80 эВ. Учащийся пересмотрел прогноз.'],
      [57.6,'Практика','Теперь источник зелёный. После подсказки учащийся исправляет первый ответ и объясняет, чем энергия одного фотона отличается от энергии всего пучка.'],
      [72,'Подсказка к тексту','Для фотокатода с красной границей 650 нм излучение пульта с длиной волны 940 нм не подходит. После наводящего вопроса учащийся предлагает источник с длиной волны 530 нм.'],
      [86.4,'Другие модели','На экране сменяют друг друга опыт Резерфорда, трёхмерная орбиталь и график радиоактивного распада. В последнем занятии нужно определить газ по линиям спектра.'],
      [105.6,'Показ классу','Преподаватель выбирает короткий показ. Модель открывается без личных заметок и ключей. Сценарии, конспекты и задания можно распечатать.'],
      [124.8,'Без интернета','В четырёх модулях 22 занятия и 154 основных задания. Опыты и проверка доступны в автономной версии. В конце ролика показан QR-код главной страницы.']
    ];
    const status=h('p',{class:'video-status guide-count noprint',role:'status'});
    const failed=()=>status.textContent='Не удалось начать просмотр. Используйте кнопку «Скачать MP4» или откройте текст под видео.';
    player.addEventListener('error',failed);
    player.addEventListener('playing',()=>{status.textContent='';});
    let toSeek=0;
    player.addEventListener('loadedmetadata',()=>{
      if(toSeek)player.currentTime=toSeek;
    });
    player.addEventListener('timeupdate',()=>{
      const index=steps.reduce((best,[time],i)=>time<=player.currentTime?i:best,0);
      Array.from(chapters.children).forEach((button,i)=>{
        if(i===index){
          if(!button.hasAttribute('aria-current'))button.setAttribute('aria-current','time');
        }else if(button.hasAttribute('aria-current'))button.removeAttribute('aria-current');
      });
    });
    const jump=seconds=>{
      if(!player.isConnected)return;
      status.textContent='';
      toSeek=seconds;
      cover.hidden=true;
      player.hidden=false;
      if(!player.hasAttribute('src')||player.error)player.src=file;
      if(player.readyState>=1)player.currentTime=seconds;
      const started=player.play();
      if(started)started.catch(e=>{if(e.name!=='AbortError'&&player.isConnected)failed();});
      player.scrollIntoView({block:'center',behavior:Q.reduced?'instant':'smooth'});
      player.focus({preventScroll:true});
    };
    const time=x=>Math.floor(x/60)+':'+String(Math.floor(x%60)).padStart(2,'0');
    const chapters=h('nav',{class:'video-chapters noprint','aria-label':'Перейти к фрагменту ролика'},steps.map(([at,name])=>
      h('button',{type:'button',onclick:()=>jump(at)},[text('span',time(at)),name])));
    const textVersion=detail('Текстовая версия',...steps.map(([at,name,content])=>h('div',{},[text('h3',time(at)+' · '+name),p(content)])));
    return stack(title('Видео о ресурсе',launch('modules/m01.html#hook','Начать занятие','arrow')),
      cover,player,status,row(save,nav('#files','Материалы PDF','save')),
      chapters,textVersion,p('Продолжительность 2 минуты 24 секунды. На экране показана работа с пособием. Звучит инструментальная музыка, есть русские субтитры. Видеозапись загружается при запуске.','guide-count'));
  }
  // Сборники загружаются только по запросу. В автономной версии печать доступна в каждом занятии.
  function files(){
    function entry(code,name,caption,id){
      const file='DOCENAR-KVANT-'+code+'.pdf';
      return h('a',{class:'book-download',href:'downloads/'+file,download:file},[
        h('img',{src:'assets/atlas/'+id+'.webp',width:140,height:110,alt:''}),
        h('span',{},[text('strong',name),text('span',caption)]),
        h('span',{class:'book-action'},[icon('save'),'PDF'])
      ]);
    }
    const keys=h('div',{class:'book-answers'});
    keys.updateAccess=()=>{
      keys.replaceChildren(Q.store.all().prefs.teach?
        entry('Answers','Ключи и пояснения','Ответы к рабочим листам и пробному занятию.','m20'):
        p('Для печатных ответов включите «Показать ключи» в меню. Убедитесь, что экран не виден группе.','guide-count'));
    };
    keys.updateAccess();
    return stack(title('Материалы PDF'),p('Выберите сборник. Нажмите на номер страницы в оглавлении, чтобы перейти к нужной теме. Ссылка внизу страницы откроет соответствующий раздел сайта.'),
      pane('Для учащихся',
        entry('Practice','Рабочие листы','22 занятия. Наблюдения, вывод и место для решений.','m01'),
        entry('Notes','Краткие конспекты','Схемы и формулы с условиями применения.','m08')),
      pane('Для преподавателя',
        entry('Lessons','Сценарии занятий','По два варианта на тему. Показ на 10 минут или занятие на 45 минут.','m06'),
        entry('Method','Методические рекомендации','Десять страниц для подготовки первого занятия.','m09'),
        entry('Guide','Методические материалы','Программа, оценивание и бланки пробного занятия.','m07'),
        entry('Card','Визитка ресурса','Одна страница с QR-кодом для входа.','m10'),keys),
      pane('Если нужен один урок',p('В самом занятии нажмите «Меню» → «Распечатать». Выберите конспект или рабочий лист. Печать отдельных тем доступна и без сети.'),Q.offlineLink()));
  }
  const pages={passport,course,models,guidance,access,data,sources,rights};
  if(online){
    pages.files=files;pages.video=video;
    window.addEventListener('hashchange',()=>{
      if(location.hash!=='#main'&&location.hash!=='#video')document.querySelector('.presentation')?.pause();
    });
    window.addEventListener('pagehide',()=>document.querySelector('.presentation')?.pause());
  }
  const ui=handbook({name:'О проекте',items,resolve:q=>Object.hasOwn(pages,q)?q:'passport',render:k=>pages[k]()});
  document.addEventListener('qb:prefs',()=>{
    ui.article.querySelector('.book-answers')?.updateAccess();
  });
  ui.bar.append(nav('index.html','На главную','left'));
})();
