'use strict'
const stage=$('#stage'),pop=$('#pop'),all=HIYU_WARDROBE,storeKey='hiyukani.1'
let data
try{data=JSON.parse(read(storeKey,'{}'))||{}}catch{data={}}
data=Object.assign({mode:'random',seen:{},special:{},best:0,roll:0,count:0,history:[],quiet:false,viewed:false,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches},data)
let saved=true,screen='',phase='',run,paused=false,practice=false,seq=0,clock=0,lastArt=0,stamp=0,shot,musicPaused=false,egg=0,homePose,playingIntro=0,timer,albumTab='trip'
const save=()=>saved=write(storeKey,JSON.stringify(data))
const button=(id,key,ic,cl='pill')=>'<button class="'+cl+'" id="'+id+'">'+(ic?icon(ic):'')+t(key)+'</button>'
const holdToSave=/iPhone/.test(navigator.userAgent)&&/AppleWebKit/.test(navigator.userAgent)
const saveButton=(id,cls)=>button(id,holdToSave?'holdSave':'save',holdToSave?'album':'download',cls)
const link=(url,text,cl='')=>'<a class="'+cl+'" href="'+url+'" target="_blank" rel="noopener noreferrer">'+text+'</a>'
const outfit=id=>all.find(s=>s.id===id)||all.find(s=>s.id==='red')
const set=(sel,v)=>{const el=$(sel);if(el&&el.textContent!==v)el.textContent=v}
function toast(s){const b=$('#toast');clearTimeout(timer);b.textContent=s;b.classList.add('show');timer=setTimeout(()=>b.classList.remove('show'),2600)}
function header(){
 document.documentElement.lang=lang;document.title=t('title')+' | Tool48'
 $('#language').value=lang;$('#language').setAttribute('aria-label',t('language'))
 $('#globe').innerHTML=icon('lang')
 $('#music').innerHTML=icon('music')+t('song')
 $('#mute').innerHTML=icon(data.quiet?'silent':'sound');$('#mute').setAttribute('aria-label',t('sound'));$('#mute').setAttribute('aria-pressed',String(!data.quiet))
 $('#footer').innerHTML='<div>'+link('https://tool48.com/','Tool48')+' · '+link('https://tool48.com/game',t('arcade'))+' · '+link('https://tool48.com/#tools',t('tools'))+' · '+link('https://tool48.com/privacy.html',t('privacy'))+' · '+link('https://tool48.com/contact.html',t('contact'))+'</div><div>'+t('fan')+'</div>'
 SFX.mute(data.quiet);window.Jukebox?.lang(lang);window.Jukebox?.mute(data.quiet)
 document.body.classList.toggle('reduce',data.reduce)
}
const click=(id,fn)=>{$('#'+id).onclick=fn}
function openModal(title,content,closable=true){
 pop.dataset.dismissible=String(closable)
 pop.innerHTML='<div class="modalHead"><h2 id="modalTitle">'+title+'</h2>'+(closable?'<button id="dismiss" aria-label="'+t('close')+'">'+icon('close')+'</button>':'')+'</div>'+content
 if(closable)click('dismiss',()=>pop.close())
 if(!pop.open)pop.showModal()
 pop.scrollTop=0
}
pop.oncancel=e=>{if(pop.dataset.dismissible==='false')e.preventDefault()}
pop.onclick=e=>{if(e.target===pop&&pop.dataset.dismissible==='true'){const r=pop.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)pop.close()}}
function show(which,html){
 if(pop.open)pop.close()
 SFX.stopVoice();clearPause();playingIntro=0;seq++;phase='';screen=which
 document.body.dataset.screen=which
 stage.innerHTML=html
 window.scrollTo(0,0)
}
function poseIn(el,p){
 el.innerHTML=portraitSVG(p)
}
function bag(n){const a=Array.from({length:n},(_,i)=>i);for(let j=a.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}return a}
const nextCoat=()=>data.mode==='random'?'red':data.mode==='order'?all[data.roll%all.length].id:outfit(data.mode).id
function logo(){
 return '<div class="identity"><button id="mascot" aria-label="'+t('crab')+'"><img src="crab.svg" alt=""></button><h1 aria-label="'+t('title')+'"><small>'+t('name')+'</small><strong>'+t('logo1')+'</strong><b>'+t('logo2')+'</b></h1><i class="tw tw1"></i><i class="tw tw2"></i><i class="tw tw3"></i><i class="tw tw4"></i></div>'
}
const corner='<div class="corners"><i></i><i></i><i></i><i></i></div>'
const graphic=(p,cls='')=>'<div class="view '+cls+'"><img class="scene" alt="" src="'+bgSrc(p.bg)+'"><div class="actor">'+portraitSVG(p)+'</div></div>'
function home(keepPhoto=false){
 if(keepPhoto!==true||!homePose){
  const scenes=bag(places.length),costumes=bag(all.length)
  const bg=scenes.find(i=>i!==homePose?.bg)
  const coat=all[costumes.find(i=>all[i].id!==homePose?.coat)].id
  homePose={bg,coat,turn:-4,z:1.16,cy:181}
 }
 show('home','<div class="welcome">'+logo()+'<div class="post"><button class="hero" id="intro" aria-label="'+t('intro')+'">'+graphic(homePose)+corner+'<span class="rec"><i></i>LIVE</span><span class="speak">'+icon('sound')+'</span><span id="bubble" hidden></span><i class="tw h1"></i><i class="tw h2"></i></button><div class="caption"><span>'+icon('pin')+place(homePose.bg)+'</span><b>FUKUI <i>✦</i> JAPAN</b></div><div class="tape"></div><div class="tape bottom"></div></div><div class="actions"><p class="tag">'+t('tag')+'</p><button id="start" class="primary">'+icon('camera')+t('start')+icon('right')+'</button><nav>'+button('help','help','help')+button('album','album','album')+'</nav><div class="best">'+icon('trophy')+t('best')+' <strong>'+data.best+'</strong> pt</div></div></div>')
 click('start',()=>begin(false))
 click('help',help);click('album',()=>album())
 click('intro',()=>{playingIntro=performance.now();SFX.voice('intro')})
 click('mascot',()=>{
  egg++;SFX.play('stamp')
  if(egg%7===0)birthday()
  else $('#mascot').animate([{transform:'rotate(-18deg)'},{transform:'rotate(18deg)'},{transform:'rotate(0deg)'}],{duration:270})
 })
 const iso=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Tokyo'})
 if(iso.endsWith('10-07')&&data.bday!==iso){data.bday=iso;birthday()}
}
function birthday(){
 const pp={...homePose,bg:12,grin:1,d:true,jaw:100,cy:151,hand:100,spark:true,z:1.07}
 data.special[4]=pp;save();SFX.play('rare');SFX.voice('call');burst(60)
 openModal('10.07 · HAPPY BIRTHDAY','<div class="gift">'+snapTile(pp)+'<h3>'+t('treasure4')+'</h3>坂川陽香 ♥</div>')
}
function homeFrame(now){
 if(!playingIntro&&data.reduce)return
 const u=playingIntro?(now-playingIntro)/1000:-1,b=$('#bubble')
 let p={...homePose}
 if(u>=0&&u<4.88){
  const i=u<1.16?0:u<2.05?1:u<2.90?2:u<3.36?3:4
  b.hidden=false;set('#bubble',t('intro'+i));p.d=i===2;p.jaw=100;p.hand=i===1||i===4?100:0;p.grin=i===4?1:0;p.smile=i!==0;p.cy=p.d?146:184;p.z=p.d?1.04:1.15
 }else{b.hidden=true;playingIntro=0
  if(data.reduce){poseIn($('.actor'),p);return}
  const f=now/1000%5
  p.hand=100*(1-ease((f-3.1)/.18)+ease((f-3.54)/.16))
  p.blink=Math.max(0,1-Math.abs(f-2)/.12);p.wink=f>3.72&&f<4.29
 }
 p.turn+=data.reduce?0:2*Math.sin(now/690);p.bob=data.reduce?0:3*Math.sin(now/360)
 poseIn($('.actor'),p)
}
function help(){
 openModal(t('help'),'<div class="how">'+[0,1,2].map((v,i)=>'<div>'+snapTile({bg:i,coat:i===0?'red':'mint',d:i===1,jaw:100,hand:100,spark:i===2,grin:i===2?1:0})+'<p>'+t('rules'+(v+1))+'</p></div>').join('')+'</div><p class="note">'+t('rules4')+'</p><label class="check"><input id="reduce" type="checkbox" '+(data.reduce?'checked':'')+'>'+t('reduce')+'</label><div class="row">'+button('practice','tryshot','camera')+button('go','start','play','primary')+'</div>')
 $('#reduce').onchange=e=>{data.reduce=e.target.checked;save();header()}
 click('practice',()=>begin(true));click('go',()=>begin(false))
}
function closet(){
 let mode=data.mode
 openModal(t('choose')+' · '+all.length,'<div class="closet"><div class="fitting"></div><div class="choices"><div class="row">'+button('random','random')+button('order','order')+'</div><div id="looks"></div></div></div>'+button('apply','fixed','camera','primary'))
 const looks=$('#looks')
 let name=''
 for(const o of all){
  if(o.stage!==name){name=o.stage;looks.insertAdjacentHTML('beforeend','<h3>'+name+'</h3>')}
  const b=document.createElement('button');b.dataset.coat=o.id
  b.innerHTML='<i style="background:'+o.color+'"></i><span>'+o.name+'</span><small>'+o.section+'</small>'
  b.onclick=()=>select(o.id);looks.append(b)
 }
 function select(value){
  mode=value
  const o=outfit(value==='order'?all[data.roll%all.length].id:value)
  $('.fitting').innerHTML='<img alt="'+o.name+'" src="'+dataSVG(xml(hiyuPortrait({coat:o.id,smile:true,hand:100,jaw:-1,layersOnly:true}),'-5 -35 394 616',400,625))+'"><p>'+(mode==='random'||mode==='order'?t(mode+'Text'):o.name)+'</p>'
  for(const b of pop.querySelectorAll('.choices button'))b.classList.toggle('selected',(b.dataset.coat||b.id)===mode)
 }
 select(mode)
 click('random',()=>select('random'));click('order',()=>select('order'))
 click('apply',()=>{data.mode=mode;save();home()})
}
function album(tab='trip'){
 albumTab=tab
 const count=Object.keys(data.seen).length
 show('album','<section class="book"><div class="sectionTitle">'+button('home','home','back','plain')+'<h2>'+t('album')+'</h2>'+button('closet','outfit','outfit','plain')+'</div><nav class="tabs">'+['trip','special','history'].map((k,i)=>'<button id="'+k+'" class="'+(tab===k?'selected':'')+'">'+t(k)+(i===0?' '+count+'/20':i===1?' '+Object.keys(data.special).length+'/8':'')+'</button>').join('')+'</nav><div id="shelf"></div><p class="note">'+t(saved?'storage':'fail')+'</p></section>')
 click('home',home);click('closet',closet);['trip','special','history'].forEach(k=>click(k,()=>album(k)))
 const shelf=$('#shelf')
 function slot(p,title,sub,fn){
  const el=document.createElement('button');el.className='slot';el.disabled=!p
  el.innerHTML=(p?snapTile(p):'<div class="unknown">'+icon('lock')+'</div>')+'<strong>'+title+'</strong><small>'+sub+'</small>'
  el.onclick=fn||(()=>displayPhoto(p,title,sub));shelf.append(el)
 }
 if(tab==='trip')places.forEach((v,i)=>slot(data.seen[i],place(i),pad(i+1)+' / 20'))
 if(tab==='special')for(let i=0;i<8;i++){const p=data.special[i];slot(p,p?t('treasure'+i):'???',t('hint'+i))}
 if(tab==='history'){
  if(!data.history.length)shelf.innerHTML='<p class="empty">'+t('empty')+'</p>'
  for(const r of data.history)slot(r.photos[r.pick],r.score+' pt',new Date(r.time).toLocaleString(lang),()=>results(r,true))
 }
}
function displayPhoto(p,title,sub){
 openModal(title,'<div class="gift">'+snapTile(p)+'<p>'+sub+'</p></div>'+saveButton('keep','primary'))
 click('keep',async()=>{
  const source=$('#keep')
  try{
   const c=document.createElement('canvas');c.width=c.height=1080
   await paintPhoto(c.getContext('2d'),p,0,0,1080,1080)
   if(pop.open&&source===$('#keep'))download(c,()=>displayPhoto(p,title,sub))
  }catch{toast(t('error'))}
 })
}
// The shutter records the state last painted, not a second reading of the timer.
const newRun=()=>({score:0,hits:0,bites:0,perfect:0,combo:0,photos:[],film:[],time:Date.now(),newItems:[]})
let order,clothes,goldAt,activePose,firstCue,reveal
const marks=hits=>Array.from({length:5},(_,i)=>'<i class="'+(i<hits?'filled':i===4&&hits===4?'almost':'')+'">'+icon('print')+'</i>').join('')
function begin(trial){
 practice=trial;run=newRun()
 order=bag(20);clothes=bag(all.length);goldAt=1+Math.floor(Math.random()*7)
 show('play','<section class="game"><div class="status"><div id="filmNo"></div><div id="film"></div><div class="pt"><span id="score">0</span> pt</div><button id="pause" aria-label="'+t('pause')+'">'+icon('pause')+'</button></div><div class="camera"><button id="finder" aria-label="'+t('tap')+'"><div class="view"><img class="scene" alt=""><div class="actor"></div></div><div id="lens">'+corner+'<div class="focus"></div><div class="focus right"></div><div id="aim"></div><div class="clock"><i></i></div></div><div id="blind"></div><div id="white"></div><div id="develop"></div></button><div class="location"></div></div><div class="deck"><div class="track"><div id="marks"></div><div id="progress"></div></div><div id="prompt" role="status"></div><div class="controls"><div id="prev">'+icon('album')+'</div><button id="shoot" aria-label="'+t('tap')+'">'+icon('camera')+'</button><div id="combo"></div></div><div class="guide">'+t('cameraHelp')+'</div><button id="skip" hidden>'+t('skip')+' '+icon('right')+'</button></div></section>')
 click('pause',()=>musicPaused?resumeMusic():pause())
 for(const id of ['shoot','finder']){
  const el=$('#'+id)
  el.onpointerdown=e=>{if(e.button===0&&e.isPrimary){e.preventDefault();capture(false)}}
  el.onclick=e=>{if(e.detail===0)capture(false)}
 }
 click('skip',()=>{if(phase==='intro')prepare(0);else if(phase==='demo')prepare(8)})
 if(!trial&&!data.viewed){
  startPhase('intro');shot={i:0,d:false,p:{bg:order[0],coat:nextCoat()}}
  setScene(shot.p);hud();$('#skip').hidden=false;SFX.voice('intro')
  data.viewed=true;save()
 }else prepare(0)
}
function startPhase(key){
 phase=key;clock=performance.now();stamp=paused?clock:0;lastArt=-50
 $('.game').dataset.phase=phase;$('.game').dataset.light=''
}
function setScene(p){
 $('.scene').src=bgSrc(p.bg)
 $('.location').innerHTML=icon('pin')+place(p.bg)
 poseIn($('.actor'),p)
}
function hud(){
 const {i,d}=shot
 $('.game').classList.toggle('bonus',d)
 set('#filmNo',practice?t('practice'):pad(i+1-(d?8:0))+' / '+(d?'03':'08'))
 $('#film').innerHTML=Array.from({length:practice?1:d?3:8},(_,j)=>{
  const idx=d?8+j:j,k=run.film[idx]
  return '<i class="'+(idx===i&&!k?'next':k||'')+'">'+(k==='perfect'?'★':k==='good'?'✓':k?'×':'')+'</i>'
 }).join('')
 set('#score',String(run.score))
 $('#marks').innerHTML=d?'<strong>×2</strong> '+t('dino'):marks(run.hits)
 set('#progress',practice?t('practice'):d?(run.film.length===11?t('results'):t('film',11-run.film.length)):run.film.length===8?(run.hits>=5?t('dino'):t('results')):run.hits>=5?t('pending',8-run.film.length):run.hits===4?t('need'):t('foot'))
 $('#combo').innerHTML=run.combo?'<b>×'+run.combo+'</b>'+t('streak'):''
}
async function prepare(i){
 const id=++seq,d=i>=8,bonusCoat=run.photos[7]?.coat
 const coat=d?bonusCoat:data.mode==='random'?all[clothes[i]].id:data.mode==='order'?all[(data.roll+i)%all.length].id:nextCoat()
 const p={bg:order[i],coat,d,z:d?[.87,1.01,1.13][i-8]:[1.11,1.15,1.04,1.18,1.09,1.15,1.04,1.21][i],cy:d?145:173,x:(i%3-1)*10,hand:0,jaw:0,smile:false}
 const wait=practice?1450:450+Math.random()*700+(i===7?185:0)
 const duration=practice?1600:[850,850,700,700,700,550,550,550,750,650,550][i]
 shot={i,p,d,wait,duration,rise:practice?180:95,turn:(i%2?-1:1)*(Math.random()*3+2),rating:null}
 startPhase('load');$('#skip').hidden=true;$('#develop').innerHTML='';$('#aim').textContent=''
 $('#lens').className='';$('.game').classList.remove('rumble');$('.camera').classList.remove('snap');$('.clock i').style.transform='scaleX(0)'
 set('#prompt',t('loading'))
 try{await scenery(p.bg)}catch(e){
  if(seq!==id)return
  // A failed request can finish after the pause dialog was opened. The retry
  // dialog now owns the pause; restart the same shot with a fresh clock.
  clearPause()
  startPhase('loadError')
  openModal(t('error'),button('again','again','refresh','primary')+button('title','home','back','plain'),false)
  click('again',()=>{pop.close();window.scrollTo(0,0);prepare(i)})
  click('title',home)
  return
 }
 if(seq!==id)return
 if(i<10)scenery(order[i+1]).catch(()=>{})
 setScene(p);hud();set('#prompt',t(d?i===10?'last':'bite':'action'))
 const lens=$('#lens')
 lens.style.setProperty('--cx',(50+p.x/4.8)+'%')
 lens.style.setProperty('--spread',(103*p.z/4.8)+'%')
 lens.style.setProperty('--jawtop',(50+(42-p.cy)*p.z/4.8-15)+'%')
 startPhase('ready');firstCue=false;activePose=null
 if(paused)stamp=performance.now()
 if(i===0)SFX.voice('kani')
 if(i===9)SFX.play('step')
 if(i===10)SFX.voice('hai')
}
function live(elapsed){
 const {i,p,d,wait,duration,rise,turn}=shot
 const u=elapsed-wait-rise
 const open=u>=0&&u<duration,mid=open&&Math.abs(u-duration/2)<=100
 const f=open?1:u<0?ease((u+rise)/rise):1-ease((u-duration)/110)
 const showV=!d||i===10
 const arm=showV?ease(elapsed/310):0
 const bob=data.reduce?0:2*Math.sin(elapsed/210)-3*f
 const k=elapsed/1000
 const a={...p,turn:data.reduce?0:turn*(1.1-f*.5)+Math.sin(4*k)*1.4,hand:showV?(open?100:Math.min(94,Math.round(f*100))):0,
  jaw:d?(open?100:Math.min(94,Math.round(f*100))):0,smile:f>.45,grin:i===10?f:i===6?f*.8:0,
  wink:(i===3||i===7)&&open,blink:open?0:Math.max(0,1-Math.abs(elapsed-230)/95),purse:!open&&u<0&&(i%3===1||d),lift:arm,extend:arm,
  bob,lag:data.reduce?0:Math.cos(5*k)*1.5,arm:data.reduce?0:Math.sin(k*7)*2,wrist:data.reduce?0:f*4,tail:data.reduce?6:Math.sin(4*k)*10+9,
  spark:mid,lucky:i===goldAt&&open&&!practice,trace:!d&&run.hits>=5}
 const state=mid?'perfect':open?'good':u<0?'early':'late'
 if(activePose?.state!==state||elapsed-lastArt>=1000/30||(!open&&f>0)){
  poseIn($('.actor'),a);lastArt=elapsed
  activePose={state,p:a}
  $('.game').dataset.light=state
  $('#lens').className=(open?'open ':'')+(mid?'shine ':'')+(d?'jaws ':'')+(elapsed>wait-185?'lock':'')
  $('#aim').textContent=mid?'★ '+t('now')+' ★':open?t('now'):u>=duration?'':t('ready')
  if(open&&!firstCue){firstCue=true;SFX.play('focus')}
 }
 $('.clock i').style.transform='scaleX('+(open?Math.max(0,1-u/duration):0)+')'
 if(u>=duration+145)capture(true)
}
function unlock(i,p){
 if(!data.special[i]){run.newItems.push(i);data.special[i]=p}
}
function capture(auto){
 if(paused||screen!=='play'||phase!=='ready'||!activePose||pop.open)return
 const {i,d}=shot,rating=auto?'late':activePose.state
 const hit=rating==='perfect'||rating==='good'
 const pts=hit?(rating==='perfect'?200:100)*(d?2:1):0
 const p={...activePose.p,rating,pts,auto}
 shot.rating=rating
 run.photos.push(p);run.film.push(rating)
 run.score+=pts;run.combo=hit?run.combo+1:0
 if(hit)run[d?'bites':'hits']++
 if(rating==='perfect')run.perfect++
 reveal=hit&&!d&&run.hits===5
 if(!practice){
  if(!auto){data.count++;if(data.count===48)unlock(5,p)}
  if(hit){
   if(!d&&run.hits===3)p.trace=true
   if(!data.seen[p.bg]||p.pts>data.seen[p.bg].pts)data.seen[p.bg]=p
   if(p.lucky)unlock(2,p)
   if(Object.keys(data.seen).length===20)unlock(6,p)
   if(reveal){
    run.souvenir={...p,d:true,jaw:100,hand:100,grin:1,turn:0,z:1.07,cy:150,spark:true,reward:true,trace:false}
    unlock(0,run.souvenir)
   }
  }
  save()
 }
 startPhase(reveal?'reveal':'photo')
 SFX.play('shutter');$('.camera').classList.add('snap')
 $('#lens').className='';$('#aim').textContent=''
 hud()
 const grade=hit?rating.toUpperCase()+'  +'+pts:t(rating)
 $('#develop').innerHTML='<div class="instant '+rating+'">'+snapTile(p)+'<strong>'+grade+'</strong></div>'+(reveal?'<div class="revealPhoto">'+snapTile(run.souvenir)+icon('print')+'</div><div class="unlocked">'+t('confirmed')+'<small>'+t('reward')+'</small></div>':'')
 $('#prev').innerHTML=snapTile(p)
 set('#prompt',auto?t('late'):grade)
 if(hit&&rating==='perfect')burst(12)
 if(!data.reduce&&navigator.vibrate)navigator.vibrate(reveal?[32,52,50]:hit?16:8)
}
function review(elapsed){
 if(elapsed>=120&&!shot.chime){
  shot.chime=true;SFX.play(shot.rating==='perfect'?'perfect':shot.rating==='good'?'good':'miss')
  if(!shot.d&&run.hits===4&&run.combo){SFX.play('step');$('.game').classList.add('rumble')}
  if(shot.i===10&&run.bites===3)SFX.play('rare')
  if(shot.i===goldAt&&run.combo)SFX.play('rare')
 }
 if(reveal&&elapsed>=680&&!shot.stamp){
  shot.stamp=true;SFX.play('step');SFX.play('bonus');SFX.voice('kyoryu');burst(45);set('#prompt',t('confirmed'))
 }
 if(elapsed<(reveal?1840:shot.i===10?1190:850))return
 if(practice){
  phase='await'
  openModal(run.combo?'GOOD!':t(shot.rating),'<p>'+t('rules1')+'</p><div class="row">'+button('again','again','refresh')+button('go','start','camera','primary')+'</div>'+button('title','home','back','plain'),false)
  click('again',()=>begin(true));click('go',()=>begin(false));click('title',home);return
 }
 if(shot.i===7&&run.hits>=5)transform()
 else if(shot.i===7||shot.i===10)finish()
 else prepare(shot.i+1)
}
function transform(){
 startPhase('demo');shot.demo=false;$('.game').classList.remove('rumble')
 $('.camera').classList.remove('snap');$('#develop').innerHTML='<div class="transform">'+snapTile(run.souvenir)+'</div>'
 $('.game').classList.add('bonus')
 $('#skip').hidden=false;set('#prompt',t('confirmed'));set('#progress',t('reward'))
 SFX.play('transform')
}
function demo(elapsed){
 const drop=ease((elapsed-420)/580),jaw=ease((elapsed-1300)/160)-ease((elapsed-2080)/135)
 const lift=1-ease((elapsed-310)/570)
 poseIn($('.actor'),{...shot.p,d:elapsed>420,hand:100*lift,lift,extend:lift,cy:176-29*drop,z:1.12-.07*drop,
  drop:data.reduce?0:-162*(1-drop)+Math.sin((elapsed-1000)/70)*Math.exp(-Math.max(0,elapsed-1000)/190)*5,
  jaw:100*jaw,smile:jaw>.15,turn:-3+5*jaw,tail:15*drop,blink:Math.max(0,1-Math.abs(elapsed-890)/190),spark:elapsed>910&&elapsed<1270})
 if(elapsed>940&&!shot.demo){shot.demo=true;SFX.play('roar');burst(35);set('#prompt',t('bite'));set('#progress',t('dino'))}
 if(elapsed>2400)prepare(8)
}
function introFrame(elapsed){
 const id=elapsed<1160?0:elapsed<2050?1:elapsed<2900?2:elapsed<3360?3:4
 if(id!==shot.cue){
  shot.cue=id;set('#prompt',t('intro'+id))
  if(id===4)burst(28)
 }
 const f=id===1||id===4
 poseIn($('.actor'),{...shot.p,d:id===2,hand:f?100:0,jaw:100,lift:f?1:0,extend:f?1:0,z:1.12,smile:f||id===2,grin:id===4?1:0,turn:Math.sin(elapsed/400)*4,spark:f})
 if(elapsed>=4890)prepare(0)
}
function tick(now){
 requestAnimationFrame(tick)
 if(document.hidden||paused||pop.open)return
 if(screen==='home'&&now-lastArt>65){homeFrame(now);lastArt=now}
 if(screen!=='play')return
 const elapsed=now-clock
 if(phase==='ready')live(elapsed)
 else if(phase==='photo'||phase==='reveal')review(elapsed)
 else if((phase==='demo'||phase==='intro')&&elapsed-lastArt>33){
  lastArt=elapsed
  if(phase==='demo')demo(elapsed);else introFrame(elapsed)
 }
}
// On small screens the music panel is below the lens. Hold the exact visible frame
// while the player browses tracks and until they choose to return to the camera.
function pauseForMusic(){
 if(paused||screen!=='play'||pop.open)return
 musicPaused=paused=true;stamp=performance.now();SFX.stopVoice()
 document.body.classList.add('paused')
 $('#pause').innerHTML=icon('play');$('#pause').setAttribute('aria-label',t('resume'))
 stage.insertAdjacentHTML('afterend',button('musicResume','resume','camera','pill'))
 click('musicResume',resumeMusic)
}
function clearPause(){
 if(musicPaused){
  $('#musicResume')?.remove()
  $('#pause').innerHTML=icon('pause');$('#pause').setAttribute('aria-label',t('pause'))
 }
 paused=musicPaused=false
 document.body.classList.remove('paused')
}
function resumeCamera(){
 if(!paused||document.hidden)return
 clock+=performance.now()-stamp
 clearPause()
 if(pop.open)pop.close()
 $('#shoot').focus({preventScroll:true});if(phase==='intro'){clock=performance.now();lastArt=-50;SFX.voice('intro')}
 window.scrollTo(0,0)
}
function resumeMusic(){
 if(musicPaused)resumeCamera()
}
function pause(){
 // Hiding the page can only pause, never toggle a music pause off.
 if(paused||screen!=='play'||pop.open)return
 paused=true;stamp=performance.now();SFX.stopVoice();document.body.classList.add('paused')
 openModal(t('pause'),'<p>'+t(shot.d?'bite':'action')+'</p>'+button('resume','resume','play','primary')+button('title','home','back','plain'),false)
 click('resume',resumeCamera)
 click('title',home)
}
function finish(){
 phase='end'
 run.rank=run.perfect===11?5:run.hits+run.bites===11?4:run.bites===3?3:run.hits>=5?2:run.hits?1:0
 run.pick=0;run.photos.forEach((p,i)=>{if(p.pts>=run.photos[run.pick].pts)run.pick=i})
 if(run.hits===4)unlock(3,run.photos[run.pick])
 if(run.perfect===11)unlock(7,run.photos[10])
 if(run.bites===3){
  const three={triple:run.photos.slice(8,11)}
  unlock(1,three);run.photos.push(three)
 }
 if(run.souvenir){run.photos.push(run.souvenir);delete run.souvenir}
 run.record=run.score>data.best;data.best=Math.max(run.score,data.best)
 if(data.mode==='order')data.roll=(data.roll+8)%all.length
 data.history.unshift(run);data.history.length=Math.min(data.history.length,10);save()
 results(run,false);SFX.play('results');SFX.voice('call');burst(run.record?70:30)
}
let archived=false,activeCard=null
function download(c,back){
 if(holdToSave){
  // Keep a real image for Safari's long press and offer the same file if Live Text wins.
  openModal(t('holdSave'),'<p class="saveHint" role="status">'+t('loading')+'</p><img id="saveImage" alt="'+t('title')+'">')
  const img=$('#saveImage'),hint=$('.saveHint'),dismiss=$('#dismiss')
  let url,share
  function release(){
   pop.removeEventListener('close',release)
   img.remove()
   share?.remove()
   if(url)URL.revokeObjectURL(url)
  }
  function fail(){hint.textContent=t('error');img.remove()}
  pop.addEventListener('close',release)
  if(back)dismiss.onclick=()=>{release();back()}
  img.onerror=fail
  c.toBlob(blob=>{
   if(!pop.open||!img.isConnected)return
   if(!blob)return fail()
   url=URL.createObjectURL(blob)
   img.src=url
   hint.textContent=t('holdHelp')
   if(!navigator.share||!navigator.canShare)return
   const files=[new File([blob],'Hiyukani.png',{type:'image/png'})]
   if(!navigator.canShare({files}))return
   share=document.createElement('button')
   share.id='saveShare'
   share.setAttribute('aria-label',t('share'))
   share.innerHTML=icon('share')
   share.onclick=async()=>{
    try{await navigator.share({files})}
    catch(e){if(e.name!=='AbortError')hint.textContent=t('shareFailed')}
   }
   dismiss.before(share)
   hint.textContent=t('holdOrShare')
  },'image/png')
  return
 }
 const png=c.toDataURL('image/png')
 if(!png.startsWith('data:image/png;base64,'))return toast(t('error'))
 const a=document.createElement('a');a.href=png
 a.download='Hiyukani-'+Date.now()+'.png'
 document.body.append(a);a.click();a.remove()
}
function results(r,fromArchive){
 run=r;archived=fromArchive
 const {score,hits,bites,perfect,rank,photos}=r
 const socials=Object.entries(HIYU_SOCIAL).map(([key,url])=>link(url,icon(key)+(key==='x'?'X':key==='tiktok'?'TikTok':'Instagram'))).join('')
 const shareText=t('title')+'  '+score+' pt\n'+t('rank'+rank)+' · '+t('crab')+' '+hits+'/8'+(hits>=5?' · '+t('bonus')+' '+bites+'/3':'')+'\n#坂川陽香 #ひゆかに #AKB48'
 const liveURL=location.protocol==='https:'&&!['localhost','127.0.0.1'].includes(location.hostname)?location.origin+location.pathname:''
 const url='https://twitter.com/intent/tweet?text='+encodeURIComponent(shareText)+(liveURL?'&url='+encodeURIComponent(liveURL):'')
 show('results','<section class="results"><div class="sectionTitle">'+button('home',fromArchive?'back':'home','back','plain')+'<h2>'+t('results')+'</h2></div><div class="spread"><div class="photos"><div id="card"></div><p>'+t('pick')+'</p><div id="strip"></div></div><div class="scoreboard"><div class="award">'+icon('trophy')+' '+t('rank'+rank)+'</div><div class="finalScore">'+score+' <small>pt</small></div><div class="personal">'+(r.record&&!fromArchive?t('personal')+' · ':'')+t('best')+' '+data.best+' pt</div><div class="stats"><b>'+t('crab')+'<strong>'+hits+'/8</strong></b>'+(hits>=5?'<b>'+t('bonus')+'<strong>'+bites+'/3</strong></b>':'')+'<b>PERFECT<strong>'+perfect+'</strong></b></div>'+(hits<5?'<p class="short">'+t('short',5-hits)+'</p>':'')+(!fromArchive&&r.newItems.length?'<div class="secrets">'+icon('star')+t('unlocked')+' '+r.newItems.map(i=>t('treasure'+i)).join(' · ')+'</div>':'')+'<div class="row">'+saveButton('export')+link(url,icon('x')+t('x'),'pill black')+'</div><p class="note">'+t('attach')+'</p><div id="share"></div>'+button('retry','retry','refresh','primary')+button('album','album','album','plain')+'</div></div><div class="follow"><strong>'+icon('heart')+t('follow')+'</strong><div class="network">'+socials+'</div>'+link('https://official-cd.akb48.co.jp/akb48-69th/',t('meet')+' ↗','meet')+'</div></section>')
 click('home',()=>fromArchive?album('history'):home());click('retry',()=>begin(false));click('album',()=>album('special'))
 const strip=$('#strip')
 const render=idx=>{
  r.pick=idx;save()
  const p=photos[idx],title=p.triple?t('triplet'):p.reward?t('souvenir'):place(p.bg)
  $('#card').innerHTML=snapTile(p)+'<div>'+icon('pin')+'<span>'+title+'</span><b>'+(p.triple?'×3':p.reward?'★':p.rating==='good'||p.rating==='perfect'?p.rating.toUpperCase():t(p.rating))+'</b></div>'
  strip.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(idx===i)))
  activeCard=postcard(p,r).catch(()=>null)
 }
 photos.forEach((p,i)=>{
  const b=document.createElement('button')
  b.innerHTML=snapTile(p)+'<i>'+(p.triple?'×3':p.reward?'★':pad(i+1))+'</i>'
  b.setAttribute('aria-label',(p.triple?t('triplet'):p.reward?t('souvenir'):pad(i+1)+' '+place(p.bg)))
  b.onclick=()=>{SFX.play('swipe');render(i)}
  strip.append(b)
 })
 render(r.pick)
 click('export',async()=>{
  const picked=activeCard
  try{
   const c=await picked
   if(screen!=='results'||activeCard!==picked)return
   if(c)download(c);else toast(t('error'))
  }catch{toast(t('error'))}
 })
 if(navigator.canShare&&navigator.canShare({files:[new File(['test'],'photo.png',{type:'image/png'})]})){
  $('#share').innerHTML=button('native','share','share','plain')
  click('native',async()=>{
   const c=await activeCard
   if(!c)return toast(t('error'))
   c.toBlob(async blob=>{try{await navigator.share({files:[new File([blob],'Hiyukani.png',{type:'image/png'})],text:shareText})}catch(e){if(e.name!=='AbortError')download(c)}})
  })
 }
 if(!saved)toast(t('fail'))
}
function init(){
 header();home();requestAnimationFrame(tick)
 document.addEventListener('pointerdown',()=>SFX.unlock(),{capture:true,passive:true})
 // Touch activation may only be granted at the end of the gesture on iOS.
 document.addEventListener('touchend',()=>SFX.unlock(),{capture:true,passive:true})
 document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(b&&!['shoot','finder','mute','mascot'].includes(b.id))SFX.play('tap')
 },true)
 document.addEventListener('keydown',e=>{
  SFX.unlock()
  if(screen==='play'&&!pop.open){
   if(e.code==='Escape')musicPaused?resumeMusic():pause()
   if(e.code==='Space'&&!e.target.closest('#jukebox,header,#pause,#skip')){e.preventDefault();if(!e.repeat)capture(false)}
  }
 })
 window.addEventListener('scroll',()=>{
  if(screen==='play'&&!$('#jukebox').hidden&&window.scrollY>130&&innerWidth<1131)pauseForMusic()
 },{passive:true})
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){pause();SFX.mute(true);window.Jukebox?.mute(true)}
  else{SFX.mute(data.quiet);window.Jukebox?.mute(data.quiet)}
 })
 $('#language').onchange=e=>{
  lang=e.target.value;write('tool48_lang',lang);write('gomensensei_fantools_lang',lang)
  header()
  if(screen==='results')results(run,archived)
  else if(screen==='album')album(albumTab)
  else if(screen==='home')home(true)
 }
 click('mute',()=>{data.quiet=!data.quiet;save();header();if(!data.quiet){SFX.unlock();SFX.play('good')}if(screen==='play')$('#shoot').focus({preventScroll:true})})
 click('music',()=>{window.Jukebox?.toggle()})
 window.addEventListener('hiyu:jukebox',e=>{
  $('#music').setAttribute('aria-expanded',String(e.detail.open))
  if(!e.detail.open){
   resumeMusic()
   if(screen==='play')$('#shoot').focus({preventScroll:true})
  }
  if(e.detail.auto)return
  if(e.detail.open&&screen==='play'&&innerWidth<1131)pauseForMusic()
  if(e.detail.open)requestAnimationFrame(()=>{if(!$('#jukebox').hidden)$('#jukebox').scrollIntoView({block:'nearest',behavior:data.reduce||screen==='play'?'instant':'smooth'})})
 })
}
if(location.protocol==='file:'){
 const offline=document.createElement('script');offline.src='scenes/offline.js';offline.onload=init;offline.onerror=init;document.head.append(offline)
}else {init();window.Jukebox?.auto()}
