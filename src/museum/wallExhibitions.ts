import * as T from 'three'
import { assetUrl, type ArtworkRegion } from '../types'
import { arcs, polar } from './layout'
import { paint } from './paint'
import type { Exhibit } from './exhibits'
import { addTextileStudy } from './textileStudy'

const silk='#ede0c7'
const jade='#2b4848'
const ink='#3e3631'

function fabricMap(kind:'dark'|'light'|'red'|'sage'){
 const tones={
  dark:['#24373a','#3f5a55'],light:['#e6d1a9','#f2e4c9'],
  red:['#593939','#87564c'],sage:['#a99b80','#d7ccb2']
 }[kind]
 return paint(384,384,c=>{
  const gradient=c.createLinearGradient(0,0,384,384)
  gradient.addColorStop(0,tones[0]);gradient.addColorStop(.55,tones[1]);gradient.addColorStop(1,tones[0])
  c.fillStyle=gradient;c.fillRect(0,0,384,384)
  for(let i=0;i<384;i+=3){
   c.fillStyle=i%2?'#fff8df22':'#1c171916';c.fillRect(i,0,1,384)
   c.fillStyle=i%2?'#2215111c':'#fff8df16';c.fillRect(0,i,384,1)
  }
 })
}

function mountingCloth(){
 return paint(1024,376,c=>{
  c.fillStyle='#653f3c';c.fillRect(0,0,1024,376)
  for(let y=0;y<376;y+=4){c.fillStyle='#edc79025';c.fillRect(0,y,1024,1)}
  for(const y of [18,37,339,358]){
   c.strokeStyle='#d7af71';c.lineWidth=1.8;c.beginPath();c.moveTo(0,y);c.lineTo(1024,y);c.stroke()
  }
  for(let i=0;i<14;i++){
   c.save();c.translate(i*82-18,188);c.rotate(Math.PI/4);c.strokeStyle='#dfa96782'
   c.lineWidth=2;c.strokeRect(-28,-28,56,56);c.rotate(Math.PI/4);c.strokeRect(-17,-17,34,34);c.restore()
  }
 })
}

type Region = ArtworkRegion
type Entry = {id:string;region:Region;w:number;h:number;x:number;y?:number}
type Arc = typeof arcs[number]

export function addWallExhibitions(scene:T.Scene,exhibits:Exhibit[],kesiTexture:T.Texture,onTexture:()=>void){
 const gallery=new T.Group()
 gallery.name='环廊长卷、装裱与纹样'
 scene.add(gallery)
 const byId=new Map(exhibits.map(e=>[e.artwork.id,e]))
 const sharedSurfaces:T.Mesh[]=[]
 const cube=new T.BoxGeometry()
 const quad=new T.PlaneGeometry()
 const plaster=new T.MeshStandardMaterial({color:0xd9c5a7,roughness:1})
 const shadow=new T.MeshStandardMaterial({color:0x453833,roughness:.89})
 const wood=new T.MeshStandardMaterial({color:0x785846,roughness:.74})
 const gold=new T.MeshStandardMaterial({color:0xb08c56,roughness:.56,metalness:.34})
 const cleanGold=new T.MeshBasicMaterial({color:0xc7a366})
 const hemp=new T.MeshStandardMaterial({map:fabricMap('light'),roughness:.89,side:T.DoubleSide})
 const cloth=new T.MeshStandardMaterial({map:fabricMap('dark'),roughness:.91,side:T.DoubleSide})
 const redCloth=new T.MeshStandardMaterial({map:fabricMap('red'),roughness:.89,side:T.DoubleSide})
 const sageCloth=new T.MeshStandardMaterial({map:fabricMap('sage'),roughness:.92,side:T.DoubleSide})

 function position(x:number,z:number,yaw:number){
  const mount=new T.Group();mount.position.set(x,0,z);mount.rotation.y=yaw;gallery.add(mount);return mount
 }
 function box(parent:T.Group,mat:T.Material,width:number,height:number,depth:number,x:number,y:number,z:number){
  const mesh=new T.Mesh(cube,mat);mesh.scale.set(width,height,depth);mesh.position.set(x,y,z);parent.add(mesh);return mesh
 }
 function plane(parent:T.Group,mat:T.Material,w:number,h:number,x:number,y:number,z:number){
  const mesh=new T.Mesh(quad,mat);mesh.scale.set(w,h,1);mesh.position.set(x,y,z);parent.add(mesh);return mesh
 }
 function paperTitle(title:string,tint:string){
  const map=paint(512,112,c=>{
   c.fillStyle=tint;c.fillRect(0,0,512,112)
   c.font='600 49px SimSun,serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=tint===silk?ink:'#f3e1bc'
   c.fillText(title,256,57,448)
   c.strokeStyle=tint===silk?'#9b733c':'#c3a06b'
   c.lineWidth=2
   c.beginPath();c.moveTo(23,56);c.lineTo(81,56);c.moveTo(431,56);c.lineTo(489,56);c.stroke()
  })
  return new T.MeshBasicMaterial({map})
 }
 function trim(parent:T.Group,w:number,h:number,x:number,y:number,z:number,mat:T.Material=gold){
  for(const sign of [-1,1]){
   box(parent,mat,w,.030,.02,x,y+sign*h/2,z)
   box(parent,mat,.030,h,.02,x+sign*w/2,y,z)
  }
 }
 function surround(parent:T.Group,w:number,h:number,y:number,material:T.Material){
  box(parent,shadow,w+.15,h+.15,.034,0,y,.021)
  plane(parent,material,w,h,0,y,.041)
  trim(parent,w-.10,h-.10,0,y,.047)
 }
 function photograph(parent:T.Group,{id,region,w,h,x,y=2.65}:Entry){
  const e=byId.get(id)
  if(!e)return
  // Fit the crop into the inset by retaining the proportions of the original.
  const ratio=e.artwork.width*region.width/(e.artwork.height*region.height)
  const iw=Math.min(w,h*ratio),ih=iw/ratio
  box(parent,shadow,w+.085,h+.085,.027,x,y,.070)
  plane(parent,hemp,w+.022,h+.022,x,y,.089)
  const g=new T.PlaneGeometry(iw,ih)
  const uv=g.attributes.uv
  for(let i=0;i<uv.count;i++){
   uv.setXY(i,region.left+uv.getX(i)*region.width,1-region.top-region.height+uv.getY(i)*region.height)
  }
  const img=new T.Mesh(g,e.image.material);img.position.set(x,y,.100);parent.add(img)
  img.userData={id,detail:true,detailRegion:region}
  sharedSurfaces.push(img)
  trim(parent,w+.024,h+.024,x,y,.104)
 }
 function curved(arc:Arc,mat:T.Material,from:number,to:number,offset:number,y:number,h:number,region?:Region){
  const geometry=new T.PlaneGeometry(1,h,48,1)
  const {position,uv}=geometry.attributes as {position:T.BufferAttribute;uv:T.BufferAttribute}
  const radius=arc.r+offset
  for(let i=0;i<position.count;i++){
   const a=T.MathUtils.lerp(from,to,uv.getX(i))
   position.setXYZ(i,Math.sin(a)*radius,position.getY(i),-Math.cos(a)*radius)
   const u=1-uv.getX(i)
   if(region)uv.setXY(i,region.left+region.width*u,1-region.top-region.height+uv.getY(i)*region.height)
   else uv.setX(i,u)
  }
  geometry.computeVertexNormals()
  const part=new T.Mesh(geometry,mat);part.position.set(arc.x,y,arc.z);gallery.add(part);return part
 }
 function onCurve(arc:Arc,a:number,depth:number){
  const [x,z]=polar(arc,a,-depth)
  return position(x,z,Math.PI-a)
 }
 // East wall: one painting read through three consecutive, linked details.
 const scroll=position(19.843,.38,-Math.PI/2)
 surround(scroll,20.5,3.56,2.42,cloth)
 const paradise='met-72419'
 const scrollWidth=5.75,scrollHeight=2.42
 const scrollEntries=[
  {id:paradise,x:6.18,w:scrollWidth,h:scrollHeight,region:{left:.06,top:.057,width:.88,height:.255,title:'云间楼阁'}},
  {id:paradise,x:0,w:scrollWidth,h:scrollHeight,region:{left:.045,top:.352,width:.91,height:.264,title:'莲座与群像'}},
  {id:paradise,x:-6.18,w:scrollWidth,h:scrollHeight,region:{left:.07,top:.685,width:.86,height:.249,title:'水畔细节'}}
 ]
 for(const entry of scrollEntries){
  photograph(scroll,entry)
  plane(scroll,paperTitle(entry.region.title,jade),1.78,.30,entry.x,1.09,.065)
 }
 box(scroll,cleanGold,18.41,.025,.025,0,.91,.054)
 plane(scroll,paperTitle('西方净土阿弥陀佛',jade),3.18,.38,0,4.00,.074)

 // North interval: architecture read from a single mandala, with the painted original beside it.
 const mandala=position(1.0,-13.842,0)
 surround(mandala,11.55,3.60,2.48,sageCloth)
 plane(mandala,paperTitle('从外圈到中心',silk),2.48,.39,0,4.05,.062)
 for(const [x,region] of [
  [-3.55,{left:.10,top:.045,width:.82,height:.85,title:'全画'}],
  [0,{left:.118,top:.22,width:.40,height:.35,title:'外圈与门'}],
  [3.55,{left:.31,top:.296,width:.43,height:.38,title:'中心'}]
 ] as const){
  photograph(mandala,{id:'met-37614',x,w:2.87,h:2.41,region})
  plane(mandala,paperTitle(region.title,silk),1.48,.31,x,1.07,.062)
 }

 // The west wall already carries three works. A continuous cloth backing groups those originals.
 const westCollection=position(-19.843,-3.60,Math.PI/2)
 surround(westCollection,9.78,3.45,2.55,redCloth)
 for(const x of [-1.64,1.67])box(westCollection,gold,.032,3.24,.019,x,2.55,.052)

 const westMaterial=position(-19.843,7.88,Math.PI/2)
 surround(westMaterial,10.16,3.49,2.47,hemp)
 plane(westMaterial,paperTitle('衣纹与织锦',silk),2.60,.40,0,3.99,.078)
 photograph(westMaterial,{id:'met-78194',x:-2.63,y:2.59,w:4.12,h:2.28,
  region:{left:.09,top:.552,width:.72,height:.33,title:'衣纹与饰带'}})
 const trimSample=new T.MeshStandardMaterial({map:mountingCloth(),roughness:.84})
 plane(westMaterial,trimSample,3.75,1.78,2.60,2.60,.085)
 trim(westMaterial,3.79,1.82,2.60,2.60,.098)
 const strips=[redCloth,cloth,hemp]
 for(const [i,mat] of strips.entries()){
  const strip=box(westMaterial,mat,1.18,.34,.067,1.32+i*1.28,1.29,.096)
  strip.rotation.z=(i-1)*.043
 }
 plane(westMaterial,paperTitle('织物示意',silk),1.70,.30,2.60,.92,.064)
 plane(westMaterial,paperTitle('馆藏局部',silk),1.70,.30,-2.63,.92,.064)

 // One continuous detail from the original painting follows the outer curve.
 const mainCurve=arcs[0]
 const tara=byId.get('met-78194')
 const curveInk=new T.MeshBasicMaterial({color:0x715e52,side:T.DoubleSide})
 const lotusPond:Region={left:.026,top:.735,width:.948,height:.239,title:'莲池与花叶'}
 const scrollArcStart=-.815,scrollArcEnd=.815
 curved(mainCurve,hemp,-.875,.875,.198,2.51,3.25)
 curved(mainCurve,curveInk,-.848,.848,.215,2.61,2.80)
 for(const y of [1.244,3.98])curved(mainCurve,hemp,-.865,.865,.245,y,.043)
 for(const y of [1.16,4.047])curved(mainCurve,redCloth,-.889,.889,.214,y,.105)
 const plaque=onCurve(mainCurve,-.045,.222)
 plane(plaque,paperTitle('白度母与绿度母 · 莲池局部',silk),3.10,.292,0,1.015,.023)
 let scrollMaterial:T.MeshBasicMaterial|undefined
 if(tara){
  const arcWidth=(scrollArcEnd-scrollArcStart)*(mainCurve.r+.231)
  const height=arcWidth*lotusPond.height*tara.artwork.height/(lotusPond.width*tara.artwork.width)
  // The trim remains fixed. The artwork itself keeps its source proportions.
  scrollMaterial=new T.MeshBasicMaterial({color:0xe0ccb2,side:T.DoubleSide})
  const scrollFace=curved(mainCurve,scrollMaterial,scrollArcStart,scrollArcEnd,.231,2.61,height,lotusPond)
  scrollFace.userData={id:tara.artwork.id,detail:true,detailRegion:lotusPond}
  sharedSurfaces.push(scrollFace)
 }
 const darkFillet=new T.MeshBasicMaterial({color:0x7c5a43,side:T.DoubleSide})
 for(const [a,direction] of [[-.876,-1],[.876,1]]){
  curved(mainCurve,darkFillet,Math.min(a,a+direction*.010),Math.max(a,a+direction*.010),.255,2.61,2.84)
 }

 const textileStudy=addTextileStudy(scene,exhibits,kesiTexture)

 // Warm grazing at the existing openings frames the suspended gallery from the quiet wing.
 const washMap=paint(64,64,c=>{
  const glow=c.createLinearGradient(0,64,0,0)
  glow.addColorStop(0,'#f4d6a271');glow.addColorStop(.4,'#f4d6a229');glow.addColorStop(1,'#f4d6a200')
  c.fillStyle=glow;c.fillRect(0,0,64,64)
 })
 const baseWash=new T.MeshBasicMaterial({map:washMap,side:T.DoubleSide,transparent:true,depthWrite:false})
 for(const [from,to,direction] of [[-1.065,-.665,-1],[.665,1.065,1]]){
  const arc=arcs[3]
  curved(arc,baseWash,from,to,.169,.82,.35)
  curved(arc,gold,from,to,.203,.645,.028)
  const end=onCurve(arc,direction*1.029,.194)
  bodyQuiet(end)
 }
 function bodyQuiet(parent:T.Group){
  // A slim jamb at the mouth of the corridor gives the far silk panel a clean silhouette.
  box(parent,wood,.083,3.56,.077,0,2.47,.020)
  box(parent,gold,.021,3.42,.015,0,2.47,.067)
 }

 // Join the mural bays visually across the spare corners of the continuous outer walls.
 for(const [x,z,yaw,width] of [
  [19.843,12.12,-Math.PI/2,3.26],[-13.14,-13.846,0,12.65],[13.56,-13.846,0,11.65]
 ]){
  const corner=position(x,z,yaw)
  plane(corner,sageCloth,width,.54,0,4.01,.019)
  for(const y of [3.746,4.275])box(corner,gold,width,.026,.015,0,y,.025)
 }
 batchWallDetails(gallery,[cube,quad])
 let sharpImage:T.Texture|undefined
 let disposed=false
 let requested=false
 function update(camera:T.PerspectiveCamera){
  if(!scrollMaterial||!tara||requested||disposed)return
  const preview=tara.image.material.map
  if(preview&&scrollMaterial.map!==preview){
   scrollMaterial.map=preview;scrollMaterial.color.set(0xffffff);scrollMaterial.needsUpdate=true
   onTexture()
  }
  if(!tara.artwork.image_hd||!preview||Math.hypot(camera.position.x,camera.position.z)>12||camera.position.z>1.3)return
  requested=true
  const material=scrollMaterial
  new T.TextureLoader().load(assetUrl(tara.artwork.image_hd),texture=>{
   if(disposed){texture.dispose();return}
   texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=5;sharpImage=texture
   material.map=texture;material.color.set(0xffffff);material.needsUpdate=true;onTexture()
  },undefined,()=>{})
 }
 return {screens:sharedSurfaces,update,textileStudy,dispose(){disposed=true;sharpImage?.dispose()}}
}
function batchWallDetails(group:T.Group,shared:T.BufferGeometry[]){
 const batches=new Map<T.BufferGeometry,Map<T.Material,T.Mesh[]>>()
 group.updateMatrixWorld(true)
 group.traverse(object=>{
  if(!(object instanceof T.Mesh)||object instanceof T.InstancedMesh||!shared.includes(object.geometry)||
   Array.isArray(object.material)||Object.keys(object.userData).length)return
  const groups=batches.get(object.geometry)??new Map<T.Material,T.Mesh[]>()
  const meshes=groups.get(object.material)??[]
  meshes.push(object);groups.set(object.material,meshes);batches.set(object.geometry,groups)
 })
 for(const [geometry,materials] of batches){
  for(const [material,meshes] of materials){
   if(meshes.length<3)continue
   const instances=new T.InstancedMesh(geometry,material,meshes.length)
   meshes.forEach((mesh,i)=>{instances.setMatrixAt(i,mesh.matrixWorld);mesh.removeFromParent()})
   group.add(instances)
  }
 }
}
