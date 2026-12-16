const $=id=>document.getElementById(id)
const goods=[
 ['👆','Cursor','One finger. No remorse.',10,'Smashes 1 ms after repair · extra cursors split the delay'],
 ['🧑‍🔧','Repair specialist','Has a degree in putting things back.',25,'+50% base repair speed'],
 ['🧾','Plate insurance','They still think it’s an accident.',100,'+15 shards per repair'],
 ['🐈','Countertop cat','Gravity’s most loyal employee.',1000,'+200 shards per repair'],
 ['🦑','Glue squid','Eight brushes, two lunch breaks.',10000,'+2,500 shards per repair'],
 ['🏭','Faulty china factory','Quality control has been promoted to sales.',1e5,'+30K shards per repair'],
 ['🚚','Pothole express','Every delivery arrives pre-shattered.',1e6,'+350K shards per repair'],
 ['🌙','Lunar dinner service','One small chip for mankind.',1e7,'+4M shards per repair'],
 ['🪐','Saturn’s saucers','Turns out the rings were dishwasher safe.',1e8,'+45M shards per repair'],
 ['🌀','The dish dimension','Somewhere, another you just dropped a plate.',1e9,'+500M shards per repair'],
 ['🕯️','Crockery cult','The saucer foretold your arrival.',1e10,'+6B shards per repair'],
 ['🌋','Kiln of the damned','Fired at the temperature of regret.',1e11,'+70B shards per repair'],
 ['😈','The Unbreakable Plate','It breaks. The demons just fix it before you notice.',1e12,'Demon specialists · 1 ps repairs'],
 ['🧤','Silk gloves','Cursors learn to double-click.',60,'2× cursor speed'],
 ['🧪','Forbidden glue','Please keep the lid on.',500,'2× specialist speed'],
 ['🔬','Shard microscope','Count the crumbs, too.',5,'+1 shard per click per level'],
 ['⚡','Static fingers','Powered by carpet friction.',5e6,'5× cursor speed'],
 ['🧲','Ceramic magnets','Physics has filed a complaint.',5e8,'5× specialist speed']
]
const yields=[0,0,15,200,2500,30000,350000,4e6,45e6,5e8,6e9,7e10]

const fmt=n=>new Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:2}).format(n)
let money,total,owned,upgrades,progress,cursorTimer,notice
const speed=()=> (1+owned[1]*.5*(owned[14]?2:1)*(owned[17]?5:1))/2
const cursorDelay=()=>1/(owned[0]*(owned[13]?2:1)*(owned[16]?5:1))
let nextCursor=0, tappingCursor=-1, tapTime=-Infinity
function cursorAngle(index,time){
 return .42+index*2*Math.PI/owned[0]+time*.00017
}
function drawCursors(){
 const now=performance.now()
 const size=Math.min(1,32/owned[0])
 for(let i=0;i<owned[0];i++){
  const tap=i===tappingCursor ? Math.max(0,1-(now-tapTime)/230) : 0
  const angle=cursorAngle(i,tap?tapTime:now)
  const hover=336+9*Math.sin(now*.004+i*2)
  const radius=hover+(273-hover)*tap*tap
  ctx.save()
  ctx.translate(450+radius*Math.cos(angle),455+radius*Math.sin(angle))
  ctx.rotate(angle)
  ctx.scale(size,size)
  ctx.lineJoin='round'
  ctx.beginPath()
  ctx.moveTo(0,0)
  ctx.lineTo(53,-26)
  ctx.lineTo(45,-9)
  ctx.lineTo(74,-9)
  ctx.lineTo(74,9)
  ctx.lineTo(45,9)
  ctx.lineTo(53,26)
  ctx.closePath()
  ctx.shadowColor='#08193599'
  ctx.shadowBlur=7
  ctx.shadowOffsetY=5
  ctx.strokeStyle='#102e63'
  ctx.lineWidth=7
  ctx.stroke()
  ctx.shadowColor='transparent'
  ctx.fillStyle=tap?'#ffc34c':'#fffdf1'
  ctx.fill()
  ctx.fillStyle='#194e9e'
  ctx.beginPath()
  ctx.arc(34,0,5,0,Math.PI*2)
  ctx.fill()
  ctx.restore()
 }
}
function queueCursor(){
 clearTimeout(cursorTimer)
 if(!owned[0] || progress<1 || document.hidden)return
 cursorTimer=setTimeout(()=>{
  if(progress!==1)return
  tappingCursor=nextCursor
  nextCursor=(nextCursor+1)%owned[0]
  tapTime=performance.now()
  const angle=cursorAngle(tappingCursor,tapTime)
  smashAt(450+273*Math.cos(angle),455+273*Math.sin(angle))
 },cursorDelay())
}
const payout=()=>yields.reduce((sum,value,i)=>sum+value*owned[i],1+owned[15])
const repairMs=()=>owned[12]?1e-9:1000/speed()
const cycleMs=()=>repairMs()+cursorDelay()
function productionSnapshot(){
 if(!owned[0])return null
 return {cycle:cycleMs(),repair:repairMs(),shards:payout()}
}
function alertPlayer(msg){
 $('toast').textContent=msg
 $('toast').style.opacity=1
 clearTimeout(notice)
 notice=setTimeout(()=>$('toast').style.opacity=0,850)
}
function renderShop(){
 $('crew').classList.toggle('active',!upgrades)
 $('boost').classList.toggle('active',upgrades)
 $('shop').replaceChildren()
 goods.forEach(([icon,name,copy,base,effect],i)=>{
  if((i>=13)!==upgrades)return
  const cost=Math.ceil(base*(i===15?2:1.18)**owned[i])
  const done=i>=12&&i!==15&&owned[i]
  const card=document.createElement('button')
  card.className='item'
  if(i===1&&owned[12]){icon='😈';name='Demon specialist';effect='Repairs in 1 picosecond'}
  card.innerHTML='<span class=icon>'+icon+'</span><div class=desc><h3>'+name+(i===15?' · Lv '+owned[i]:i<12?' × '+owned[i]:'')+'</h3><p>'+copy+'</p><small>'+effect+'</small></div><span class=price>'+(done?'Owned':'<b class=gem></b>'+fmt(cost))+'</span>'
  card.dataset.cost=done?0:cost
  card.onclick=()=>{
   if(done)return
   if([12,14,17].includes(i)&&!owned[1])return alertPlayer('Hire a repair specialist first')
   if(i===12&&total<1e12)return alertPlayer('Unlocks at 1T lifetime shards')
   if(money<cost)return alertPlayer('Need '+fmt(cost-money)+' more shards')
   money-=cost
   owned[i]++
   saveGame()
   if(i===0 || i===13 || i===16)queueCursor()
   if(i===12){document.body.classList.add('hell');paint();alertPlayer('The demons clock in.')}
   renderShop()
   update()
  }
  $('shop').append(card)
 })
}
const saveKey='plate-smasher.v1'
let lastSave=null
function readSave(){
 try{
  lastSave=localStorage.getItem(saveKey)
  if(!lastSave)return null
  const saved=JSON.parse(lastSave)
  if(Number.isFinite(saved.money)&&Number.isFinite(saved.total)&&Array.isArray(saved.owned))return saved
 }catch{
  $('lifetime').title='Could not load the saved game'
 }
 return null
}
function saveGame(){
 try{
  // Another tab may have made a purchase since this one was last active.
  if(localStorage.getItem(saveKey)!==lastSave){
   startGame(readSave())
   return
  }
  const data=JSON.stringify({
   money,total,owned,reduced:$('reduceFlight').checked,
   savedAt:Date.now(),progress,pendingReward,production:productionSnapshot()
  })
  localStorage.setItem(saveKey,data)
  lastSave=data
  return true
 }catch{
  alertPlayer('Browser save unavailable')
 }
}
function startGame(saved,resume=false){
 pendingReward=0
 flight?.cancel()
 nextCursor=0
 tappingCursor=-1
 clearTimeout(cursorTimer)
 money=saved?.money??0
 total=saved?.total??0
 owned=goods.map((_,index)=>saved?.owned[index]??0)
 $('reduceFlight').checked=Boolean(saved?.reduced)
 upgrades=false
 progress=1
 if(resume && owned[0] && saved?.savedAt){
  // Use the rate at closing time even if a later update changes shop balance.
  const {cycle,repair,shards}=saved.production??productionSnapshot()
  const away=Math.max(0,Date.now()-saved.savedAt)
  let remaining=away
  let earned=0
  // Finish the saved repair first, including zero-reward interruptions.
  if(saved.progress<1){
   const left=(1-saved.progress)*repair
   if(remaining<left){
    progress=saved.progress+remaining/repair
    pendingReward=saved.pendingReward
   }else{
    earned=saved.pendingReward
   }
   remaining=Math.max(0,remaining-left)
  }
  const cycles=Math.floor(remaining/cycle)
  earned+=cycles*shards
  const partial=remaining-cycles*cycle-(cycle-repair)
  if(partial>0){
   progress=Math.min(1,partial/repair)
   pendingReward=shards
  }
  money+=earned
  total+=earned
  if(saveGame() && earned>0){
   $('offlineAmount').textContent='+'+earned.toLocaleString('en-GB')+(earned===1?' shard':' shards')
   const seconds=Math.floor(away/1000)
   const duration=seconds>=3600?Math.floor(seconds/3600)+'h '+Math.floor(seconds%3600/60)+'m':
    seconds>=60?Math.floor(seconds/60)+'m '+seconds%60+'s':seconds+'s'
   $('offlineTime').textContent='Time away · '+(seconds?duration:'less than a second')
   $('offlineRate').textContent='Saved production · '+fmt(1000*shards/cycle)+' shards/sec'
   if(!$('welcome').open)$('welcome').showModal()
  }
 }
 document.body.classList.toggle('hell',Boolean(owned[12]))
 $('toast').style.opacity=0
 renderShop()
 $('shop').scrollTop=0
 paint()
 update()
 queueCursor()
}
$('reset').onclick=()=>{
 if(confirm('Restart from zero and lose all shards and purchases?')){
  startGame()
  saveGame()
 }
}
$('reduceFlight').onchange=saveGame
window.addEventListener('storage',event=>{
 if(!document.hidden&&event.key===saveKey&&event.newValue!==lastSave)startGame(readSave())
})
$('help').onclick=()=>$('help').parentElement.closest('body').querySelector('dialog').showModal()
$('crew').onclick=()=>{upgrades=false;renderShop();$('shop').scrollTop=0}
$('boost').onclick=()=>{upgrades=true;renderShop();$('shop').scrollTop=0}
let flight, pendingReward=0
import('./flight.js').then(module=>{flight=module})
let impactX=450,impactY=455,impactTime=0
function smashAt(x,y){
 impactX=x
 impactY=y
 impactTime=performance.now()
 pendingReward=progress===1?payout():0
 if(pendingReward){
  flight?.launch(ctx.canvas,fragments,x,y,impactTime)
  flight?.collect(ctx.canvas,fragments,fmt(pendingReward),owned[12]?280:Math.min(900,850/speed()))
 }else{
  flight?.cancel()
 }
 clearTimeout(cursorTimer)
 progress=0
}
$('smash').onclick=event=>{
 const bounds=ctx.canvas.getBoundingClientRect()
 const x=event.detail ? (event.clientX-bounds.left)*900/bounds.width : 450
 const y=event.detail ? (event.clientY-bounds.top)*900/bounds.height : 455
 if(progress===1 && Math.hypot(x-450,y-455)>305)return
 if(progress<1)alertPlayer('Too soon! +0 shards')
 smashAt(x,y)
 update()
}
const ctx=document.querySelector('canvas').getContext('2d')
const plate=document.createElement('canvas')
plate.width=plate.height=900
const pen=plate.getContext('2d')
pen.translate(450,450)
function oval(x,y,w,h,color,angle=0){
 pen.beginPath()
 pen.ellipse(x,y,w,h,angle,0,Math.PI*2)
 pen.fillStyle=color
 pen.fill()
}
function paint(){
 const blue=owned[12]?'#a32736':'#194e9e'
 const gold='#edac38'
 function glaze(r,colors){
  const g=pen.createLinearGradient(-r,-r,r,r)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
  oval(0,0,r,r,g)
 }
 oval(0,9,300,300,'#473322')
 glaze(300,['#fff','#faf4dc','#979daa'])
 oval(0,0,292,292,blue)
 glaze(282,['#fffdf2','#fffaeb','#d5dcdd'])
 for(let i=0;i<32;i++){
  pen.rotate(Math.PI/16)
  oval(0,-251,7,19,blue)
  oval(13,-252,5,13,blue,.62)
  oval(-13,-252,5,13,blue,-.62)
  oval(24,-265,4,4,gold)
 }
 oval(0,0,226,226,blue)
 glaze(221,['#aebacc','#fdf7df','#fff'])
 oval(0,0,193,193,blue)
 glaze(190,['#e7e6df','#fffdf2','#fffae8'])
 for(let i=0;i<8;i++){
  pen.rotate(Math.PI/4)
  oval(0,-112,18,52,blue)
  oval(0,-122,6,25,'#5586b6')
  oval(28,-99,10,31,blue,.7)
  oval(-28,-99,10,31,blue,-.7)
  oval(60,-145,7,7,gold)
  oval(0,-48,16,32,gold)
 }
 oval(0,0,32,32,blue)
 oval(0,0,21,21,gold)
 fragments=fracturePlate()
 draw()
}

let fragments=[]
function fracturePlate(){
 // Clip each cell along the perpendicular bisectors of nearby impact points.
 const points=Array.from({length:360},()=>{
  const angle=Math.random()*Math.PI*2
  const radius=297*Math.sqrt(Math.random())
  return {x:450+radius*Math.cos(angle),y:455+radius*Math.sin(angle)}
 })
 return points.map(({x,y})=>{
  let polygon=[[-320,-320],[320,-320],[320,320],[-320,320]]
  for(const other of points){
   const dx=other.x-x, dy=other.y-y
   const limit=(dx*dx+dy*dy)/2
   if(!limit)continue
   const distance=([u,v])=>u*dx+v*dy-limit
   if(!polygon.some(point=>distance(point)>0))continue
   const clipped=[]
   let previous=polygon.at(-1)
   for(const point of polygon){
    const a=distance(previous), b=distance(point)
    if((a>0)!==(b>0)){
     const t=a/(a-b)
     clipped.push(previous.map((value,i)=>value+t*(point[i]-value)))
    }
    if(b<=0)clipped.push(point)
    previous=point
   }
   polygon=clipped
  }
  // Cache just the painted portion of each chip for fast animation.
  const sprite=document.createElement('canvas')
  const pad=Math.ceil(Math.min(85,Math.max(...polygon.flat().map(Math.abs))))+2
  sprite.width=sprite.height=2*pad
  const brush=sprite.getContext('2d')
  brush.translate(pad,pad)
  brush.beginPath()
  for(const [u,v] of polygon)brush.lineTo(u,v)
  brush.closePath()
  brush.clip()
  brush.drawImage(plate,-x,-y)
  brush.globalCompositeOperation='source-atop'
  brush.strokeStyle='#73532ebb'
  brush.lineWidth=3
  brush.stroke()
  return {sprite,pad,x,y,polygon,spin:Math.random()*3-1.5,drift:Math.random()-.5,delay:Math.random()*.35}
 })
}
function draw(){
 drawPlate()
 if(owned[0])drawCursors()
}
function drawPlate(){
 ctx.clearRect(0,0,900,900)
 if(progress===1){ctx.drawImage(plate,0,0);return}
 const elapsed=performance.now()-impactTime
 const burst=Math.min(1,elapsed/105+progress*2)
 const outward=1-(1-burst)**3
 for(const chip of fragments){

  const {x,y,pad,sprite,spin,drift,delay}=chip
  const remaining=Math.min(1,(1-progress)/(1-delay))
  const gap=outward*remaining*remaining*(3-2*remaining)
  const dx=x-impactX,dy=y-impactY
  const distance=Math.max(1,Math.hypot(dx,dy))
  const travel=gap*(100+drift*80+80*Math.exp(-distance/95))
  ctx.save()
  ctx.translate(x+dx/distance*travel,y+dy/distance*travel)
  ctx.rotate(spin*gap)
  ctx.scale(1-.1*gap,1-.23*gap)
  ctx.drawImage(sprite,-pad,-pad)
  ctx.restore()
 }
}
function update(){
 $('staff').textContent=owned[1]+(owned[12]?' demon':'')+' specialist'+(owned[1]===1?'':'s')
 $('balance').textContent=fmt(money)
 $('lifetime').textContent=fmt(total)+' lifetime shards'
 $('rate').textContent='+'+fmt(payout())+' per click  ·  '+fmt(1000*payout()/cycleMs())+'/sec auto'
 $('repair').textContent=(owned[12]?'1 ps':(1/speed()).toFixed(2)+' s')+' repair'
 $('message').textContent=progress===1?'Click to smash!':'Mending… '+Math.floor(progress*100)+'%'
 $('bar').style.width=progress*100+'%'
 for(const card of $('shop').children)card.lastChild.classList.toggle('poor',money<Number(card.dataset.cost))
 draw()
}
let paused=document.hidden
startGame(readSave(),!paused)
let last=performance.now()
function pauseWorkshop(){
 if(paused)return
 paused=true
 clearTimeout(cursorTimer)
 saveGame()
}
function resumeWorkshop(){
 if(!paused || document.hidden)return
 paused=false
 last=performance.now()
 startGame(readSave(),true)
}
document.addEventListener('visibilitychange',()=>document.hidden?pauseWorkshop():resumeWorkshop())
window.addEventListener('pagehide',pauseWorkshop)
window.addEventListener('pageshow',resumeWorkshop)
function tick(now){
 const dt=Math.min(.1,(now-last)/1000)
 last=now

 if(!paused && progress<1){
  progress=owned[12]?1:Math.min(1,progress+dt*speed())
  if(progress===1){

   money+=pendingReward
   total+=pendingReward
   if(pendingReward)saveGame()
   pendingReward=0
   queueCursor()

  }
  update()
 }
 requestAnimationFrame(tick)
}
requestAnimationFrame(tick)





// Paint the ceramic trim at double resolution so the petals stay sharp.
function ceramicTrim(){
 const tile=document.createElement('canvas')
 tile.width=tile.height=144
 const brush=tile.getContext('2d')
 brush.translate(72,72)
 function petal(x,y,width,height,color,angle=0){
  brush.beginPath()
  brush.ellipse(x,y,width,height,angle,0,Math.PI*2)
  brush.fillStyle=color
  brush.fill()
 }
 const cobalt='#184993'
 for(let i=0;i<8;i++){
  brush.rotate(Math.PI/4)
  petal(0,-42,10,25,cobalt)
  petal(0,-46,4,14,'#76a0cd')
  petal(14,-37,5,14,cobalt,.72)
  petal(-14,-37,5,14,cobalt,-.72)
  petal(22,-54,3,3,'#c98523')
  petal(0,-15,6,13,'#e7a737')
 }
 petal(0,0,11,11,cobalt)
 petal(0,0,6,6,'#fffaf0')
 const root=document.documentElement.style
 root.setProperty('--flower','url('+tile.toDataURL()+')')
 const band=document.createElement('canvas')
 band.width=240
 band.height=72
 const line=band.getContext('2d')
 line.drawImage(tile,84,0,72,72)
 for(const side of [1,-1]){
  line.save()
  line.translate(120,36)
  line.scale(side,1)
  line.strokeStyle=cobalt
  line.lineWidth=3
  line.beginPath()
  line.moveTo(36,0)
  line.bezierCurveTo(66,29,85,-25,120,0)
  line.stroke()
  for(const [x,y,a] of [[52,-9,-.6],[75,12,-.5],[93,-18,.48],[103,8,.64]]){
   line.beginPath()
   line.ellipse(x,y,14,5,a,0,Math.PI*2)
   line.fillStyle=cobalt
   line.fill()
  }
  line.restore()
 }
 root.setProperty('--vine','url('+band.toDataURL()+')')
}
ceramicTrim()




