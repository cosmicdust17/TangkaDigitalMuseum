import * as T from 'three'
import { navigation } from './WalkControls'
import { addCraftStations, crafts, type CraftId } from './crafts'
import { addOrnaments } from './ornaments'
import type { Artwork } from '../types'
import { categoryOf } from '../categories'
import { architecture } from './architecture'
import { createExhibits, textureQueue } from './exhibits'
export function createMuseum(host:HTMLElement, artworks:Artwork[], onSelect:(a:Artwork)=>void,onProgress:(n:number)=>void,onError:(message:string)=>void,onCraft:(id:CraftId)=>void,onArtworkView:(artwork:Artwork)=>void,onOrnament:(index:number)=>void,onZone:(id:number)=>void) {
 const scene=new T.Scene();scene.background=new T.Color(0x101c28)
 const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'default'});const fullDpr=Math.min(devicePixelRatio,1.5)
 renderer.setPixelRatio(fullDpr);renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;host.appendChild(renderer.domElement)
 renderer.domElement.setAttribute('aria-label','唐卡三维展厅：WASD移动，拖动旋转，滚轮缩放，点击画作或教具查看详情')
 const camera=new T.PerspectiveCamera(53,1,.055,230)
 const canvas=renderer.domElement
 const controls=navigation(camera,canvas,onZone)
 addCraftStations(scene);addOrnaments(scene)
 const exhibits=createExhibits(scene,artworks)
 const {upper,canopy,screens,sun}=architecture(scene,exhibits)
 let dirty=true,paused=false
 const stopTextures=textureQueue(exhibits,n=>{if(n%5===0||n===artworks.length)dirty=true;onProgress(n)},onError)
 function go(id:number){clearPendingArtwork();clear();controls.go(id)}
 function select(id:string){clearPendingArtwork();const e=exhibits.find(e=>e.artwork.id===id);if(!e)return;exhibits.forEach(x=>(x.frame.material as T.MeshStandardMaterial).emissive.set(x===e?0x77501b:0));dirty=true;controls.move(e.focus,e.target,controls.nearest(e.target));onSelect(e.artwork)}
 function clear(){dirty=true;exhibits.forEach(x=>(x.frame.material as T.MeshStandardMaterial).emissive.set(0))}
 function focusCraft(id:CraftId){
  const craft=crafts.find(item=>item.id===id)
  if(!craft)return
  const {x,z}=craft
  controls.move(new T.Vector3(x,2.18,z+3.55),new T.Vector3(x,1.76,z),6)
 }
 const raycaster=new T.Raycaster();const pointer=new T.Vector2()
 let pendingArtwork:{id:string;x:number;y:number;timer:number}|null=null
 function clearPendingArtwork(){
  if(pendingArtwork)window.clearTimeout(pendingArtwork.timer)
  pendingArtwork=null
 }
 function pick(e:PointerEvent){
  const rect=renderer.domElement.getBoundingClientRect()
  pointer.set((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2)
  raycaster.setFromCamera(pointer,camera)
  const hit=raycaster.intersectObjects(scene.children,true).find(h=>{
   const o=h.object
   if(!(o instanceof T.Mesh)||o.material.transparent)return false
   for(let p:T.Object3D|null=o;p;p=p.parent)if(!p.visible)return false
   return true
  })?.object
  return hit&&(hit.userData.id||hit.userData.craftId||hit.userData.ornament!==undefined)?hit:undefined
 }
 let down:{x:number;y:number;id:number}|null=null;let dragged=false;let activePointers=new Set<number>()
 function pointerDown(e:PointerEvent){activePointers.add(e.pointerId);if(activePointers.size>1)dragged=true;if(e.button===0&&activePointers.size===1){down={x:e.clientX,y:e.clientY,id:e.pointerId};dragged=false}}
 function pointerMove(e:PointerEvent){
  if(down){if(Math.hypot(e.clientX-down.x,e.clientY-down.y)>6)dragged=true;return}
  if(e.buttons)return
  renderer.domElement.style.cursor=pick(e)?'pointer':'grab'
 }
 function pointerUp(e:PointerEvent){
  activePointers.delete(e.pointerId)
  if(!down||e.pointerId!==down.id)return
  const click=!dragged&&e.button===0
  down=null
  if(!click)return
  const hit=pick(e)
  if(!hit)return
  const {craftId,ornament,id,detail}=hit.userData
  if(detail){clearPendingArtwork();onArtworkView(exhibits.find(e=>e.artwork.id===id)!.artwork);return}
  if(typeof ornament==='number'){clearPendingArtwork();onOrnament(ornament);return}
  if(craftId){clearPendingArtwork();onCraft(craftId);return}
  if(typeof id!=='string')return
  if(e.pointerType==='touch'){select(id);return}
  if(pendingArtwork?.id===id&&Math.hypot(e.clientX-pendingArtwork.x,e.clientY-pendingArtwork.y)<25){
   clearPendingArtwork()
   const exhibit=exhibits.find(item=>item.artwork.id===id)
   if(exhibit)onArtworkView(exhibit.artwork)
   return
  }
  clearPendingArtwork()
  pendingArtwork={id,x:e.clientX,y:e.clientY,timer:window.setTimeout(()=>{
   pendingArtwork=null
   select(id)
  },360)}
 }
 function cancel(){down=null;activePointers.clear();dragged=true}
 canvas.addEventListener('pointerdown',pointerDown);canvas.addEventListener('pointermove',pointerMove);canvas.addEventListener('pointerup',pointerUp);canvas.addEventListener('pointercancel',cancel)
 function resize(){const {width,height}=host.getBoundingClientRect();if(!width||!height)return;camera.aspect=width/height;camera.updateProjectionMatrix();renderer.setSize(width,height);dirty=true}
 const observer=new ResizeObserver(resize);observer.observe(host);resize();controls.reset()
 let raf=0,disposed=false
 const previous=new T.Matrix4()
 let previousTime=0,lastMove=-Infinity,slowFrames=0,preview=false
 // Adapt only during consecutive slow camera frames. Keep the CSS size stable
 // so client-space picking and the projection matrix are unchanged.
 function adaptResolution(now:number,moved:boolean){
  if(moved){
   if(lastMove===previousTime&&now-previousTime>45)slowFrames++
   else slowFrames=0
   lastMove=now
   if(!preview&&slowFrames>=2){
    renderer.setPixelRatio(Math.min(fullDpr,.55))
    preview=true
   }
  }else if(preview&&now-lastMove>=160){
   renderer.setPixelRatio(fullDpr)
   preview=false;dirty=true
  }
  previousTime=now
 }
 function render(now:number){
  if(disposed)return
  controls.update(now)
  camera.updateMatrixWorld()
  if(canvas.dataset.moving!==String(controls.moving))canvas.dataset.moving=String(controls.moving)
  const moved=!camera.matrixWorld.equals(previous)
  if(!paused)adaptResolution(now,moved)
  if(!paused&&(dirty||moved)){
   upper.forEach(o=>o.visible=camera.position.y<7)
   canopy.visible=!(camera.position.y>8&&Math.hypot(camera.position.x,camera.position.z)<camera.position.y*.45)
   previous.copy(camera.matrixWorld)
   renderer.render(scene,camera)
   dirty=false
  }
  raf=requestAnimationFrame(render)
 }
 raf=requestAnimationFrame(render)
 function dispose(){clearPendingArtwork();disposed=true;cancelAnimationFrame(raf);stopTextures();observer.disconnect();sun.shadow.dispose();controls.dispose();canvas.removeEventListener('pointerdown',pointerDown);canvas.removeEventListener('pointermove',pointerMove);canvas.removeEventListener('pointerup',pointerUp);canvas.removeEventListener('pointercancel',cancel);const textures=new Set<T.Texture>();const materials=new Set<T.Material>();scene.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();if(o instanceof T.InstancedMesh)o.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material]){materials.add(m);if('map'in m&&m.map)textures.add(m.map as T.Texture)}}});textures.forEach(t=>t.dispose());materials.forEach(m=>m.dispose());renderer.dispose();canvas.remove()}
 function filter(category:string){
  clearPendingArtwork();clear()
  const visible=(a:Artwork)=>category==='all'||categoryOf(a.category)===category
  exhibits.forEach(e=>e.group.visible=visible(e.artwork))
  screens.forEach(o=>o.visible=visible(exhibits.find(e=>e.artwork.id===o.userData.id)!.artwork))
  renderer.shadowMap.needsUpdate=true
  const first=exhibits.find(e=>e.group.visible)
  if(first&&category!=='all')controls.move(first.focus,first.target,controls.nearest(first.target))
  else go(0)
 }
 return {focusCraft,go,setPaused(value:boolean){clearPendingArtwork();paused=value;controls.setPaused(value)},select,clear,filter,zoom:controls.zoom,dispose}
}
