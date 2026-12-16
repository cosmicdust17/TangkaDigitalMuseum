import * as T from 'three'
import { assetUrl, type Artwork } from '../types'
import { placements,distanceFor } from './layout'
import { paint } from './paint'

export interface Exhibit {
 artwork:Artwork
 group:T.Group
 image:T.Mesh<T.PlaneGeometry,T.MeshBasicMaterial>
 highlight:T.Mesh
 focus:T.Vector3
 target:T.Vector3
}

function silkMaterial(){
 const map=paint(512,512,c=>{
  const grad=c.createLinearGradient(0,0,512,0)
  for(const [stop,rgba] of [[0,'#f3ddae53'],[.08,'#fcf9ec90'],[.36,'#e9e8d24a'],[.62,'#fff9e15e'],[.86,'#fff9e69e'],[1,'#d9c9a454']] as const)
   grad.addColorStop(stop,rgba)
  c.fillStyle=grad;c.fillRect(0,0,512,512)
  for(let i=0;i<512;i+=4){
   c.fillStyle=i%8?'#fffbed3b':'#b7aa8b42';c.fillRect(i,0,1,512)
   c.fillStyle='#fffdef34';c.fillRect(0,i,512,1)
  }
  c.strokeStyle='#fff6debd';c.lineWidth=2;c.strokeRect(3,2,506,508)
  c.strokeStyle='#bf9e5d65';c.lineWidth=1;c.strokeRect(9,6,494,500)
 })
 return new T.MeshBasicMaterial({
  map,side:T.DoubleSide,transparent:true,opacity:.84,depthWrite:false,forceSinglePass:true
 })
}

export function createExhibits(scene:T.Scene,artworks:Artwork[]):Exhibit[]{
 const silk=silkMaterial()
 const brass=new T.MeshStandardMaterial({color:0xb1935f,metalness:.45,roughness:.43})
 const wire=new T.MeshBasicMaterial({color:0xb09d7a})
 const frameMat=new T.MeshStandardMaterial({color:0x917455,roughness:.62})
 const mount=new T.MeshBasicMaterial({color:0xe5d9c4})
 const halo=new T.MeshBasicMaterial({color:0xf5d38d,side:T.DoubleSide,transparent:true,opacity:.79,depthWrite:false})
 const bar=new T.BoxGeometry()
 const plain=artworks.findIndex(a=>a.id==='met-37831'),arrival=artworks.findIndex(a=>a.id==='met-72419')
 return artworks.map((artwork,i)=>{
  const index=plain>=0&&arrival>=0?(i===arrival?plain:i===plain?arrival:i):i
  const {x,y,z,h,yaw,suspended}=placements[index]
  const w=h*artwork.width/artwork.height
  const group=new T.Group()
  group.position.set(x,y,z);group.rotation.y=yaw
  function beam(dx:number,dy:number,dz:number,width:number,height:number,depth:number,m:T.Material){
   const o=new T.Mesh(bar,m)
   o.scale.set(width,height,depth);o.position.set(dx,dy,dz);group.add(o)
   return o
  }
  let imageZ=.076
  if(suspended){
   const fabric=new T.Mesh(new T.PlaneGeometry(w+.52,h+.56),silk)
   group.add(fabric)
   const top=h/2+.28,bottom=-top,ceiling=6.91-y
   for(const yy of [top,bottom])beam(0,yy,0,w+.57,.026,.028,brass)
   for(const side of [-1,1]){
    const xx=side*(w/2+.21)
    beam(xx,(top+ceiling)/2,0,.014,ceiling-top,.014,wire)
    beam(xx,ceiling-.015,0,.065,.05,.065,brass)
   }
   imageZ=.012
  }else{
   beam(0,0,-.025,w+.25,h+.25,.17,frameMat).castShadow=true
   beam(0,0,.063,w+.13,h+.13,.018,mount)
  }
  const image=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({
   color:0xe6d9c2,side:suspended?T.DoubleSide:T.FrontSide
  }))
  image.position.z=imageZ;image.userData.id=artwork.id;group.add(image)
  const outline=new T.Shape()
  const inset=.045,outer=.085
  outline.moveTo(-w/2-outer,-h/2-outer);outline.lineTo(w/2+outer,-h/2-outer)
  outline.lineTo(w/2+outer,h/2+outer);outline.lineTo(-w/2-outer,h/2+outer);outline.closePath()
  const hole=new T.Path()
  hole.moveTo(-w/2-inset,-h/2-inset);hole.lineTo(-w/2-inset,h/2+inset)
  hole.lineTo(w/2+inset,h/2+inset);hole.lineTo(w/2+inset,-h/2-inset);hole.closePath()
  outline.holes.push(hole)
  const highlight=new T.Mesh(new T.ShapeGeometry(outline),halo)
  highlight.position.z=imageZ+.005;highlight.visible=false;group.add(highlight)
  scene.add(group);group.updateMatrixWorld(true)
  const distance=distanceFor(index)
  const focus=group.localToWorld(new T.Vector3(0,.05,distance))
  return {artwork,group,image,highlight,focus,target:group.position.clone()}
 })
}

export function textureQueue(exhibits:Exhibit[],camera:T.PerspectiveCamera,onLoad:()=>void,onError:(title:string)=>void){
 let disposed=false
 const loader=new T.TextureLoader()
 const urgent=new Set<string>()
 const pending=[...exhibits]
 const look=new T.Vector3(),offset=new T.Vector3()
 function priority(exhibit:Exhibit){
  if(urgent.has(exhibit.artwork.id))return -1000
  if(!exhibit.group.visible)return 1000
  offset.copy(exhibit.target).sub(camera.position)
  const distance=offset.length()
  return distance+(1-offset.normalize().dot(look))*14
 }
 async function worker(){
  while(pending.length&&!disposed){
   camera.getWorldDirection(look)
   pending.sort((a,b)=>priority(a)-priority(b))
   const exhibit=pending.shift()!
   try{
    const texture=await loader.loadAsync(assetUrl(exhibit.artwork.image))
    if(disposed){texture.dispose();return}
    texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
    exhibit.image.material.map=texture;exhibit.image.material.color.set(0xffffff)
    exhibit.image.material.needsUpdate=true
    onLoad()
   }catch{if(!disposed)onError(exhibit.artwork.title)}
  }
 }
 const start=requestAnimationFrame(()=>{void worker();void worker()})
 return {
  stop(){disposed=true;cancelAnimationFrame(start)},
  prioritize(id:string){urgent.add(id)}
 }
}

