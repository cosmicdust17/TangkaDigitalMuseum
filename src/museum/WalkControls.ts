import * as T from 'three'
import { views, route, clearLine, entryPath, mezzanineZone, textileStudyZone, type Point } from './layout'

/** Ground-plane movement with a mouse look target that travels with the visitor. */
class WalkControls extends T.EventDispatcher<{start:{}}> {
 target=new T.Vector3()
 enabled=true
 onMezzanine=false
 private keys=new Set<string>()
 private velocity=new T.Vector3()
 private last=performance.now()
 private pointers=new Map<number,{x:number;y:number}>()
 private mouseButton=0
 private stopped=false
 private lastDistance=0
 private forward=new T.Vector3()
 private side=new T.Vector3()
 constructor(private camera:T.PerspectiveCamera,private element:HTMLElement){
  super()
  element.style.touchAction='none';element.tabIndex=0
  element.addEventListener('pointerdown',this.down)
  element.addEventListener('pointermove',this.move)
  element.addEventListener('pointerup',this.up)
  element.addEventListener('pointercancel',this.up)
  element.addEventListener('wheel',this.wheel,{passive:false})
  element.addEventListener('contextmenu',this.context)
  window.addEventListener('keydown',this.keyDown)
  window.addEventListener('keyup',this.keyUp)
  window.addEventListener('blur',this.release)
  document.addEventListener('visibilitychange',this.release)
 }
 private inputFocused(){
  const e=document.activeElement
  return !!document.querySelector('dialog[open]') || e instanceof HTMLElement && (e.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName))
 }
 private keyDown=(e:KeyboardEvent)=>{
  if(!this.enabled||this.inputFocused()||e.ctrlKey||e.metaKey||e.altKey||!['KeyW','KeyA','KeyS','KeyD'].includes(e.code))return
  e.preventDefault();if(!this.keys.has(e.code)){this.element.focus({preventScroll:true});this.dispatchEvent({type:'start'})}
  this.keys.add(e.code)
 }
 private keyUp=(e:KeyboardEvent)=>{this.keys.delete(e.code)}
 private release=()=>{this.keys.clear();this.velocity.set(0,0,0);this.pointers.clear()}
 private context=(e:Event)=>e.preventDefault()
 private down=(e:PointerEvent)=>{
  if(!this.enabled||e.pointerType==='mouse'&&e.button!==0&&e.button!==2)return
  this.element.focus({preventScroll:true});this.mouseButton=e.button
  this.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});this.element.setPointerCapture(e.pointerId)
  this.lastDistance=0;this.dispatchEvent({type:'start'})
 }
 private move=(e:PointerEvent)=>{
  const prior=this.pointers.get(e.pointerId);if(!prior||!this.enabled)return
  const dx=e.clientX-prior.x,dy=e.clientY-prior.y
  this.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(this.pointers.size===2){
   const [a,b]=Array.from(this.pointers.values()),distance=Math.hypot(a.x-b.x,a.y-b.y)
   if(this.lastDistance>0&&distance>0)this.zoom(Math.pow(this.lastDistance/distance,.45))
   this.lastDistance=distance;return
  }
  if(this.mouseButton===2){
   this.direction();this.translate(this.side.clone().multiplyScalar(-dx*.006).addScaledVector(this.forward,dy*.006));return
  }
  const direction=this.target.clone().sub(this.camera.position)
  const sphere=new T.Spherical().setFromVector3(direction)
  sphere.theta-=dx*.003;sphere.phi=T.MathUtils.clamp(sphere.phi+dy*.003,.12,Math.PI-.12)
  sphere.radius=Math.max(1,direction.length());this.target.copy(this.camera.position).add(new T.Vector3().setFromSpherical(sphere))
 }
 private up=(e:PointerEvent)=>{this.pointers.delete(e.pointerId);this.lastDistance=0}
 private wheel=(e:WheelEvent)=>{
  if(!this.enabled)return;e.preventDefault();this.dispatchEvent({type:'start'});this.zoom(Math.exp(e.deltaY*.0006))
 }
 zoom(factor:number){this.camera.fov=T.MathUtils.clamp(this.camera.fov*factor,34,78);this.camera.updateProjectionMatrix()}
 setPaused(value:boolean){this.enabled=!value;this.release()}
 private direction(){
  this.forward.copy(this.target).sub(this.camera.position).setY(0).normalize()
  this.side.crossVectors(this.forward,this.camera.up).normalize()
 }
 private translate(delta:T.Vector3){
  const before=this.camera.position.clone(),p=this.camera.position
  if(this.onMezzanine){
   p.x=T.MathUtils.clamp(p.x+delta.x,11.36,16.64)
   p.z=T.MathUtils.clamp(p.z+delta.z,9.89,12.0)
  }else{
   if(p.y>=7||clearLine([p.x,p.z],[p.x+delta.x,p.z]))p.x+=delta.x
   if(p.y>=7||clearLine([p.x,p.z],[p.x,p.z+delta.z]))p.z+=delta.z
  }
  this.target.add(p.clone().sub(before))
 }
 update(){
  const now=performance.now(),dt=Math.min((now-this.last)/1000,.05);this.last=now
  if(!this.enabled||this.inputFocused()){this.keys.clear();this.velocity.set(0,0,0)}
  this.direction()
  const wish=this.forward.clone().multiplyScalar(Number(this.keys.has('KeyW'))-Number(this.keys.has('KeyS'))).addScaledVector(this.side,Number(this.keys.has('KeyD'))-Number(this.keys.has('KeyA')))
  if(wish.lengthSq()>0)wish.normalize().multiplyScalar(3.1)
  this.velocity.lerp(wish,1-Math.exp(-dt*13))
  if(this.enabled&&this.velocity.lengthSq()>.0001)this.translate(this.velocity.clone().multiplyScalar(dt))
  this.camera.lookAt(this.target)
 }
 dispose(){
  if(this.stopped)return;this.stopped=true;this.release()
  this.element.removeEventListener('pointerdown',this.down);this.element.removeEventListener('pointermove',this.move);this.element.removeEventListener('pointerup',this.up);this.element.removeEventListener('pointercancel',this.up)
  this.element.removeEventListener('wheel',this.wheel);this.element.removeEventListener('contextmenu',this.context)
  window.removeEventListener('keydown',this.keyDown);window.removeEventListener('keyup',this.keyUp);window.removeEventListener('blur',this.release);document.removeEventListener('visibilitychange',this.release)
 }
}

const eyeHeight=2.25
const flat=(p:T.Vector3):Point=>[p.x,p.z]
const v=(a:number[])=>new T.Vector3(...a)
const smooth=(t:number)=>t*t*(3-2*t)

export function navigation(camera:T.PerspectiveCamera,canvas:HTMLCanvasElement,notify:(zone:number)=>void){
 const walk=new WalkControls(camera,canvas)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let animation:((now:number)=>boolean)|undefined,paused=false,area=1
 function setArea(id:number){area=id;notify(id)}
 function home(){
  return v(views[0].eye).multiplyScalar(Math.max(1,1.3/camera.aspect))
 }
 function jumpTo(id:number){
  walk.onMezzanine=id===mezzanineZone
  walk.setPaused(paused)
  camera.position.copy(v(views[id].eye));walk.target.copy(v(views[id].aim));camera.lookAt(walk.target)
  setArea(id)
 }
 function move(eye:T.Vector3,aim:T.Vector3,id:number){
  if(walk.onMezzanine)jumpTo(4)
  const start=camera.position.clone(),path=[start]
  const aerial=start.y>=7,high=eye.y>=7
  if(!aerial||!high){
   const outside=v(views[1].eye)
   if(aerial)path.push(new T.Vector3(0,9,outside.z),outside)
   const from=flat(path.at(-1)!),to=flat(high?outside:eye)
   const points=id===5&&Math.hypot(from[0]-outside.x,from[1]-outside.z)<.05?entryPath:route(from,to)
   if(!points.length)return
   for(const [x,z] of points.slice(1,-1))path.push(new T.Vector3(x,eyeHeight,z))
   if(high)path.push(outside,new T.Vector3(0,9,outside.z))
  }
  walk.setPaused(paused)
  path.push(eye)
  const curve=new T.CurvePath<T.Vector3>()
  path.slice(1).forEach((p,i)=>{if(p.distanceToSquared(path[i])>.0001)curve.add(new T.LineCurve3(path[i],p))})
  const length=curve.getLength(),duration=Math.min(1200,480+length*14)
  const begin=performance.now(),initialRotation=camera.quaternion.clone()
  const facing=new T.PerspectiveCamera()
  facing.position.copy(eye);facing.lookAt(aim)
  const finalRotation=facing.quaternion.clone()
  const lookDistance=Math.max(1,eye.distanceTo(aim))
  const direction=new T.Vector3()
  setArea(id)
  function step(now:number){
   const t=reduced?1:smooth(T.MathUtils.clamp((now-begin)/duration,0,1))
   if(t===1||!length)camera.position.copy(eye)
   else camera.position.copy(curve.getPoint(t))
   camera.quaternion.slerpQuaternions(initialRotation,finalRotation,t)
   direction.set(0,0,-lookDistance).applyQuaternion(camera.quaternion)
   walk.target.copy(camera.position).add(direction)
   return t<1
  }
  animation=step(begin)?step:undefined
 }
 function go(id:number){
  if(id===mezzanineZone){animation=undefined;jumpTo(id);return}
  const view=views[id]
  const eye=id===0?home():v(view.eye)
  if(id===2)eye.y=Math.max(38,46/camera.aspect)
  move(eye,v(view.aim),id)
 }
 function nearest(p:T.Vector3){
  if(p.y>7)return p.y>Math.hypot(p.x,p.z)*3?2:0
  if(p.z>=14)return 1
  if(p.x>-17.45&&p.x<-10.4&&p.z> -2.60&&p.z<2.1)return textileStudyZone
  if(p.x>17.55&&p.z>-9.85&&p.z<10.65)return 10
  if(Math.abs(Math.hypot(p.x,p.z)-8.3)<1.4)return 2
  const d=(i:number)=>Math.hypot(views[i].marker[0]-p.x,views[i].marker[1]-p.z)
  return [1,3,4,5,6,7].sort((a,b)=>d(a)-d(b))[0]
 }
 const cancel=()=>{animation=undefined}
 walk.addEventListener('start',cancel)
 const previous=new T.Vector3()
 function update(now:number){
  if(paused)return
  if(animation){if(!animation(now))animation=undefined;return}
  previous.copy(camera.position)
  walk.update()
  if(walk.onMezzanine||camera.position.distanceToSquared(previous)<.0000001)return
  const id=nearest(camera.position)
  if(id!==area)setArea(id)
 }
 function reset(){
  animation=undefined
  jumpTo(1)
  walk.zoom(53/camera.fov)
 }
 return {move,go,reset,zoom(factor:number){cancel();walk.zoom(factor)},update,nearest,get moving(){return !!animation},
  setPaused(value:boolean){paused=value;cancel();walk.setPaused(value)},
  dispose(){walk.removeEventListener('start',cancel);walk.dispose()}
 }
}
