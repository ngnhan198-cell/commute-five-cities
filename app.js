const $=s=>document.querySelector(s), stage=$('#stage'), stack=[],done={},sleep=t=>new Promise(r=>setTimeout(r,t))
let key,version=0,slide,rot,scale
function fit(){
 rot=document.documentElement.clientHeight>document.documentElement.clientWidth
 scale=Math.min((rot?document.documentElement.clientHeight:document.documentElement.clientWidth)/1366,(rot?document.documentElement.clientWidth:document.documentElement.clientHeight)/768)
 $('main').style.transform='translate(-50%,-50%) rotate('+(rot?90:0)+'deg) scale('+scale+')'
}
onresize=fit;fit()
function pos(e){let r=stage.getBoundingClientRect();return rot?[(e.clientY-r.top)/scale,(r.right-e.clientX)/scale]:[(e.clientX-r.left)/scale,(e.clientY-r.top)/scale]}
let start,lock=0
function gesture(dx,dy){
 if(closePlot||!slide)return
 if(key==='6-6'?dx < -42 && -dx>Math.abs(dy):Math.abs(dy)>42 && Math.abs(dy)>Math.abs(dx))slide()
}
stage.onpointerdown=e=>{start=pos(e)}
stage.onpointercancel=()=>start=null
stage.onpointerup=e=>{if(start){let [x,y]=pos(e);gesture(x-start[0],y-start[1])}start=null}
onwheel=e=>{
 const delta=key==='6-6'?Math.max(e.deltaY,e.deltaX):e.deltaY
 if(delta<=0)return
 const t=performance.now(),idle=t-lock>170
 lock=t
 if(!closePlot&&slide&&idle)slide()
}
let closePlot=null
onkeydown=e=>{if(e.key==='Escape'){if(closePlot)closePlot();else $('#back').click()}}
addEventListener('popstate',()=>closePlot?.(false))
$('#back').onclick=()=>go(stack.pop()||'1-1',true)
$('#home').onclick=()=>{stack.length=0;go('1-1',true)}
const profile={'1-3':[[0,5,6],8,10,[9],[2,3,4,7]],'2-1':[[0,5,11],7,10,[8,9],[2,3,4,6]],'3-1':[[0,8,10],12,7,[5,6,9],[2,3,4,11]],'5-1':[[0,7,12],9,11,[10],[2,3,4,5,6,8]]}
profile['6-1']=profile['2-1']
const scrolls={
'1-4':[[0],[7,10],[2,3],[4,5],[8,9]],'2-2':[[0],[9],[2,3],[4,5],[7,8]],'6-2':[[0],[9,10],[2,3],[4,5],[7,8]],
'1-6':[[1,2],[4,5],[6,7],[8,9]],'2-3':[[0],[2,3],[4,5],[6,7]],'2-4':[[0,3],[2,7],[8,9],[5,6]],'3-4':[[0,1],[3,4],[5,6],[7,8]],'5-2':[[0],[1,4],[2,5],[3,6]],'5-3':[[0,4],[2,5],[3,7],[1,6]],'5-4':[[0,1],[2,4],[6,7],[3,5]],'5-8':[[0],[5,6],[7,8]],'6-3':[[0],[1,3],[2,4]]}
scrolls['3-2']=scrolls['1-4']
const flow={'1-8':[[0],[3,4,5],10,[6,11,9,12],7,13],'2-6':[[0],[3,4,5],11,[6,12,9,13],7,10],'3-6':[[0,1],[4,5,6],10,[7,11,9,12],8,13],'5-5':[[0],[2,7,8],9,[3,10],1,null],'6-5':[[0],[2,3,9],4,[5,6,10,11],1,12]}
const charts={'1-7':[[1,2],[7,9],[8,12],3,13,[[10,11]]],'2-5':[[0],[7,9],[8,12],3,13,[[10,11]]],'3-5':[[0],[6,8],[7,11],3,12,[[9,10]]],'6-4':[[0],[5,7],[6,9],13,14,[[8,12],[10,11]]],'6-9':[[0],[1,3],[2,5],8,9,[[4,10],[6,7]]]}
const rent={'1-9':[[1],[3,5],[6,7],2,4],'2-7':[[0],[3,7],[5,8],2,4],'3-7':[[0],[2,4],[5,6],1,3],'5-6':[[0],[3,5],[6,7],2,4],'1-10':[[2,8],[],[4,9],3,10],'2-8':[[0,9],[],[3,7],2,8],'5-7':[[0,7],[],[3,4,5,6],1,8]}
const cancel=Symbol()
const skyLayers=new Set('1-2-0 1-3-0 1-8-0 1-11-0 1-12-0 1-13-0 1-14-0 1-15-6 1-16-0 1-17-0 1-18-0 1-19-0 1-20-0 2-1-0 3-1-0 3-6-0 3-6-1 4-1-0 4-2-0 4-3-0 4-4-0 5-1-0 5-5-0 6-1-0 6-5-0'.split(' '))
function layerURL(page,i){
 const layer=page+'-'+i
 return skyLayers.has(layer)?'sky.png':'assets/'+layer+'.png'+(page==='1-1'?'?intro=2':'')
}
const cache=new Map()
function warm(page){
 if(cache.has(page))return cache.get(page)
 const list=(D[page]||[]).map((_,i)=>{
 const a=new Image();a.decoding='async';a.src=layerURL(page,i);return a})
 const ready=Promise.all(list.map(a=>a.decode().catch(()=>{}))).then(()=>list)
 cache.set(page,ready)
 if(cache.size>6)cache.delete(cache.keys().next().value)
 return ready
}
let pending=0
async function go(id,back=false,skip=false){
 const token=++pending
 const [c,p]=id.split('-').map(Number),next=c+'-'+(p+1)
 const needs=[c===0?'4-1':id]
 if(c===0||id==='4-1')needs.push('1-9')
 if(profile[id])needs.push('3-1')
 if(id==='1-11'||id==='1-13'||id==='4-2'||id==='6-6')needs.push(next)
 const loads=needs.map(warm);await loads[0];if(token===pending)stage.removeAttribute('aria-busy')
 if(token!==pending)return
 if(closePlot)closePlot();if(!back&&key)stack.push(key)
 key=id;slide=null;start=null
 const old=stage.cloneNode(false)
 old.removeAttribute('id');old.className='previous';old.inert=true
 // Keep the previous background visible until the next decoded frame paints.
 const ground=stage.querySelector('img')
 if(ground){old.append(ground);stage.before(old)}
 stage.replaceChildren();$('nav').hidden=id==='1-1'
 run(id,++version,skip).catch(e=>{if(e!==cancel)console.error(e)})
 requestAnimationFrame(()=>requestAnimationFrame(()=>old.remove()))
 if(D[next]&&id!=='1-2')warm(next)
 const chartName=c===0?['','distance','separation','rail'][p]:flow[id]?c+'flow':charts[id]?c+(c!==6?'poi':p===4?'rent':'cost'):rent[id]?c+(rent[id][1].length?'rent':'cost'):id==='4-1'?'bubble':null
 if(chartName)for(const file of [chartName+'.html','echarts.js']){
  if(!document.head.querySelector('link[href="'+file+'"]')){
   const pre=document.createElement('link');pre.rel='prefetch';pre.href=file;document.head.append(pre)
  }
 }
 if(id==='1-2')for(const city in profile)warm(city)
 if(profile[id])warm(c+'-'+({1:9,2:7,3:7,5:6,6:6})[c])
 warm('4-1');if(id==='4-2')warm('4-4')
}
async function run(id,v,skip){
 const [c,p]=id.split('-').map(Number),next=c+'-'+(p+1),A=c===1?'1-4':c+'-2',B=c+'-'+({1:9,2:7,3:7,5:6,6:6})[c]
 const check=()=>{if(v!==version)throw cancel},wait=async ms=>{await sleep(ms);check()}
 function node(tag,b,cls=''){
 check();let e=document.createElement(tag);e.className=cls
 let {x,y,w,h}=Array.isArray(b)?{x:b[0],y:b[1],w:b[2],h:b[3]}:b
 e.style.cssText='left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px'
 stage.append(e);return e}
 function img(i,cls='',page=id,b=D[page][i]){
 const a=D[page][i],e=node('img',b,cls);const calendar=(page==='2-4'&&i===3)||(i===6&&['1-5','3-3','6-8'].includes(page))
 if(calendar&&page==='2-4')Object.assign(e.style,{left:'345px',top:'-16px',width:'157px',height:'157px'})
 e.src=calendar?'calendar.gif':layerURL(page,i);e.alt=a.txt
 for(let [x,y,w,h] of a.red)setTimeout(()=>{if(!e.isConnected)return
 let z=e.cloneNode();z.className='em';let l=x-a.x,t=y-a.y;z.style.clipPath='inset('+[t,a.w-l-w,a.h-t-h,l].map(n=>n+'px').join(' ')+')';z.style.transformOrigin=(l+w/2)+'px '+(t+h/2)+'px';stage.append(z);setTimeout(()=>z.remove(),800)},cls==='typingIntro'?880:cls==='type'?2000:480)
 return e}
 const show=(list,cl='pop',page=id)=>list.map(i=>img(i,cl,page))
 function hit(label,b,cb,visible=false){
 let e=node('button',b,visible?'btn':'hit');e.ariaLabel=label;if(visible)e.textContent=label
 e.onclick=()=>{if(v===version)cb()};return e}
 function click(label,...boxes){return new Promise(resolve=>{let buttons=boxes.map(b=>hit(label,b,()=>{buttons.forEach(e=>e.remove());resolve()}))})}
 let skipIdentity=false
 async function type(i){
 let {letters:L,x,y,w,h,rows}=D[id][i],e=img(i,'type')
 e.style.clipPath='inset(0 100% 0 0)'
 if(rows){
  const overlay=h>=450
  for(const [l,t,r,b] of rows){
   const steps=Math.max(1,Math.round((r-l)/(b-t+1)))
   for(let j=1;j<=steps;j++){
    const X=l+(r-l+2)*j/steps,Y=Math.max(0,t-2),bottom=b+2
    const edge=overlay?20:0,top=overlay?30:0
    e.style.clipPath='polygon('+edge+'px '+top+'px,calc(100% - '+edge+'px) '+top+'px,calc(100% - '+edge+'px) '+Y+'px,'+X+'px '+Y+'px,'+X+'px '+bottom+'px,'+edge+'px '+bottom+'px)'
    if(!skipIdentity)await wait(19)
   }
  }
  e.style.clipPath=overlay?'inset(30px 20px 22px)':'none';return
 }
 if(!e.complete)await e.decode().catch(()=>{});check();if(!L.length){e.className='write';return wait(680)}
 for(let j=0;j<L.length;j+=Math.ceil(L.length/65)){
 let [l,t,r,b]=L[j],Y=Math.max(0,t-y),X=r-x
 e.style.clipPath='polygon(0 0,100% 0,100% '+Y+'px,'+X+'px '+Y+'px,'+X+'px '+(b-y)+'px,0 '+(b-y)+'px)'
 await wait(L.length<16?76:28)}
 e.style.clipPath='none'}
 function ok(to=next,b=D['4-1'][3]){
  warm(to)
  const art=img(3,'pop','4-1',b)
  const trigger=hit('OK',[b.x-10,b.y-8,b.w+20,b.h+16],()=>{
   trigger.disabled=true;art.className='pressedOK';stage.setAttribute('aria-busy','true');go(to)
  })
  trigger.style.touchAction='none'
  trigger.addEventListener('pointerup',e=>{
   if(e.pointerType!=='mouse'&&!trigger.disabled&&start){
    const [x,y]=pos(e)
    if(Math.hypot(x-start[0],y-start[1])<32)trigger.click()
   }
  })
 }
 function finish(bit){
 done[c]=(done[c]||0)|bit
 let both=done[c]===3
 // The Beijing cost window extends to y=692 on the 768px stage.
 const button=hit(both?'解锁【全国视角】':bit===1?'查看【租房线】':'返回体验通勤线',[1098,id==='3-7'?702:690,246,54],()=>go(both?'0-1':bit===1?B:A),true)
 button.classList.add('routeEnd')}
 async function deposit(){
  const bank=D[id][3],slot=bank.x+bank.w*.5,top=bank.y+12
  const chute=node('div',[0,0,1366,top],'chute')
  const pieces=[[155,298,48,94],[243,327,62,101],[312,230,57,79],[233,171,52,80],[156,155,45,83],[305,112,74,71],[177,22,72,65]]
  await Promise.all(pieces.map(([x,y,w,h],j)=>{
   const coin=document.createElement('div')
   coin.className='coin'
   coin.style.cssText='width:'+w+'px;height:'+h+'px;left:'+(slot-w/2)+'px;top:'+(top-h/2)+'px;background-image:url('+layerURL(id,2)+');background-position:-'+x+'px -'+y+'px'
   chute.append(coin)
   const offset=(x+w/2-230)*.92
   return coin.animate([
    {transform:'translate('+offset+'px,-540px) scale(.95)',opacity:0},
    {transform:'translate('+offset*.85+'px,-460px) scale(.95)',opacity:1,offset:.23},
    {transform:'translate(0,-55px) scale(.7)',offset:.91},
    {transform:'translate(0,42px) scale(.62)'}
   ],{duration:970,delay:155*j,easing:'cubic-bezier(.38,0,.8,.7)',fill:'both'}).finished
  }))
  chute.remove()
 }
 async function steps(lists,left=false,road=null){
 for(let list of lists){
 let prompt=node('span',left?[630,700,106,56]:[574,695,218,62],left?'hint':'swipeHint')
 if(left)prompt.textContent='←'
 else prompt.innerHTML='<svg viewBox="0 0 48 64" aria-hidden="true"><path fill="#fff" stroke="#101832" stroke-width="3" d="M14 35V6H24V26H31V29H38V32H44V49H40V55H36V60H17V55H13V50H9V44H5V32H10Z"/></svg><span>向上滑动 ↑</span>'
 await new Promise(resolve=>{slide=resolve})
 check();slide=null;prompt.remove();if(road)road.style.clipPath='inset(0 0 '+(50-lists.indexOf(list)*25)+'% 0)';show(list,left?'left':'up');await wait(320)}}
 // Measure the straight inner edges, excluding the wider title and speech tail.
 function plotBox({x,y,w,h}){
  const left=Math.ceil(w*.011)+2,right=Math.ceil(w*.026)+2
  const top=Math.ceil(h*.105)+2,bottom=Math.ceil(h*.049)+2
  return {x:x+left,y:y+top,w:w-left-right,h:h-top-bottom}
 }
 async function embed(name,b,width=950,park=false){
 if(name.endsWith('poi'))width=1040
 const policy=name.startsWith('policy')
 const pane=node('div',b,policy?'plotPane policyPane':'plotPane');pane.hidden=park
 let f=document.createElement('iframe');pane.append(f);f.scrolling='no';f.style.visibility='hidden';f.title=name;let ratio=Math.max(width/b.w,1);f.style.width=b.w*ratio+'px';f.style.height=Math.floor(b.h*ratio)+'px';f.style.transform='scale('+1/ratio+')'
 await new Promise(r=>{f.onload=r;f.src=name+'.html'});check()
 f.style.visibility='visible';f.className='fade';const doc=f.contentDocument
 doc?.addEventListener('wheel',ev=>{if(slide)onwheel(ev)},{passive:true})
 let origin
 doc?.addEventListener('touchstart',e=>{origin=e.touches[0]},{passive:true})
 doc?.addEventListener('touchend',e=>{let t=e.changedTouches[0];if(origin&&t)gesture(t.clientX-origin.clientX,t.clientY-origin.clientY);origin=null},{passive:true})
 // Resize the live view without reloading its chart or resetting its selection.
 const tool=node('button',[b.x+b.w/2-83,policy?b.y-180:b.y-(name==='bubble'?63:52),166,38],'plotTool')
 tool.textContent='放大查看'
 const originalPane=pane.style.cssText,originalFrame=f.style.cssText,originalTool=tool.style.cssText
 let shade
 function restore(back=true){
  if(!shade)return
  shade.remove();shade=null;closePlot=null
  pane.classList.remove('largePlot')
  pane.style.cssText=originalPane;f.style.cssText=originalFrame
  tool.style.cssText=originalTool;tool.textContent='放大查看'
  document.querySelector('nav').inert=false
  tool.focus({preventScroll:true})
  if(back&&history.state?.plot)history.back()
 }
 tool.onclick=()=>{
  if(shade){restore();return}
  shade=node('div',[0,0,1366,768],'plotShade')
  shade.onclick=()=>restore()
  closePlot=restore
  document.querySelector('nav').inert=true
  pane.classList.add('largePlot')
  Object.assign(pane.style,{left:'23px',top:policy?'128px':'69px',width:'1320px',height:policy?'514px':'680px'})
  Object.assign(f.style,{width:'100%',height:'100%',transform:'none'})
  tool.textContent='← 返回原页'
  Object.assign(tool.style,{left:'1140px',top:'8px',width:'204px',height:'52px',zIndex:104})
  history.pushState({plot:true},'')
 }
 doc?.addEventListener('keydown',ev=>{if(ev.key==='Escape')restore()})
 pane.tool=tool;tool.hidden=park
 return pane}
 async function graph(n,m,name){
 const {x,y,w,h}=D[id][n];img(n,'pop')
 let hand=m===null?img(4,'hand','1-9',[x+w-70,y+h-75,84,110]):img(m,'hand')
 await click('查看图表',D[id][n],m===null?[x+w-80,y+h-90,110,140]:D[id][m]);hand.remove()
 const b=plotBox({x,y,w,h})
 let f=await embed(c+name,b)
 if(id==='3-7'){
 await wait(350);let sw=img(3,'hand');await click('切换生活成本图',D[id][3],D[id][n]);sw.remove();const prior=f;prior.tool.disabled=true;f=await embed('3cost',b);prior.tool.remove();prior.remove()}
 }
 function hidden(list){show(list);hit('查看隐藏剧情',D[id][list[0]],()=>go(next))}
 
 check()
 if(id==='1-1'){
 img(0);let fast=hit('直接显示全部',[0,0,1366,768],()=>go(id,true,true))
 img(1,skip?'':'pop');warm('1-2')
 if(skip)show([4,6,5],'')
 else{
  await wait(410)
  for(const i of [4,6,5]){
   const line=img(i,'typingIntro'),{txt}=D[id][i]
   const [first,second]=txt.trim().split(/\n+/)
   for(let row=0;row<2;row++){
    const count=(row?second:first).length
    for(let step=0;step<=count;step++){
     const cut=step/count*100
     line.style.clipPath=row?'polygon(0 0,100% 0,100% 50%,'+cut+'% 50%,'+cut+'% 100%,0 100%)':'inset(0 '+(100-cut)+'% 50% 0)'
     await wait(45)
    }
    await wait(135)
   }
   line.style.clipPath='none'
  }
 }
 img(2,'pop');img(3,'hand');fast.remove()
 hit('邮件',[915,530,230,165],()=>go(next))
 }else if(id==='1-2'){
 show([0,3],'');await type(5);show([1,4,6,7,8,9,10,11,12,13,14,2,15])
 stage.append($('#china').content.cloneNode(true))
 let tip=node('output',[0,0,180,40]);tip.hidden=true
 stage.querySelectorAll('[data-name]').forEach(e=>{e.onpointerenter=ev=>{let [x,y]=pos(ev);tip.style.left=x+'px';tip.style.top=y-48+'px';tip.hidden=false;tip.textContent=e.dataset.name};e.onpointerleave=()=>tip.hidden=true})
 for(let [label,x,y,to] of [['南京',230,533,next],['成都',85,439,'2-1'],['杭州',922,439,'5-1'],['上海',952,336,'6-1'],['北京',1003,230,'3-1'],['Start',1117,594,next]])hit(label,[x,y,230,78],()=>go(to))
 }else if(profile[id]){
 let [bg,t,g,body,choices]=profile[id];show(bg,'');await type(t);let glass=img(g,'hand')
 await click('放大镜',D[id][g]);glass.remove()
 const frame=c===3?img(5,'pop'):img(5,'pop','3-1',D[id][body[0]])
 let fastForward
 const skipped=new Promise(r=>fastForward=r)
 const skipButton=hit('直接显示全部',[0,0,1366,768],()=>{skipIdentity=true;fastForward()})
 skipButton.className='skipIdentity'
 await Promise.race([wait(390),skipped])
 for(let i of body)if(D[id][i].txt)await type(i)
 if(c!==3)frame.setAttribute('aria-hidden','true')
 if(!skipIdentity)await Promise.race([wait(130),skipped])
 skipButton.remove()
 if(skipIdentity)frame.className=''
 show(choices,skipIdentity?'':'pop');hit('A',[901,385,183,165],()=>go(A));hit('B',[1085,385,190,165],()=>go(B))
 }else if(scrolls[id]){
 let [bg,...groups]=scrolls[id];show(bg,'')
 let road
 if(groups.length===4){
 road=img(1);road.style.clipPath='inset(0 0 100% 0)';road.style.transition='clip-path .6s'
 await wait(70);road.style.clipPath='inset(0 0 75% 0)';show(groups.shift(),'fade')}
 await steps(groups,false,road)
 if(id==='5-4')hidden([10,11]);else if(id==='5-8')finish(2);else ok()
 }else if(['1-5','3-3','6-8'].includes(id)){
 img(c===1?1:0);img(3);show(c===6?[4,5,6]:[4,5]);await deposit();check();show(c===6?[9,10,8,11]:[6,8,9]);await wait(400);ok()
 }else if(charts[id]){
 let [bg,[box,t],body,n,m,rest]=charts[id];show(bg,'');img(box,'pop');await type(t);show(body);await wait(440);await graph(n,m,c===6?(p===4?'rent':'cost'):'poi');await steps(rest)
 if(id==='6-9')finish(2);else {if(c!==6)await steps([[]]);hidden(c===6?[3,4]:[4,5])}
 }else if(flow[id]){
 let [bg,head,t,body,n,m]=flow[id];show(bg,'');show(head,'big');await wait(820);await type(t);show(body,'fade');await wait(500);await graph(n,m,'flow');finish(1)
 }else if(rent[id]){
 let [bg,head,body,n,m]=rent[id];show(bg,'');if(head.length){img(head[0],'pop');await type(head[1])}
 show(body);await wait(460);await graph(n,m,head.length?'rent':'cost')
 if(['1-10','2-8','3-7'].includes(id))finish(2);else ok()
 }else if(id==='6-6'){
 img(0);img(2);await type(3);await steps([[4,5],[7,9]],true);await steps([[8,10]],true)
 let mouse=img(11,'hand');await click('翻面',D[id][11],D[id][8]);mouse.remove()
 for(let e of stage.querySelectorAll('img.left'))if(e.offsetLeft>880)e.remove()
 show([8,10],'flip','6-7');await wait(540);ok('6-8')
 }else if(c===0||id==='4-1'){
 img(0,'','4-1')
 const box=c?[102,43,1162,720]:[370,74,627,587]
 const [x,y,w,h]=box
 const frame=img(2,'pop','1-9',box)
 if(c)frame.style.clipPath='inset(0 0 0 0)'
 const b=plotBox({x,y,w,h})
 const cursor=c?[1135,542,84,110]:[931,566,75,89]
 let m=img(4,'hand','1-9',cursor);await click('显示图表',box,cursor);m.remove()
 if(c)await embed('bubble',b)
 if(c){ok('1-15',{x:1200,y:696,w:131,h:61});return}
 const files=['distance','separation','rail'],views=[],tabs=[]
 let selected=0,active=null
 async function selectMap(i){
  selected=i
  tabs.forEach((t,k)=>{t.setAttribute('aria-pressed',String(i===k));t.classList.toggle('loading',k===i)})
  views[i]??=embed(files[i],b,950,true)
  const view=await views[i]
  if(version!==v||i!==selected)return
  if(active){active.hidden=true;active.tool.hidden=true}
  active=view;view.hidden=false;view.tool.hidden=false
  view.querySelector('iframe').contentDocument?.defaultView.dispatchEvent(new Event('resize'))
  tabs[i].classList.remove('loading')
 }
 for(const [i,label] of ['通勤距离','职住分离度','轨道覆盖'].entries()){
  const tab=hit(label,[374+208*i,12,199,49],()=>selectMap(i).catch(e=>{if(e!==cancel)console.error(e)}),true)
  tab.className='mapTab';tabs.push(tab)
 }
 warm('1-11')
 await selectMap(0);check()
 ok('1-11')
 }else if(id==='1-11'||id==='1-13'){
 img(0);let groups=p===11?[[1,6],[3,7],[4,8],[5,9],[2,10]]:[[3,4],[5,6],[7,8]],left=groups.length
 for(let group of groups){
  const front=show(group),box=D[id][group[0]]
  const button=hit(D[id][group[1]].txt,box,async()=>{
   button.remove()
   const turn=(els,angles)=>Promise.all(els.map(e=>{
    e.style.transformOrigin=(box.x+box.w/2-e.offsetLeft)+'px '+(box.y+box.h/2-e.offsetTop)+'px'
    return e.animate(angles.map(a=>({transform:'perspective(1300px) rotateY('+a+'deg)'})),{duration:265,easing:angles[0]?'ease-out':'ease-in',fill:'forwards'}).finished
   }))
   await turn(front,[0,90]);if(v!==version)return
   front.forEach(e=>e.remove())
   let reverse
   if(p===11){
    const [frame,text]=group,b=D[next][frame]
    const panel=img(frame,'',next)
    const body=node('div',[b.x+30,b.y+62,b.w-60,b.h-80],'cardText')
    const line=document.createElement('span')
    line.textContent=D[next][text].txt.trim()
    body.append(line)
    let size=34
    do {body.style.fontSize=size--+'px'}while(size>20&&(line.scrollHeight>body.clientHeight||line.scrollWidth>body.clientWidth))
    reverse=[panel,body]
   }else reverse=show(group.map(i=>i-1),'',next)
   await turn(reverse,[-90,0])
   if(v===version&&!--left)ok(p===11?'1-13':'4-1')
  })
  await wait(240)
 }
 }else if(id==='1-15'){
 show([6,12],'');await type(14)
 for(let [j,i] of [16,15,17,18,19].entries()){show([7+j,i]);hit(D[id][i].txt,D[id][7+j],()=>go('1-'+(16+j)));await wait(260)}img(13,'hand')
 }else if(c===1&&p>=16){
 img(0);show([2,p<=17?10:9]);let mouse=img(3,'hand');await click('播放动画',D[id][3],D[id][2]);mouse.remove()
 await embed('policy'+p,{x:88,y:322,w:569,h:222},680);await wait(4600)
 img(p===16?5:4,'pop');await type(p<=17?9:8);let g=p===16?7:6,glass=img(g,'hand');await click('放大镜',D[id][g]);glass.remove();show(p===16?[6,8]:p===17?[5,8,11,12]:[5,10]);await wait(400);ok('4-2')
 }else if(id==='4-2'){
 show([0,1],'')
 let demo
 const outcomes=[]
 let count=0,ready=false,finishing=false
 async function complete(){
  if(!ready||count<2||finishing)return
  finishing=true
  img(38,'pop','4-3');img(39,'hand','4-3')
  let finished=false,requested=false
  hit('打开结尾邮件',[86,486,277,212],()=>{if(finished)go('4-4');else requested=true})
  for(const reveal of outcomes){
   if(v!==version)return
   if(reveal())await sleep(210)
  }
  await sleep(370)
  if(v!==version)return
  finished=true
  if(requested)go('4-4')
 }
 for(let [j,group] of [[2,16,32],[3,18,26],[5,6,25],[8,9,10],[17,37,33]].entries()){
  show(group)
  for(let [k,t,u] of [[19,31,29],[20,34,34],[14,29,27],[15,28,26],[7,24,22],[13,27,25],[11,30,28],[12,23,21],[21,35,35],[22,36,36]].slice(2*j,2*j+2)){
   img(k,'pop');const label=img(t,'pop')
   function reveal(){
    if(!label.isConnected)return false
    demo?.remove();button.remove();label.remove();img(u,'fade','4-3');return true
   }
   const button=hit(D[id][t].txt,D[id][k],()=>{if(reveal()){count++;complete()}})
   if(!demo)demo=img(39,'demoCursor','4-3',[353,255,49,76])
   outcomes.push(reveal)
  }
  await wait(350)
 }
 ready=true;complete()
 }else if(id==='4-4'){
  show([0,2,4],'')
  show([3,8],'fade');await wait(950)
  show([1,5],'fade');await wait(950)
  img(6,'pop');await wait(410)
  const cursor=img(9,'hand')
  await click('显示结语',D[id][9],D[id][6]);check()
  cursor.remove();img(7,'fade')
 }
}
const calendar=new Image();calendar.src='calendar.gif'
go('1-1')
