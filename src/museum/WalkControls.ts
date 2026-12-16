import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { views,route,clearLine,entryPath,type Point } from './layout'

const flat=(p:T.Vector3):Point=>[p.x,p.z]
const v=(a:number[])=>new T.Vector3(...a)
const smooth=(t:number)=>t*t*(3-2*t)
export function navigation(camera:T.PerspectiveCamera,canvas:HTMLCanvasElement,notify:(zone:number)=>void){
 const orbit=new OrbitControls(camera,canvas)
 orbit.minDistance=.8;orbit.maxDistance=260;orbit.maxPolarAngle=Math.PI*.68
 orbit.screenSpacePanning=false
 orbit.enableDamping=false
 canvas.tabIndex=0
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const keys=new Set<string>()
 const last=new T.Vector3()
 let animation:((now:number)=>boolean)|undefined,paused=false,area=0,lastTime=0
 function setArea(id:number){area=id;notify(id)}
 function home(){
  const aspect=Math.max(.38,camera.aspect)
  return v(views[0].eye).multiplyScalar(Math.max(1,1.31/aspect))
 }
 function move(eye:T.Vector3,aim:T.Vector3,id:number){
  keys.clear()
  const start=camera.position.clone(),path=[start],from=orbit.target.clone()
  const aerial=start.y>=7,high=eye.y>=7
  if(!aerial||!high){
   // Above the roof, cross to the open forecourt before descending.
   const outside=v(views[1].eye)
   if(aerial)path.push(new T.Vector3(0,9,21),outside)
   const p=flat(path.at(-1)!),q=flat(high?outside:eye)
   const points=id===5&&Math.hypot(p[0],p[1]-22.7)<.05?entryPath:route(p,q)
   if(!points.length)return
   for(const [x,z] of points.slice(1,-1))path.push(new T.Vector3(x,2.25,z))
   if(high)path.push(outside,new T.Vector3(0,9,21))
  }
  path.push(eye)
  const curve=new T.CurvePath<T.Vector3>()
  path.slice(1).forEach((p,i)=>{if(p.distanceTo(path[i])>.0001)curve.add(new T.LineCurve3(path[i],p))})
  const length=curve.getLength(),duration=Math.min(1050,540+length*12)
  const begin=performance.now()
  setArea(id)
  function step(now:number){
   const t=reduced?1:smooth(T.MathUtils.clamp((now-begin)/duration,0,1))
   if(t===1||!length)camera.position.copy(eye)
   else camera.position.copy(curve.getPoint(t))
   orbit.target.lerpVectors(from,aim,t)
   orbit.update()
   last.copy(camera.position)
   return t<1
  }
  animation=step(begin)?step:undefined
 }
 function go(id:number){
  const view=views[id]
  const eye=id===0?home():v(view.eye)
  if(id===2)eye.y=Math.max(38,46/camera.aspect)
  move(eye,v(view.aim),id)
 }
 function nearest(p:T.Vector3){
  if(p.y>7)return p.y>Math.hypot(p.x,p.z)*3?2:0
  if(p.z>=13&&Math.abs(p.x)<4)return 1
  if(Math.abs(Math.hypot(p.x,p.z)-8.3)<1.4)return 2
  const d=(i:number)=>Math.hypot(views[i].marker[0]-p.x,views[i].marker[1]-p.z)
  return [1,3,4,5,6,7].sort((a,b)=>d(a)-d(b))[0]
 }
 function start(){animation=undefined;canvas.focus({preventScroll:true})}
 function key(e:KeyboardEvent){
  if(paused||e.ctrlKey||e.altKey||e.metaKey||!/^Key[WASD]$/.test(e.code)||e.target instanceof HTMLSelectElement)return
  start();keys.add(e.code)
 }
 const up=(e:KeyboardEvent)=>keys.delete(e.code)
 const blur=()=>keys.clear()
 orbit.addEventListener('start',start)
 window.addEventListener('keydown',key);window.addEventListener('keyup',up);window.addEventListener('blur',blur)
 function update(now:number){
  const dt=Math.min(.08,(now-lastTime)/1000);lastTime=now
  if(paused)return
  if(animation){if(!animation(now))animation=undefined;return}
  const p=camera.position
  if(keys.size){
   const forward=orbit.target.clone().sub(p).setY(0).normalize()
   const right=forward.clone().cross(camera.up)
   const delta=forward.multiplyScalar(+keys.has('KeyW')- +keys.has('KeyS'))
    .addScaledVector(right,+keys.has('KeyD')- +keys.has('KeyA')).normalize().multiplyScalar(dt*4)
   p.add(delta);orbit.target.add(delta)
  }
  if(p.distanceToSquared(last)<1e-10)return
  if(last.y>=7)p.y=Math.max(7,p.y)
  else{
   p.y=T.MathUtils.clamp(p.y,1.18,3.6)
   if(!clearLine(flat(last),flat(p)))p.copy(last)
  }
  orbit.update();last.copy(p)
  const id=nearest(p)
  if(id!==area)setArea(id)
 }
 function zoom(factor:number){
  animation=undefined
  camera.position.sub(orbit.target).multiplyScalar(factor).add(orbit.target)
 }
 function reset(){
  camera.position.copy(home());orbit.target.copy(v(views[0].aim));orbit.update();last.copy(camera.position)
 }
 return {move,go,reset,zoom,update,nearest,get moving(){return !!animation},
  setPaused(value:boolean){paused=value;orbit.enabled=!value;keys.clear()},
  dispose(){orbit.removeEventListener('start',start);orbit.dispose()
   window.removeEventListener('keydown',key);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur)}
 }
}
