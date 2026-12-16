import * as T from 'three'
import {ring,branches,arcs,polar,placements,seats,tables,desks,type Point} from './layout'

type Pen=CanvasRenderingContext2D
const tau=2*Math.PI
export function paint(w:number,h:number,draw:(c:Pen)=>void){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h
 draw(cv.getContext('2d')!)
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 return t
}
function gradient(c:Pen,x:number,y:number,w:number,h:number,tint:string){
 c.save();c.translate(x,y);c.scale(w,h)
 const g=c.createRadialGradient(0,0,0,0,0,1)
 g.addColorStop(0,tint);g.addColorStop(1,tint.slice(0,7)+'00')
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
function noise(c:Pen,n:number){
 let seed=711
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<n;i++){
  c.fillStyle=i%2?'#fff4c411':'#140b181c'
  c.fillRect(random()*c.canvas.width,random()*c.canvas.height,random()*5,1)
 }
}
function lotus(c:Pen,x:number,y:number,r:number,n=8){
 c.save();c.translate(x,y);c.scale(r,r);c.lineWidth=.035
 for(let i=0;i<n;i++){
  c.rotate(tau/n);c.beginPath();c.moveTo(0,0)
  c.bezierCurveTo(-.44,-.54,-.08,-.78,0,-1)
  c.bezierCurveTo(.08,-.78,.44,-.54,0,0)
  c.fill();c.stroke()
 }
 c.beginPath();c.arc(0,0,.16,0,tau);c.fillStyle='#efc474';c.fill();c.restore()
}
export function medallion(){
 return paint(1536,1536,c=>{
  c.translate(768,768);c.strokeStyle='#efbb65'
  const colors=['#21394a','#8f2d2d','#245052','#9b4330','#151e30']
  for(const [r,n,size,j] of [[766,80,24,0],[703,48,39,1],[606,40,42,2],[500,32,44,0],[389,24,42,3],[280,16,42,4],[170,8,39,2]]){
   c.fillStyle=colors[j];c.lineWidth=6;c.beginPath();c.arc(0,0,r,0,tau);c.fill();c.stroke()
   c.lineWidth=2;c.beginPath();c.arc(0,0,r-10,0,tau);c.stroke()
   for(let i=0;i<n;i++){
    c.rotate(tau/n);c.fillStyle=colors[(j+1+i%2)%5]
    lotus(c,0,-r+size+9,size,i%2?6:8)
   }
  }
  c.fillStyle='#962c24';lotus(c,0,0,97,12)
 })
}
export function textile(){
 return paint(1024,128,c=>{
  c.fillStyle='#772426';c.fillRect(0,0,1024,128)
  c.fillStyle='#173746';c.fillRect(0,10,1024,108);c.strokeStyle='#edb663';c.lineWidth=3
  for(let i=0;i<8;i++){
   c.save();c.translate(64+i*128,64);c.rotate(Math.PI/4)
   c.fillStyle='#8f2d2d';c.fillRect(-39,-39,78,78);c.strokeRect(-39,-39,78,78)
   c.fillStyle='#21515a';lotus(c,0,0,36);lotus(c,46,46,21,6);c.restore()
  }
  noise(c,12000)
 })
}
export function wall(){
 return paint(1024,512,c=>{
  c.fillStyle='#cbbca2';c.fillRect(0,0,1024,512)
  for(let x=0;x<1024;x+=128){
   c.fillStyle='#9f8a715b';c.fillRect(x,0,3,512)
   c.fillStyle='#fff5dd91';c.fillRect(x+3,0,1,512)
   gradient(c,x+64,40,130,412,'#fbecd17c')
   gradient(c,x+64,512,135,120,'#ebc28552')
  }
  noise(c,14000)
 })
}
export function floor(){
 return paint(2048,2048,c=>{
  c.fillStyle='#bdac94';c.fillRect(0,0,2048,2048)
  noise(c,52000)
  c.translate(1024,896);c.scale(48,48)
  for(let i=-21;i<24;i+=1.5){
   c.lineWidth=.019;c.strokeStyle='#725d433b'
   c.beginPath();c.moveTo(i,-18);c.lineTo(i,25);c.moveTo(-21,i);c.lineTo(21,i);c.stroke()
   c.lineWidth=.009;c.strokeStyle='#ffe0b688';c.stroke()
  }
  for(const arc of arcs)for(let i=-8;i<=8;i++){
   const [x,z]=polar(arc,arc.span*i/8,.32)
   gradient(c,x,z,1.8,2,'#ffa14967')
  }
  for(const s of [-1,1])for(let i=-18;i<=18;i+=2){
   gradient(c,i,s*13.6,2.5,2,'#fff0cf73')
   gradient(c,s*19.6,i,2,2.8,'#ed914961')
  }
  for(const {x,z} of placements){
   gradient(c,x,z+1,2.3,2.6,'#fff6df70')
   gradient(c,x,z,1.9,.65,'#75594142')
  }
  for(const [x,z] of [...tables,...desks,...seats])gradient(c,x,z,2,1.26,'#6351444d')
  gradient(c,0,14,4,5,'#fff0bb7d')
  gradient(c,0,0,7,7,'#fff1bc7a')
  c.lineCap=c.lineJoin='round'
  const line=(points:Point[])=>{c.beginPath();for(const p of points)c.lineTo(...p);c.stroke()}
  for(const [w,color] of [[.55,'#fb9b2820'],[.28,'#ffa63850'],[.12,'#ffc96388'],[.062,'#fff4c1']] as const){
   c.lineWidth=w;c.strokeStyle=color;c.beginPath();c.arc(0,0,ring,0,tau);c.stroke()
   c.lineWidth=w*.65;branches.forEach(line)
  }
  c.lineWidth=.085;c.strokeStyle='#fff1bb'
  for(let i=0;i<8;i++){
   c.rotate(tau/8);line([[ring-.23,.2],[ring,-.24],[ring+.23,.2]])
  }
  c.fillStyle='#562f28';lotus(c,0,16,1.45)
 })
}
// A contemporary ink landscape for the projection screen, drawn in cylindrical UV space.
export function mountains(){
 return paint(2048,512,c=>{
  const sky=c.createLinearGradient(0,0,0,512)
  for(const [i,color] of ['#253354','#788abc','#ffe1ac','#d1794b'].entries())sky.addColorStop(i/3,color)
  c.fillStyle=sky;c.fillRect(0,0,2048,512)
  gradient(c,1024,195,470,270,'#ffe08ccc')
  for(let j=0;j<6;j++){
   c.beginPath();c.moveTo(0,512)
   for(let x=0;x<=2048;x+=3){
    const y=166+60*j+52*Math.sin(x*.012+j*4)+24*Math.sin(x*.027+j)+11*Math.sin(x*.073)+6*Math.cos(x*.22+j)
    c.lineTo(x,y)
   }
   c.lineTo(2048,512);c.fillStyle=['#ead5bd','#a58782','#826c7c','#4b5370','#303e52','#162936'][j];c.fill()
   c.strokeStyle='#ffdfa7';c.lineWidth=j<2?6:2;c.stroke()
   gradient(c,540+j%2*1000,240+j*54,680,60,'#fff7d682')
  }
  noise(c,16000)
 })
}
