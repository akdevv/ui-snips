(function heroFX(){
  const pin=document.querySelector('.fx-pin'), track=pin.parentElement;
  const find=s=>pin.querySelector(s), all=s=>[...pin.querySelectorAll(s)];
  const hero=find('main'), title=find('h1'), cloth=find('.cloth');
  const [mad,about,crust]=all('.press text'), dash=find('.press g');
  const details=all('main>p,.actions,.meta');
  const motion=matchMedia('(prefers-reduced-motion:no-preference)');
  const clamp=x=>Math.max(0,Math.min(1,x));
  const mix=(a,b,t)=>a+(b-a)*t;
  function ease(p,a,b){
    const t=clamp((p-a)/(b-a));
    return t*t*(3-2*t);
  }
  const set=(el,key,value)=>el.style.setProperty('--'+key,value);
  const pose=(el,transform,alpha=1)=>{
    set(el,'pose',transform);
    set(el,'alpha',alpha);
  };
  const move=(x,y,r=0,s=1)=>'translate('+x+'px,'+y+'px) rotate('+r+'deg) scale('+s+')';
  let w,h,bar,start,travel,compact,pies,heading,frame,previous=-1;
  // Layout reads are confined to resize/font changes. Offset coordinates ignore entrance transforms.
  function box(el){
    let x=el.offsetWidth/2,y=el.offsetHeight/2;
    for(let node=el;node && node!==pin;node=node.offsetParent){
      x+=node.offsetLeft;
      y+=node.offsetTop;
    }
    return {el,x,y,d:el.offsetWidth,tilt:parseFloat(getComputedStyle(el).rotate)||0};
  }
  function measure(){
    if(!motion.matches)return;
    w=pin.clientWidth;
    h=pin.clientHeight;
    // Short windows scroll through the full link row before the stage pins.
    start=Math.max(0,h-find('.fx-height').clientHeight);
    bar=hero.offsetTop+start;
    compact=w<=1050;
    travel=Math.max(1,track.offsetHeight-h);
    pies=all('.side img').filter(el=>el.offsetWidth).map(box);
    heading=box(title);
    set(track,'excess',start+'px');
    previous=-1;
    requestDraw();
  }
  function pizza(item,x,y,d,angle){
    // CSS rotate precedes transform, so undo the original tilt before translating.
    pose(item.el,'rotate('+(-item.tilt)+'deg) '+move(x-item.x,y-item.y,angle,d/item.d));
  }
  function mark(y,size){
    set(title,'rise',y-heading.y+'px');
    set(title,'size',size);
  }
  function table(p){
    const orbit=ease(p,0,.69), gather=ease(p,.39,.68);
    const room=h-bar, unit=Math.min(w,room), diameter=unit*.52;
    const cy=bar+room/2;
    set(cloth,'pose',move(0,0,orbit*261,1+.42*orbit));
    pies.forEach((item,i)=>{
      const dx=item.x-w/2,dy=item.y-cy;
      const initial=Math.atan2(dy,dx);
      const slot=compact?[-2.35,.79][i]:[-3,3,-1,1][i]*Math.PI/4;
      const align=ease(p,0,.28);
      const delay=(pies.length-1-i)*.042;
      const land=.61+delay, t=ease(p,.39+delay,land);
      const delta=slot-initial;
      const angle=initial+Math.atan2(Math.sin(delta),Math.cos(delta))*align+orbit*Math.PI*1.45;
      const radius=mix(Math.hypot(dx,dy),unit*.39,align)*(1-t);
      const x=w/2+radius*Math.cos(angle)+diameter*t*[0,-.049,.051,-.018][i];
      const y=cy+radius*Math.sin(angle)+t*(room*.11+i*diameter*.048);
      const squash=ease(p,land-.032,land)*(1-ease(p,land,land+.047));
      const d=mix(mix(item.d,unit*.32,align),diameter,t);
      const spin=ease(p,.015*i,land);
      const rotation=mix(item.tilt,360+[0,-16,13,-8][i],spin);
      pizza(item,x,y,d,rotation);
      if(squash)set(item.el,'pose',item.el.style.getPropertyValue('--pose')+
        ' scale('+(1+.021*squash)+','+(1-.04*squash)+')');
    });
    mark(mix(heading.y,bar+room*.17,gather),mix(1,Math.min(.58,room*.29/(heading.d*.69)),gather));
    [mad,crust].forEach((word,i)=>{
      const lag=i*.022, sign=i?1:-1;
      const out=ease(p,.018+lag,.35+lag), back=ease(p,.39+lag,.68+lag);
      const settle=ease(p,.62+lag,.68+lag)*(1-ease(p,.68+lag,.742+lag));
      const t=out-back-.019*settle;
      pose(word,move(sign*448*t,sign*t*(285-163*t),-sign*48*t*(1-t)),
        1-.85*ease(out-back,.3,1));
    });
    const swell=ease(p,.045,.36)-ease(p,.385,.64);
    for(const el of [about,dash])pose(el,move(0,0,-11*swell,1+.56*swell));
    // Cancel native scroll until the menu starts sliding over the stack.
    const lift=ease(p,.755,1);
    const offset=Math.max(0,h-start-96-travel+scrollY-start)*(1-lift);
    const menu=document.getElementById('favourites');
    if(menu)set(menu,'sheet',move(0,offset));
    return ease(p,.945,1);
  }
  let entrance=0, lastTime=0;
  function draw(now){
    frame=0;
    if(!motion.matches)return;
    const distance=scrollY-start;
    const scroll=distance>=travel-.5?1:clamp(distance/travel);
    // Catch up gently if scrolling started before the last entrance beat.
    const intro=ease(now,entrance,entrance+260);
    if(scroll && intro<1)requestDraw();
    const target=scroll*intro;
    const dt=now-lastTime>50?16.67:Math.max(1,now-lastTime);
    lastTime=now;
    let p=previous<0?target:mix(previous,target,1-.84**(dt/16.67));
    if(Math.abs(target-p)<.0001)p=target;
    else requestDraw();
    if(p===previous)return;
    previous=p;
    pin.classList.toggle('running',p>0 && p<1);
    for(const [i,el] of details.entries()){
      const lag=i*.012;
      const fade=ease(p,.015+lag,.185+lag);
      set(el,'rise',fade*42+'px');
      set(el,'fade',1-fade);
      el.inert=fade===1;
    }
    const reveal=table(p);
    pin.style.opacity=1-reveal;
    hero.style.pointerEvents=reveal?'none':'auto';
  }
  function requestDraw(){
    if(!frame)frame=requestAnimationFrame(draw);
  }
  function reset(){
    track.classList.toggle("active",motion.matches);
    for(const el of [cloth,mad,crust,about,dash,title,...details,...all('.side img')]){
      el.removeAttribute('style');
      el.inert=false;
    }
    pin.style.opacity='';
    hero.style.pointerEvents='';
    pin.classList.remove('running');
    measure();
  }
  // Deep links and restored scroll positions should immediately show the page below.
  entrance=(scrollY || (location.hash && location.hash!=='#top')) ? -260 : performance.now()+940;
  reset();
  addEventListener('scroll',requestDraw,{passive:true});
  motion.addEventListener('change',reset);
  const sizes=new ResizeObserver(measure);
  for(const el of [hero,title,track])sizes.observe(el);
  document.addEventListener('DOMContentLoaded',measure);
  document.fonts.ready.then(measure);
})();
