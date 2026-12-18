const $=s=>document.querySelector(s)
const icons={
camera:'<path d="M3 7h4l2-3h6l2 3h4a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="4"/><path d="M18 10h.1"/>',
pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
album:'<rect x="5" y="3" width="16" height="18" rx="2"/><path d="M3 7h4M3 12h4M3 17h4M10 16l3-3 2 2 3-4M11 8h.1"/>',
help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4 2.8q-1 .4-1 1.7M12 17h.01"/>',
outfit:'<path d="m8 4-6 3 2 6 3-1v9h10v-9l3 1 2-6-6-3q-4 7-8 0Z"/>',
music:'<path d="M9 17V6l12-3v12M9 10l12-3"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/><ellipse cx="18" cy="16" rx="3" ry="2.5"/>',
sound:'<path d="M2 9h4l6-5v16l-6-5H2ZM16 8q4 4 0 8m3-11q7 7 0 14"/>',
silent:'<path d="M2 9h4l6-5v16l-6-5H2ZM16 9l6 6m-6 0 6-6"/>',
lang:'<circle cx="12" cy="12" r="9.6"/><ellipse cx="12" cy="12" rx="4" ry="9.6"/><path d="M3 12h18"/>',
right:'<path d="m9 5 7 7-7 7"/>',
back:'<path d="m15 5-7 7 7 7"/>',
pause:'<path stroke-width="5" d="M7.5 5v14M16.5 5v14"/>',
play:'<path fill="currentColor" d="m6 4 13 8-13 8Z"/>',
close:'<path d="m6 6 12 12m-12 0L18 6"/>',
download:'<path d="M12 3v12m-5-5 5 5 5-5M3 16v4h18v-4"/>',
share:'<path d="M12 14V2m-5 5 5-5 5 5M6 10H3v11h18V10h-3"/>',
star:'<path fill="currentColor" d="m12 2 3.1 6.5L22 10l-5 5 .9 6.5L12 18l-6 3.5L7 15l-5-5 7-1.5Z"/>',
print:'<path fill="currentColor" d="M8 14Q-1 0 7 7l3 3Q11-4 14 4l.2 6Q25-1 18 13l-2.5 4C13 25 4 22 8 14Z"/>',
trophy:'<path d="M6 3h12q0 13-6 13T6 3ZM6 5H2q0 8 6 7M18 5h4q0 8-6 7M12 16v4m-4 1h8"/>',
lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2"/>',
refresh:'<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/>',
x:'<path stroke-width="1.8" d="M3 3h5L21 21h-5ZM3 21l7.5-9M14 9l6-6"/>',
instagram:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.1"/>',
tiktok:'<path stroke-width="3.5" d="M14 3v13a4.5 4.5 0 1 1-5-4.5M14 3q1 6 6 6"/>',
heart:'<path d="M12 21 4 13C-3 4 8 0 12 7c4-7 15-3 8 6Z" fill="currentColor"/>'
}
const icon=k=>'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[k]+'</svg>'
const pad=n=>String(n).padStart(2,'0')
const bgSrc=i=>window.scenePack?.[i]||'scenes/'+pad(i+1)+'.webp'
const xml=(body,view='0 0 480 480',w=1080,h=w)=>'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="'+view+'" width="'+w+'" height="'+h+'">'+body+'</svg>'
const dataSVG=s=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)
const imageOf=src=>new Promise((res,rej)=>{const i=new Image;i.onload=()=>res(i);i.onerror=()=>rej(Error('Image decode failed '+src.slice(0,40)));i.src=src})
const bitmaps=new Map()
function scenery(i){
 if(!bitmaps.has(i))bitmaps.set(i,imageOf(bgSrc(i)).catch(e=>{bitmaps.delete(i);throw e}))
 return bitmaps.get(i)
}
const ease=q=>q<0?0:q>1?1:q*q*(3-2*q)
function portraitLayer(p){
 const s=p.z||1.15,cy=p.cy??(p.d?147:176)
 const lift=p.lift??1
 const turn=p.turn||0
 const mood={tilt:turn,lag:p.lag||0,raise:lift,extend:p.extend??lift,sweep:lift,blink:p.blink||0,
  wrist:p.wrist||0,forearm:p.arm||0,purse:p.purse,
  hood:'translate(0 '+(p.drop||0)+') rotate('+((p.drop||0)*.12)+' 192 70)',
  tail:'rotate('+(p.tail??10)+' 213 340)',
  sway:'translate(0 '+(p.bob||0)+') rotate('+turn*.16+' 192 376)'}
 const body=hiyuPortrait({coat:p.coat,hand:p.hand??100,jaw:p.d?p.jaw??100:-1,smile:p.smile??true,grin:p.grin||0,wink:!!p.wink,motion:mood,layersOnly:true})
 return '<g transform="translate('+(240+(p.x||0))+' 240) scale('+s+') translate(-192 '+(-cy)+')">'+body+'</g>'
}
const glitter=(x,y,r,c='#fffac7')=>'<path d="M0 -1 Q.12 -.1 .82 0 Q.1 .12 0 1 Q-.1 .12 -.82 0 Q-.1 -.12 0 -1" fill="'+c+'" transform="translate('+x+' '+y+') scale('+r+')"/>'
function accents(p){
 let back='',front=''
 if(p.trace)back+='<path d="M380 408Q421 407 449 347L454 365 475 351 472 373 487 382Q457 457 367 438Z" fill="#72ceac"/><path d="M405 394l14-24 10 7 6-25 12 5 1-24 13 15-15 16-21 28Z" fill="#fb7c79"/>'
 if(p.lucky)front+='<g transform="translate(20 330) rotate(-8 33 29)" stroke="#fffaeb" stroke-width="3"><path fill="#ffae15" d="M0 4q-8 32 17 26C-3 51 69 56 52 29 78 35 69 4 65 4L58 17 51 7Q42 15 49 24 35 15 20 23 24 11 15 8L11 15Z"/><path d="M17 35l-11 4m11 3-9 6m44-13 11 4M52 42l8 6" stroke="#ffa300" stroke-linecap="round"/><path d="M27 30h.1M42 30h.1M31 35q4 4 8 0" stroke="#60421b" stroke-linecap="round"/></g>'+glitter(92,321,13)
 if(p.spark||p.reward)for(const [x,y,r] of [[47,158,17],[83,121,9],[420,165,19],[449,140,10],[409,341,11],[79,385,10]])front+=glitter(x,y,r+3,'white')+glitter(x,y,r-2,'#ffca23')
 return back+portraitLayer(p)+front
}
const portraitSVG=p=>xml(accents(p))
const portraitImg=(p,alt='')=>'<img alt="'+alt+'" draggable="false" src="'+dataSVG(portraitSVG(p))+'">'
function snapTile(p){
 if(p.triple)return '<div class="tile trio">'+p.triple.map(snapTile).join('')+'</div>'
 return '<div class="tile"><img src="'+bgSrc(p.bg)+'" alt="">'+portraitImg(p)+'</div>'
}
function burst(n=24){
 if(document.body.classList.contains('reduce'))return
 const layer=$('#confetti')
 for(let i=0;i<n;i++){
  const dot=document.createElement('b'),r=Math.random()
  dot.style.cssText='left:'+Math.random()*100+'%;background:'+['#fc576d','#f8b929','#19c0b6','#fffef1','#ff84a8'][i%5]+';animation-delay:'+r*.23+'s;--dx:'+(Math.random()-.5)*270+'px;--spin:'+(270+r*500)+'deg'
  layer.append(dot);setTimeout(()=>dot.remove(),2100)
 }
}
function rect(ctx,x,y,w,h,r,col){
 ctx.fillStyle=col;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()
}
async function paintPhoto(ctx,p,x,y,w,h){
 ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,18);ctx.clip()
 if(p.triple){
  ctx.fillStyle='#ffdb62';ctx.fillRect(x,y,w,h)
  await paintPhoto(ctx,p.triple[0],x,y,w/2-5,h*.432)
  await paintPhoto(ctx,p.triple[1],x+w/2+5,y,w/2-5,h*.432)
  await paintPhoto(ctx,p.triple[2],x,y+h*.432+10,w,h*.568-10)
 } else {
  const [bg,person]=await Promise.all([scenery(p.bg),imageOf(dataSVG(portraitSVG(p)))])
  const size=Math.max(w,h)
  ctx.drawImage(bg,x+(w-size)/2,y+(h-size)/2,size,size)
  ctx.drawImage(person,x+(w-h)/2,y,h,h)
 }
 ctx.restore()
}
async function postcard(p,run){
 await document.fonts.ready
 const c=document.createElement('canvas');c.width=1080;c.height=1350
 const ctx=c.getContext('2d'),dark='#163850',teal='#008889',pink='#e84662'
 function label(s,x,y,size,color,max,align='left',font='Zen'){
  ctx.font='900 '+size+'px '+font+', sans-serif';ctx.textAlign=align;ctx.fillStyle=color
  ctx.fillText(s,x,y,max)
 }
 ctx.fillStyle='#fff7e4';ctx.fillRect(0,0,1080,1350)
 for(let x=10;x<1080;x+=32)for(let y=12;y<1350;y+=32){ctx.fillStyle='#ffccac';ctx.beginPath();ctx.arc(x,y,2.2,0,Math.PI*2);ctx.fill()}
 rect(ctx,23,34,1034,1288,38,'#16465c')
 rect(ctx,23,23,1034,1288,38,'#fffefa')
 await paintPhoto(ctx,p,49,49,982,927)
 const caption=p.triple?t('triplet'):place(p.bg)
 ctx.font='900 32px Zen,sans-serif'
 const width=Math.min(794,ctx.measureText(caption).width+62)
 rect(ctx,76,82,width,62,31,'#12394ee8')
 label(caption,107,125,32,'white',width-62)
 label(t('title'),65,1057,50,pink,938,'left','Mochiy')
 label(t('rank'+run.rank),65,1140,49,dark,622)
 label(run.score+' pt',1013,1140,70,teal,308,'right')
 label(t('crab')+'  '+run.hits+'/8   '+(run.hits>=5?t('bonus')+'  '+run.bites+'/3   ':'')+'PERFECT  '+run.perfect,65,1204,35,dark,942)
 label('FUKUI    /    #ひゆかに    #坂川陽香',65,1270,31,teal,735)
 label('Tool48',1013,1270,36,teal,175,'right')
 return c
}
