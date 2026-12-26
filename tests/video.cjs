require('./browser.cjs')(async({goto,ev,click,p,l,wait,check,assert,wk,out,arg,shot})=>{
  const movie=[];
  p.on('request',r=>{if(r.url().endsWith('.mp4'))movie.push(r.url());});
  await goto('index.html');await goto('about.html');await click('article a[href="#video"]');
  await wait(()=>document.querySelector('video.presentation'));
  await p.waitForTimeout(320);
  const state=()=>ev(()=>{const v=document.querySelector('video');return [v.paused,v.currentTime,v.readyState,v.currentSrc,v.error?.message];});
  const support=await ev(()=>document.querySelector('video').canPlayType('video/mp4; codecs="avc1.64001f, mp4a.40.2"'));
  console.log('codec',support,await state());
  assert((await state())[0]);assert(!movie.length,'Фильм загружается сам');
  await shot('video-open');
  assert(await ev(()=>{const t=document.querySelector('.presentation-start .ico');return t.offsetWidth>0&&t.offsetWidth<=30;}),'Значок закрывает текст кнопки');
  await click('.guide-detail summary');await check();
  assert.equal(await l('.guide-detail h3').count(),9);
  if(support){
    await click(l('.video-chapters button').nth(3));
    try{
      await p.waitForFunction(()=>{const v=document.querySelector('video');return !v.paused&&v.currentTime>38.39&&v.currentTime<44&&v.readyState>=2;},null,{timeout:11800});
      await ev(()=>{document.querySelector('video').textTracks[0].mode='showing';});
      await wait(()=>document.querySelector('video').textTracks[0].cues?.length>30);
      const times=await ev(()=>{let v=document.querySelector('video');return [v.videoWidth,v.videoHeight,Math.round(v.duration)];});
      assert.deepEqual(times,[1280,720,144]);
      await click(l('.video-chapters button').last());await wait(()=>document.querySelector('video').currentTime>124.7);
      await ev(()=>{const v=document.querySelector('video');v.pause();v.currentTime=138;});
      await wait(()=>document.querySelector('video').readyState>=2);
      await shot('video-at-end');
      await ev(()=>{window.savedVideo=document.querySelector('video');window.savedVideo.play().catch(()=>{});});
      await wait(()=>!window.savedVideo.paused);await ev(()=>location.hash='course');await wait(()=>window.savedVideo.paused);await check();
      await p.waitForSelector('[data-panel="course"]');
      await ev(()=>location.hash='video');await click('.presentation-start');
      await wait(()=>!document.querySelector('video').paused&&document.querySelector('video').currentTime>.02);
      await wait(()=>document.querySelector('.video-chapters button:first-child').matches('[aria-current=time]'));
      console.log('play, seek, subtitles and exit',movie.length);
    }catch(e){console.log(await state());throw e;}
  }else console.log('Native codec unavailable, verified text and controls.');
  await goto('about.html?board=1#video');assert.equal(await l('video').count(),0);
});
