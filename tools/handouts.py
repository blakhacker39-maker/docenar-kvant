"""Сборка ученических и преподавательских комплектов.
python tools/handouts.py ПАПКА_ПЕЧАТИ ПАПКА_ПЛАНОВ downloads
Входные файлы создают tests/prints.cjs и tests/{teacher,pilot,gallery}.cjs с PRINT=1.
Для обложек нужен тот же локальный сервер и Playwright. Требуется PyMuPDF.
"""
from pathlib import Path
import sys, os, json, tempfile, subprocess, re
import fitz

root=Path(__file__).resolve().parents[1]
site='https://blakhacker39-maker.github.io/docenar-kvant/'
works,plans,out=(Path(p).resolve() for p in sys.argv[1:4])
out.mkdir(parents=True,exist_ok=True)
toc=json.loads(subprocess.check_output(['node','-e',"""
global.window=global;global.QB={};require('./lib/toc.js');console.log(JSON.stringify(QB.TOC));
"""],cwd=root))
names=[{'id':m['id'],'name':m['subject'],'part':m['part']} for m in toc['list']]
titles=[part['title'] for part in toc['parts']]
meta=[
 ('Notes','Краткие конспекты','Откройте нужную тему, разберите схему и проверьте, в каких условиях работает формула.','Для учащихся','m08','К теории'),
 ('Practice','Рабочие листы','Один лист на занятие. Запишите прогноз, результаты наблюдений и решение семи заданий.','Для учащихся','m01','К опыту'),
 ('Lessons','Сценарии занятий','Выберите время урока в оглавлении. Ссылки на страницах планов откроют модели в режиме показа классу.','Для преподавателя','m06','Показать опыт'),
 ('Answers','Ключи и пояснения','Порядок заданий соответствует комплекту «Рабочие листы». В конце — ключи к бланкам пробного занятия.','Для преподавателя','m20','К заданию'),
 ('Guide','Методические материалы','От подготовки к уроку до анализа наблюдений. В комплект входят чистые бланки для пробного занятия.','Для преподавателя','m07','К разделу')
]
manual=[
 ('about-passport','Визитка ресурса',1),
 ('about-course','Цель и задачи',1),('about-guidance','Как пользоваться ресурсом',1),
 ('about-models','Границы моделей',1),('about-access','Доступность',1),('about-data','Хранение записей',1),
 ('teacher-map','Связь занятий с программой',2),('teacher-support','Как провести занятие',2),
 ('teacher-assessment','Оценивание',2),
 ('pilot-trial','План пробного занятия',3),('pilot-in','Бланк А. До занятия',3),
 ('pilot-out','Бланк Б. После занятия',3),
 ('form','Лист наблюдений по группе',3),('pilot-review','Отзыв учащегося',3),
 ('pilot-errors','Затруднения на занятии',3),
 ('about-sources','Источники',4),('about-rights','Авторы и лицензии',4)]
parts=['О ресурсе','Проведение урока','Пробное занятие','Материалы']
bundles=[]
for j,(code,title,desc,audience,img,caption) in enumerate(meta):
    info={'code':code,'title':title,'description':desc,'audience':audience,'img':img,'caption':caption,
          'rows':[],'entries':[],'groups':parts if code=='Guide' else titles}
    bundles.append(info)
    current=3
    def entry(src,url,label,group,row,key='p',target=''):
        global current
        pages=1
        if src:
            with fitz.open(src) as d:pages=len(d)
        row[key]=current
        info['entries'].append(dict(path=str(src or ''),target=target,href=url,label=label,group=group,start=current,count=pages))
        current+=pages
    if code=='Guide':
        for i,(slug,label,group) in enumerate(manual):
            route='pilot.html#results' if slug=='form' else slug.replace('-','.html#',1)
            row={'name':label,'part':group,'id':'x%02d'%(i+1)}
            info['rows'].append(row)
            entry(None if slug=='form' else plans/(slug+'.pdf'),route,label,group,row)
    else:
        info['rows']=[dict(m) for m in names]
        for m in info['rows']:
            mid=m['id']
            name=mid+{'Practice':'','Notes':'-notes','Lessons':'','Answers':'-key'}[code]+'.pdf'
            target={'Practice':'#lab','Notes':'#theory','Lessons':'?board=1#lab','Answers':'#quiz'}[code]
            entry(plans/('teacher-'+name) if code=='Lessons' else works/name,
                  'modules/'+mid+'.html'+target,mid[1:]+' · '+m['name'],m['part'],m)
        if code=='Answers':
            name='Пробное занятие. Бланки А и Б'
            row={'id':'x23','name':name,'part':5}
            info['groups']=titles+['Приложение']
            info['rows'].append(row)
            entry(plans/'pilot-key.pdf','pilot.html#key',name,5,row)
        if code=='Lessons':
            for m in info['rows']:
                mid=m['id']
                entry(plans/('teacher-demo-'+mid+'.pdf'),'modules/'+mid+'.html?board=1&show=10#lab',
                      mid[1:]+' · '+m['name'],m['part'],m,'p2','brief')
    info['count']=current-1
def update_link(uri):
    for old in (os.environ.get('SITE',''),'http://127.0.0.1:8851/docenar-kvant/'):
        if old and uri.startswith(old):uri=site+uri[len(old):]
    assert uri.startswith('https://'),uri
    return uri
def save_doc(d,path,title):
    for page in d:
        txt=page.get_text()
        if any(t in txt for t in ('\x00','\ufffd','undefined','NaN','ЛИЧНЫЙ ЧЕРНОВИК','ЛИЧНОЕ РЕШЕНИЕ')):
            raise ValueError(f'{title}, с. {page.number+1}. Проверьте символы и содержимое.')
        if any(ch[1]==0 for run in page.get_texttrace() for ch in run['chars']):
            raise ValueError(f'{title}, с. {page.number+1}. В шрифте не нашлось нужного символа.')
        for link in page.get_links():
            if link['kind']==fitz.LINK_GOTO:assert 0<=link['page']<len(d)
            elif link['kind']==fitz.LINK_URI:assert link['uri'].startswith('https://') and 'goto.invalid' not in link['uri']
    d.set_metadata(dict(title='Квант · '+title,author='Слепенчук Илья Олегович',subject='Физика. XI класс',keywords='DOCENAR, Квант, физика, Гомель'))
    d.set_language('ru-BY')
    d.save(path,deflate=True,garbage=4,use_objstms=True)
def make(tmp,info):
    code=info['code']
    d=fitz.open()
    with fitz.open(tmp/(code+'.pdf')) as cover:
        assert len(cover)==(3 if code=='Guide' else 2),[code,len(cover)]
        d.insert_pdf(cover,from_page=0,to_page=1,links=False)
        entries=info['entries']
        def internal(page,rect,to):
            page.insert_link({'kind':fitz.LINK_GOTO,'from':rect,'page':to-1,'to':fitz.Point(0,0),'zoom':0})
        def online(page,rect,uri):page.insert_link({'kind':fitz.LINK_URI,'from':rect,'uri':update_link(uri)})
        chapters=[[1,'Оглавление',2]]
        for entry in entries:
            begin=len(d)
            assert begin+1==entry['start']
            if entry['path']:
                with fitz.open(entry['path']) as src:
                    d.insert_pdf(src,links=False)
                    for ix,q in enumerate(src):
                        for l in q.get_links():
                            if 'uri' in l:online(d[begin+ix],l['from'],l['uri'])
            else:d.insert_pdf(cover,from_page=2,to_page=2,links=False)
            level=2 if code=='Lessons' else 1
            if code=='Lessons' and (entry['label'].startswith('01 · ')):
                chapters.append([1,'Показы на 10 минут' if entry['target'] else 'Занятия на 45 минут',begin+1])
            if (begin==2 or prev!=entry['group']):
                chapters.append([level,info['groups'][entry['group']-1],begin+1])
            prev=entry['group']
            chapters.append([level+1,entry['label'],begin+1])
        assert len(d)==info['count']
        for ix in (0,1):
            for a in cover[ix].get_links():
                uri=a.get('uri','')
                if uri.startswith('https://goto.invalid/'):internal(d[ix],a['from'],int(uri.split('/')[-1]))
                else:online(d[ix],a['from'],uri)
        d.set_toc(chapters)
    with fitz.open(tmp/'foot.pdf') as foot:
        for e in info['entries']:
            for ix in range(e['start']-1,e['start']-1+e['count']):
                page=d[ix]
                rect=fitz.Rect(0,804,page.rect.width,834)
                page.show_pdf_page(rect,foot,bundles.index(info),keep_proportion=False)
                page.insert_textbox(fitz.Rect(488,814,555,834),str(ix+1)+' / '+str(len(d)),fontsize=9.5,fontname='helv',color=(.19,.29,.36),align=fitz.TEXT_ALIGN_RIGHT)
                internal(page,fitz.Rect(35,805,174,833),2)
                online(page,fitz.Rect(209,805,386,833),site+e['href'])
    path=out/('DOCENAR-KVANT-'+code+'.pdf')
    save_doc(d,path,info['title']);d.close()
    print(code,info['count'],path.stat().st_size,flush=True)
with tempfile.TemporaryDirectory() as temp:
    tmp=Path(temp)
    (tmp/'book.json').write_text(json.dumps(bundles,ensure_ascii=False))
    subprocess.run(['node',str(root/'tools'/'pages.cjs'),str(tmp)],cwd=root,check=True)
    for info in bundles:make(tmp,info)
    with fitz.open(plans/'about-passport.pdf') as d:
        save_doc(d,out/'DOCENAR-KVANT-Card.pdf','Визитка ресурса')
