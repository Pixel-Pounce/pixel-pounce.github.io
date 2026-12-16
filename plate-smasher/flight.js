import {PerspectiveCamera, Vector3, Euler, Matrix4} from './vendor/three.core.js'

// Project the textured faces with Three.js and composite onto the existing 2D game.
const layer=document.createElement('canvas')
layer.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:10'
document.body.append(layer)
const g=layer.getContext('2d')
const camera=new PerspectiveCamera(48,1,1,3000)
const rotation=new Matrix4()
let lastBurst=-Infinity
let lastReward=-Infinity
const flying=[]
const reduced=document.getElementById('reduceFlight')
const counter=document.querySelector('#score .gem')
let width,height
let frameId

export function cancel(){
 cancelAnimationFrame(frameId)
 flying.length=0
 g.clearRect(0,0,layer.width,layer.height)
 lastReward=-Infinity
 for(const animation of counter.parentElement.parentElement.getAnimations({subtree:true}))animation.cancel()
}

function send(canvas,chip,reward,now,duration=1050){
 const rect=canvas.getBoundingClientRect()
 width=innerWidth
 height=innerHeight
 if(layer.width!==width || layer.height!==height){
  layer.width=width
  layer.height=height
 }
 camera.aspect=width/height
 camera.position.z=height/(2*Math.tan(camera.fov*Math.PI/360))
 camera.updateProjectionMatrix()
 camera.updateMatrixWorld()
 const scale=rect.width/900
 const x=rect.left+chip.x*scale
 const y=rect.top+chip.y*scale
 const target=counter.getBoundingClientRect()
 const endX=reward?target.left+target.width/2:(Math.random()<.5?-180:width+180)
 const endY=reward?target.top+target.height/2:height*(.15+.7*Math.random())
 if(!flying.length)frameId=requestAnimationFrame(frame)
 flying.push({chip,reward,now,scale,x,y,endX,endY,duration})
}

export function launch(canvas,pieces,x,y,now){
 if(reduced.checked || now-lastBurst<4500)return
 if(lastBurst!==-Infinity && Math.random()>.2)return
 lastBurst=now
 const distance=p=>Math.hypot(p.x-x,p.y-y)
 const nearby=pieces.filter(p=>Math.hypot(p.x-450,p.y-455)<245 && p.pad>27)
  .sort((a,b)=>distance(a)-distance(b))
 for(const chip of nearby.slice(0,Math.random()<.4?2:1))send(canvas,chip,null,now)
}

export function collect(canvas,pieces,amount,duration){
 const now=performance.now()
 if(now-lastReward<280)return
 lastReward=now
 if(reduced.checked){
  document.getElementById('score').animate([{backgroundColor:'#ffda64'},{}],350)
  return
 }
 const choices=pieces.filter(p=>Math.hypot(p.x-450,p.y-455)<145 && p.pad>25)
 const chip=choices[Math.floor(Math.random()*choices.length)] || pieces[0]
 send(canvas,chip,amount,now,Math.max(280,duration))
}

function frame(time){
 g.clearRect(0,0,width,height)
 for(let i=flying.length-1;i>=0;i--){
   const {chip,reward,now,scale,x,y,endX,endY,duration}=flying[i]
   const t=Math.max(0,(time-now)/duration)
   if(t>=1){
    flying.splice(i,1)
    if(reward)counter.animate([{transform:'scale(1.9)'},{transform:'scale(1)'}],250)
    continue
   }
   const arc=Math.sin(Math.PI*t)
   const travel=reward?t*t:t**4
   const screenX=x+(endX-x)*travel+arc*65
   const screenY=y+(endY-y)*travel-arc*85
   // Approach the camera before banking back into the shard counter.
   const depth=reward?.81*arc:.93*Math.sin(t*Math.PI/2)
   const center=new Vector3((screenX-width/2)*(1-depth),(height/2-screenY)*(1-depth),camera.position.z*depth)
   rotation.makeRotationFromEuler(new Euler(1.1*Math.sin(t*6.28),t*6.28,t*3))
   g.save()
   g.shadowColor=reward?'#ffb211':'#13243a99'
   g.shadowBlur=reward?20:10
   function project(u,v,z){
    const point=new Vector3(u*scale,-v*scale,z*scale).applyMatrix4(rotation).add(center).project(camera)
    return [(point.x+1)*width/2,(1-point.y)*height/2]
   }
   const face=z=>chip.polygon.map(([u,v])=>project(u,v,z))
   const front=face(4),back=face(-4)
   const normal=new Vector3(0,0,1).applyMatrix4(rotation)
   const glazed=normal.dot(camera.position.clone().sub(center))>0
   function path(points){
    g.beginPath()
    for(const [px,py] of points)g.lineTo(px,py)
    g.closePath()
   }
   for(let j=0;j<front.length;j++){
    const k=(j+1)%front.length
    path([front[j],front[k],back[k],back[j]])
    g.fillStyle=j%2?'#bd996d':'#dfc59d'
    g.fill()
   }
   path(glazed?front:back)
   g.fillStyle=glazed?'#fff9e6':'#ded3bf'
   g.fill()
   if(glazed){
    g.save()
    g.clip()
    const [cx,cy]=project(0,0,4)
    const [ux,uy]=project(1,0,4)
    const [vx,vy]=project(0,1,4)
    g.transform(ux-cx,uy-cy,vx-cx,vy-cy,cx,cy)
    g.drawImage(chip.sprite,-chip.pad,-chip.pad)
    g.restore()
   }
   g.fillStyle='rgba(39,26,12,'+(.32*(1-Math.abs(normal.z)))+')'
   g.fill()
   g.strokeStyle='#825d3e88'
   g.stroke()
   g.restore()
   if(reward){
    g.font='bold 26px Georgia'
    g.textAlign='center'
    g.lineWidth=5
    g.strokeStyle='#112f60'
    g.fillStyle='#ffde78'
    g.strokeText('+'+reward,screenX,screenY-24-55*arc)
    g.fillText('+'+reward,screenX,screenY-24-55*arc)
   }
 }
 if(flying.length)frameId=requestAnimationFrame(frame)
}




