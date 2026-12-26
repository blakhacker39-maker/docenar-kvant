/* DOCENAR • Квант. Плотность вероятности для собственных состояний атома водорода.
   Единица длины — боровский радиус. Общий множитель нормировки сокращается.
   Все точки вычисляются локально. Варианты 2p_z и 3d_z² имеют m = 0. */
(function(Q) {
  'use strict';
  const {h,P,button,icon}=Q;
  const states={
    '1s':{n:1,l:0,cut:8,R:r=>Math.exp(-r),Y:()=>1,description:'Сферическое облако без узлов. Плотность вероятности наибольшая у ядра. Наиболее вероятное расстояние от ядра равно одному боровскому радиусу.'},
    '2s':{n:2,l:0,cut:23,R:r=>(2-r)*Math.exp(-r/2),Y:()=>1,description:'Между двумя сферическими областями есть поверхность с нулевой плотностью вероятности. Включите срез, чтобы увидеть внутреннюю область.'},
    '2p':{n:2,l:1,cut:22,R:r=>r*Math.exp(-r/2),Y:u=>u,description:'Две доли вдоль оси z. Между ними узловая плоскость через ядро. В самой плоскости плотность вероятности равна нулю.'},
    '3d':{n:3,l:2,cut:39,R:r=>r*r*Math.exp(-r/3),Y:u=>3*u*u-1,description:'У этого состояния две доли и кольцо между ними. Нулевую плотность вероятности имеют две конические поверхности.'}
  };
  // При u = cos θ элемент объёма пропорционален r² dr du dφ.
  // Интегрирование плотности и обратное преобразование исключают обрезание
  // пика 1s, которое возникало при оценке максимума по случайным точкам куба.
  function inverse(weight,lo,hi) {
    const n=3072, dx=(hi-lo)/n, cdf=new Float64Array(n+1);
    for(let i=1;i<=n;i++)cdf[i]=cdf[i-1]+weight(lo+(i-.5)*dx);
    return probability=>{
      const goal=probability*cdf[n];
      let a=0,b=n;
      while(b-a>1){ const m=(a+b)>>1;if(cdf[m]>goal)b=m;else a=m; }
      return lo+(a+(goal-cdf[a])/(cdf[b]-cdf[a]))*dx;
    };
  }
  function cloud(key,N){
    const s=states[key];
    const radius=inverse(r=>(r*s.R(r))**2,0,s.cut);
    const latitude=inverse(u=>s.Y(u)**2,-1,1);
    const rr=P.rng(13361+13*s.n+s.l);
    const outer=radius(.997),scale=.99/outer;
    const pos=new Float32Array(3*N),positive=new Uint8Array(N);
    for(let j=0;j<N;j++){
      const r=radius(rr()),u=latitude(rr()),phi=rr()*Math.PI*2;
      const radial=scale*r*Math.sqrt(Math.max(0,1-u*u));
      pos[j*3]=radial*Math.cos(phi);
      pos[j*3+1]=scale*r*u;
      pos[j*3+2]=radial*Math.sin(phi);
      positive[j]=s.R(r)*s.Y(u)>=0?1:0;
    }
    return {pos,positive,outer};
  }
  Q.orbitalSample=cloud;
  let pending;
  function load(){
    if (window.THREE) return Promise.resolve(window.THREE);
    if (!pending) pending=new Promise((resolve,reject)=>{
      const script=h('script',{src:Q.base+'lib/three.min.js',onload:()=>resolve(window.THREE),onerror:reject});
      document.head.append(script);
    });
    return pending;
  }

  function accelerated(canvas,T,context) {
    const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true,powerPreference:'low-power'});
    const scene=new T.Scene();
    const camera=new T.PerspectiveCamera(39,1,.05,16);
    camera.position.z=3.34;
    const group=new T.Group();scene.add(group);
    const center=new T.Mesh(new T.SphereGeometry(.029,24,16),new T.MeshBasicMaterial({color:0xffbd68}));
    center.renderOrder=20;group.add(center);
    let stars=null, pixels=370;
    const atlas=[new T.Color(0xc6a9ff),new T.Color(0x60f2e0)];
    const material=new T.PointsMaterial({size:.0125,vertexColors:true,transparent:true,opacity:.85,depthWrite:false,sizeAttenuation:true});
    material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        float radialDistance=length(gl_PointCoord-vec2(0.5));
        diffuseColor.a*=1.0-smoothstep(0.22,0.5,radialDistance);
        #include <opaque_fragment>`);
    };
    return {
      resize(w,h,dpr){
        pixels=h;
        renderer.setPixelRatio(dpr);
        renderer.setSize(w,h,false);
        material.size=Math.max(.024,9.4/pixels);
        camera.aspect=w/h;camera.updateProjectionMatrix();
      },
      change({pos,positive},slice){
        if(stars){group.remove(stars);stars.geometry.dispose();}
        const points=[],colors=[];
        for(let j=0;j<positive.length;j++){
          const i=j*3;
          if(slice&&Math.abs(pos[i+2])>.095)continue;
          points.push(pos[i],pos[i+1],pos[i+2]);
          const col=atlas[positive[j]];colors.push(col.r,col.g,col.b);
        }
        const g=new T.BufferGeometry();
        g.setAttribute('position',new T.Float32BufferAttribute(points,3));
        g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
        stars=new T.Points(g,material);group.add(stars);
      },
      paint(state){
        group.rotation.order='YXZ';
        group.rotation.x=state.x;group.rotation.y=state.y;
        camera.zoom=state.zoom;camera.updateProjectionMatrix();
        renderer.render(scene,camera);
      },
      dispose(){material.dispose();stars?.geometry.dispose();center.geometry.dispose();center.material.dispose();renderer.dispose();}
    };
  }
  // Та же выборка и перспектива в браузере без WebGL2.
  function projected(canvas){
    const g=canvas.getContext('2d');
    let w=0,h=0,cloud,slice;
    return {
      resize(width,height,ratio) {
        w=width;h=height;
        canvas.width=Math.round(w*ratio);
        canvas.height=Math.round(h*ratio);
        g.setTransform(ratio,0,0,ratio,0,0);
      },
      change(data,plane){cloud=data;slice=plane;},
      paint({x,y,zoom}){
        const sx=Math.sin(x),cx=Math.cos(x),sy=Math.sin(y),cy=Math.cos(y);
        const scale=h*.5*zoom/Math.tan(39*Math.PI/360),size=Math.max(1.15,h*.00425)*zoom;
        const {pos,positive}=cloud;
        g.clearRect(0,0,w,h);
        for(const sign of [0,1]) {
          g.fillStyle=sign?'rgba(96,242,224,.83)':'rgba(198,169,255,.85)';
          for(let j=0;j<positive.length;j++){
            if(positive[j]!==sign)continue;
            const i=3*j, vx=pos[i],vy=pos[i+1],vz=pos[i+2];
            if(slice&&Math.abs(vz)>.095)continue;
            const a=vy*cx-vz*sx,b=vy*sx+vz*cx;
            const f=scale/(3.34+vx*sy-b*cy),c=vx*cy+b*sy;
            g.fillRect(w/2+f*c-size/2,h/2-f*a-size/2,size,size);
          }
        }
        g.fillStyle='#ffbd68';g.beginPath();g.arc(w/2,h/2,.029*scale/3.34,0,Math.PI*2);g.fill();
      },
      dispose(){}
    };
  }

  Q.mountOrbital3D=function(host){
    const saved=Q.active?Q.store.mod(Q.active):null;
    const keyFromDisk=saved?.draft?.orbital;
    let key=Object.hasOwn(states,keyFromDisk)?keyFromDisk:'2p',slice=false,auto=!Q.reduced;
    let engine=null,drag=null,raf=0,visible=false,started=false,requested=false,last=0;
    let view={x:.25,y:-.2,zoom:1};
    const cache={},canvasBox=h('div',{class:'orb-canvas'});
    const stage=h('div',{class:'orb-stage',tabindex:0,role:'group','aria-label':'Облако электрона. Стрелки вращают, плюс и минус меняют масштаб.'});
    const name=h('div',{class:'orb-name'}),note=h('p',{class:'orb-caption','aria-live':'polite'});
    const start=button('Рассмотреть в 3D',()=>launch(), 'play','btn');
    const stateList=Object.keys(states).map(k=>{
      const b=button(k,()=>{
        key=k;
        if(saved){saved.draft||={};saved.draft.orbital=k;Q.store.save();}
        if(!started)launch();
        adopt();
      },null,'orb-state');
      b.setAttribute('aria-label','Орбиталь '+k);
      b.dataset.state=k;
      return b;
    });
    const plane=button('Срез',()=>{
      slice=!slice;
      if(slice){view.x=0;view.y=0;auto=false;}
      adopt();
    },null,'btn sm');
    const play=button('',()=>{auto=!auto;last=0;sync();kick();},null,'btn sm');
    const reset=button('Сбросить',()=>{view={x:.25,y:-.2,zoom:1};slice=false;adopt();},'repeat','link-btn');
    const minus=button('−',()=>scale(-.15),null,'btn sm'),plus=button('+',()=>scale(.15),null,'btn sm');
    minus.setAttribute('aria-label','Отдалить облако');plus.setAttribute('aria-label','Приблизить облако');
    const controls=h('div',{class:'orb-buttons',hidden:true},[play,plane,minus,plus,reset]);
    const guide=h('p',{class:'orb-guide',text:'Вращайте пальцем, мышью или стрелками.'});
    const preview=h('img',{class:'orb-preview',src:Q.base+'assets/atlas/m21.webp',width:1000,height:640,loading:'lazy',alt:'Изображение двух долей орбитали 2p'});
    stage.append(canvasBox,preview,start,name);
    const legend=h('div',{class:'orb-legend'},['Знак ψ положительный','Знак ψ отрицательный','Ядро'].map((label,i)=>h('span',{},[h('i',{class:'dot-'+i}),label])));
    const card=h('section',{class:'card orb3d'},[
      h('h3',{text:'Где можно обнаружить электрон?'}),
      h('p',{text:'Выберите состояние атома водорода. Чем гуще точки в равном объёме, тем больше вероятность найти там электрон при измерении.'}),
      h('div',{class:'orb-tabs',role:'group','aria-label':'Состояние электрона'},stateList),
      stage,controls,legend,note,
      h('details',{class:'rev'},[h('summary',{text:'Что означают цвет и размер?'}),h('div',{},[
        h('p',{text:'Бирюзовый и сиреневый показывают разные знаки волновой функции ψ. Электрон везде имеет один и тот же отрицательный заряд. Плотность вероятности равна |ψ|².'}),
        h('p',{text:'Каждое облако вписано в окно отдельно. Ядро увеличено для наглядности. Выборка охватывает почти все вероятные расстояния и рассчитана по решениям уравнения Шрёдингера. Для 2p и 3d выбраны состояния с m = 0.'}),
        h('p',{text:'Кнопка «Срез» оставляет тонкий слой через ядро. Попробуйте состояния 2s и 3d. Поворачивая срез, проследите, где образуется узел.'})
      ])])
    ]);
    host.append(card);
    function sync(){
      plane.setAttribute('aria-pressed',String(slice));
      play.setAttribute('aria-pressed',String(auto));
      play.replaceChildren(icon(auto?'pause':'play'),auto?'Пауза':'Вращать');
      minus.disabled=view.zoom<=.65;plus.disabled=view.zoom>=2.35;
    }
    function scale(delta) {
      view.zoom=Math.min(2.35,Math.max(.65,view.zoom+delta));sync();draw();
    }
    function rotate(dx,dy){
      view.x=Math.max(-Math.PI/2,Math.min(Math.PI/2,view.x+dy));
      view.y+=dx;
      if(auto){auto=false;sync();}
      draw();
    }
    function adopt(){
      for(const b of stateList)b.setAttribute('aria-pressed',String(b.dataset.state===key));
      name.textContent=key+'  ·  '+Q.num(P.bohrE(states[key].n),2)+' эВ';
      note.textContent=states[key].description;
      sync();
      if(!engine)return;
      const data=cache[key]||=cloud(key,15000);
      engine.change(data,slice);draw();kick();
    }
    function draw(){engine?.paint(view);}
    function resize(){
      if(!engine||stage.clientWidth===0||stage.clientHeight===0)return;
      engine.resize(stage.clientWidth,stage.clientHeight,Math.min(2,window.devicePixelRatio||1));draw();
    }
    function frame(t){
      raf=0;
      if(!canMove())return;
      if(!last||t-last>=32){
        if(last)view.y+=Math.min(t-last,60)*.00043;
        draw();last=t;
      }
      kick();
    }
    function canMove(){
      return engine&&auto&&visible&&!document.hidden&&!drag&&!card.closest('[hidden]')&&!document.body.classList.contains('in-dialog');
    }
    function kick(){if(!raf&&canMove())raf=requestAnimationFrame(frame);}
    function finish(nextEngine,canvas,type) {
      engine=nextEngine;
      canvasBox.replaceChildren(canvas);
      stage.dataset.backend=type;
      start.remove();preview.remove();controls.hidden=false;
      if (!guide.isConnected)stage.after(guide);
      adopt();resize();
    }
    function fallback(){
      if(stage.dataset.backend==='projection')return;
      const el=h('canvas',{'aria-hidden':'true'});
      engine?.dispose();
      finish(projected(el),el,'projection');
    }
    async function launch() {
      if(started)return;
      started=true;start.disabled=true;start.textContent='Подготовка…';
      try {
        const canvas=h('canvas',{'aria-hidden':'true'});
        const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
        if(!gl){fallback();return;}
        const T=await load();
        if(!T||gl.isContextLost()){fallback();return;}
        const next=accelerated(canvas,T,gl);
        canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback();},{once:true});
        finish(next,canvas,'webgl');
      } catch (_) { fallback(); }
    }
    stage.addEventListener('pointerdown',e=>{
      if(!engine||e.button!==0)return;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY};stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener('pointermove',e=>{
      if(!drag||e.pointerId!==drag.id)return;
      rotate((e.clientX-drag.x)*.013,(e.clientY-drag.y)*.012);
      drag.x=e.clientX;drag.y=e.clientY;
    });
    for (const type of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(type,e=>{
      if(drag?.id===e.pointerId){drag=null;kick();}
    });
    stage.addEventListener('keydown',e=>{
      if(e.target!==stage)return;
      const delta={ArrowUp:[0,-.15],ArrowDown:[0,.15],ArrowLeft:[-.15,0],ArrowRight:[.15,0]}[e.key];
      if(delta){e.preventDefault();rotate(...delta);}
      else if(e.key==='+'||e.key==='=')scale(.15);
      else if(e.key==='-')scale(-.15);
      else if(e.key===' '){e.preventDefault();if(!started)launch();else play.click();}
    });
    if(typeof ResizeObserver==='function')new ResizeObserver(resize).observe(stage);
    else window.addEventListener('resize',resize);
    if(typeof IntersectionObserver==='function')new IntersectionObserver(entries=>{
      visible=entries.at(-1).isIntersecting;
      if(visible&&!requested&&!started){
        requested=true;
        // Загружаем локальный движок только при показе орбиталей.
        if(!navigator.connection?.saveData)launch();
      }
      if(visible){resize();kick();}
    },{threshold:.05}).observe(stage);
    else visible=true;
    document.addEventListener('qb:step',()=>{resize();kick();});
    document.addEventListener('visibilitychange',kick);
    new MutationObserver(kick).observe(document.body,{attributes:true,attributeFilter:['class']});
    adopt();
  };
})(window.QB);
