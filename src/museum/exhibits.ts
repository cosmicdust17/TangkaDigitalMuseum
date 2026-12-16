import * as T from 'three'
import type { Artwork } from '../types'
import { assetUrl } from '../types'
import { categoryLabel } from '../categories'
import { placements,distanceFor } from './layout'
export interface Exhibit { artwork: Artwork; group: T.Group; image: T.Mesh<T.PlaneGeometry,T.MeshBasicMaterial>; frame: T.Mesh; focus: T.Vector3; target:T.Vector3 }
export function createExhibits(scene:T.Scene, artworks:Artwork[]):Exhibit[] {
 const brass=new T.MeshStandardMaterial({color:0xc39a56,metalness:.6,roughness:.33})
 const wire=new T.MeshStandardMaterial({color:0xfad49e,metalness:.65})
 const protector=new T.MeshStandardMaterial({color:0xd5ecff,transparent:true,opacity:.044,depthWrite:false,roughness:.54})
 const bar=new T.BoxGeometry()
 return artworks.map((artwork,i)=>{
  const group=new T.Group()
  const {x,y,z,h,yaw,suspended}=placements[i],w=h*artwork.width/artwork.height
  group.position.set(x,y,z);group.rotation.y=yaw
  function beam(dx:number,dy:number,dz:number,width:number,height:number,depth:number,m:T.Material){
   const o=new T.Mesh(bar,m);o.scale.set(width,height,depth);o.position.set(dx,dy,dz);group.add(o)
  }
  if(suspended){
   const rail=5.9-y
   beam(0,rail,0,3.65,.13,.15,brass)
   beam(0,rail-.09,0,w+.48,.04,.045,new T.MeshBasicMaterial({color:0xffdf96}))
   beam(0,0,.15,w+.58,h+.58,.026,protector)
   for(const s of [-1,1]){
    beam(s*(w/2+.23),(rail-h/2-.3)/2,0,.029,rail+h/2+.3,.029,wire)
    beam(s*(w/2+.29),0,.166,.018,h+.59,.018,brass)
    beam(0,s*(h/2+.29),.166,w+.58,.018,.018,brass)
    beam(0,s*(h/2+.24),0,w+.69,.076,.1,brass)
   }
  }
  const frame=new T.Mesh(new T.BoxGeometry(w+.24,h+.24,.16),new T.MeshStandardMaterial({color:0xae8550,metalness:.65,roughness:.36}))
  frame.castShadow=true;group.add(frame)
  const outer=new T.Mesh(new T.BoxGeometry(w+.38,h+.38,.12),new T.MeshStandardMaterial({color:0x422423,roughness:.7}));outer.position.z=-.08;group.add(outer)
  const rim=new T.Mesh(new T.BoxGeometry(w+.29,h+.29,.06),new T.MeshStandardMaterial({color:0x8a623b,metalness:.5,roughness:.4}));rim.position.z=-.035;group.add(rim)
  const mount=new T.Mesh(new T.PlaneGeometry(w+.10,h+.10),new T.MeshStandardMaterial({color:0x351c18}));mount.position.z=.087;group.add(mount)
  const image=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:0x34434a}));image.position.z=.095;image.userData.id=artwork.id;group.add(image)
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=160
  const ctx=canvas.getContext('2d')!;ctx.fillStyle='#182630';ctx.fillRect(0,0,1024,160);ctx.fillStyle='#e5d1ad';ctx.font='34px serif';ctx.fillText(`${String(i+1).padStart(2,'0')}  ${artwork.title}`,30,60,960);ctx.font='23px sans-serif';ctx.fillStyle='#b5b5b0';ctx.fillText(`${categoryLabel(artwork.category)} · ${artwork.period}`,30,108,960)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  const label=new T.Mesh(new T.PlaneGeometry(2.4,.375),new T.MeshBasicMaterial({map}));label.position.set(0,-h/2-.49,.10);group.add(label)
  scene.add(group);group.updateMatrixWorld(true)
  return {artwork,group,image,frame,focus:group.localToWorld(new T.Vector3(0,.05,distanceFor(i))),target:group.localToWorld(new T.Vector3(0,0,0))}
 })
}
export function textureQueue(exhibits:Exhibit[], onProgress:(n:number)=>void, onError:(title:string)=>void) {
 let disposed=false; let count=0
 const loader=new T.TextureLoader()
 // Two simultaneous decodes keep first paint responsive; remaining works load progressively.
 const pending=[...exhibits].sort((a,b)=>b.group.position.z-a.group.position.z)
 async function worker(){while(pending.length&&!disposed){const e=pending.shift()!;try{const t=await loader.loadAsync(assetUrl(e.artwork.image));if(disposed){t.dispose();return}t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;e.image.material.map=t;e.image.material.color.set(0xffffff);e.image.material.needsUpdate=true}catch{if(!disposed)onError(e.artwork.title)}if(!disposed)onProgress(++count)}}
 void worker();void worker();return ()=>{disposed=true}
}
