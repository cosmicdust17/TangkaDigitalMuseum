import * as T from 'three'
import { assetUrl, type Artwork } from '../types'
import { entranceCases, kesiBay } from './layout'
import { paint } from './paint'

const frontZ=13.846
const silkColor=0xe5d0ac

export const kesiArtwork:Artwork={
 id:'met-78284',
 title:'八吉祥经夹',
 title_en:'Sutra Cover with Eight Buddhist Treasures',
 image:'artworks/met-78284-kesi.jpg',width:1200,height:373,
 period:'18世纪 · 清代',region:'中国',
 material:'丝与金属线 · 缂丝',craft_type:'织造',category:'工艺织物',
 craft_note:'这件缂丝以莲座和缠枝纹串联八种吉祥图案。',
 description:'经夹中央排列八吉祥图案，外围围绕龙纹边饰。',
 looking_guide:'从中央横列寻找莲花、宝瓶与法轮，留意单个纹样如何通过飘带连成一幅。',
 cultural_meaning:'',interpretation_basis:'依据大都会艺术博物馆公开馆藏档案。',
 dimensions:'14.6 × 52.4 cm',museum:'大都会艺术博物馆',accession_number:'2012.559',
 credit_line:'Purchase, Barbara and William Karatz Gift, in honor of James C. Y. Watt, 2012',
 metadata_source:'The Met Collection',
 image_rights:'The Metropolitan Museum of Art · Public Domain',
 source_url:'https://www.metmuseum.org/art/collection/search/78284'
}

export function interiorEntrance(scene:T.Scene,plaster:T.Material,onTexture:()=>void){
 const room=new T.Group();room.name='缂丝与文创展龛';scene.add(room)
 const cube=new T.BoxGeometry(),quad=new T.PlaneGeometry()
 const oak=new T.MeshStandardMaterial({color:0x6d5746,roughness:.72})
 const walnut=new T.MeshStandardMaterial({color:0x473a32,roughness:.76})
 const gold=new T.MeshStandardMaterial({color:0xab8858,metalness:.41,roughness:.58})
 const stone=new T.MeshStandardMaterial({color:silkColor,roughness:1})
 const jade=new T.MeshStandardMaterial({color:0x485959,roughness:.88})
 const tobacco=new T.MeshStandardMaterial({color:0x553f3a,roughness:.83})

 function solid(material:T.Material,x:number,y:number,z:number,w:number,h:number,d:number){
  const mesh=new T.Mesh(cube,material);mesh.scale.set(w,h,d);mesh.position.set(x,y,z);room.add(mesh)
  return mesh
 }
 function face(material:T.Material,x:number,y:number,z:number,w:number,h:number){
  const mesh=new T.Mesh(quad,material);mesh.rotation.y=Math.PI
  mesh.scale.set(w,h,1);mesh.position.set(x,y,z);room.add(mesh)
  return mesh
 }
 function wash(width:number){
  const map=paint(192,128,c=>{
   const gradient=c.createRadialGradient(96,8,2,96,8,129)
   gradient.addColorStop(0,'#fff0d7b5');gradient.addColorStop(.45,'#f2d4a960');gradient.addColorStop(1,'#f3d6b500')
   c.fillStyle=gradient;c.fillRect(0,0,192,128)
  })
  map.anisotropy=2
  return new T.MeshBasicMaterial({map,transparent:true,opacity:width>7?.37:.51,depthWrite:false})
 }

 function wallSpan(from:number,to:number,bottom:number,top:number){
  if(to<=from||top<=bottom)return
  solid(plaster,(from+to)/2,(bottom+top)/2,13.982,to-from,top-bottom,.272)
 }
 for(const [side,start,end] of [[-1,-20,-2.35],[1,2.35,20]] as const){
  let previous:number=start
  for(const bay of side<0?[kesiBay]:entranceCases){
   wallSpan(previous,bay.left,0,5.40)
   wallSpan(bay.left,bay.right,0,bay.bottom)
   wallSpan(bay.left,bay.right,bay.top,5.40)
   previous=bay.right
  }
  wallSpan(previous,end,0,5.40)
  const center=(start+end)/2,w=end-start
  for(const [y,material,h] of [[.23,oak,.09],[4.41,oak,.105],[4.50,gold,.045],[5.34,oak,.16]] as const)
   solid(material,center,y,frontZ-.035,w,h,.09)
 }

 function niche(bay:{left:number;right:number;bottom:number;top:number;depth:number},lining:T.Material){
  const width=bay.right-bay.left
  const center=(bay.left+bay.right)/2,height=bay.top-bay.bottom
  const y=(bay.top+bay.bottom)/2,backZ=frontZ+bay.depth
  solid(lining,center,y,backZ,width,height,.07)
  for(const x of [bay.left,bay.right])solid(oak,x,y,frontZ+bay.depth/2,.052,height,bay.depth)
  solid(walnut,center,bay.top,frontZ+bay.depth/2,width,.063,bay.depth)
  solid(oak,center,bay.bottom,frontZ+bay.depth/2,width,.092,bay.depth+.11)
  for(const edge of [bay.left,bay.right])solid(gold,edge,y,frontZ-.018,.031,height+.05,.026)
  for(const edge of [bay.bottom,bay.top])solid(gold,center,edge,frontZ-.022,width+.035,.029,.023)
  solid(stone,center,bay.bottom+.123,frontZ-.025,width-.08,.027,.022)
  const membrane=face(wash(width),center,y+.13,backZ-.049,width-.065,height-.31)
  membrane.renderOrder=1
  const diffuser=new T.MeshBasicMaterial({color:0xffe6bc})
  solid(diffuser,center,bay.top-.047,frontZ+.19,width-.40,.025,.058)
  return {width,center,y,backZ}
 }

 const textile=niche(kesiBay,stone)
 const imageY=textile.y+.04
 const imageW=8.82,imageH=imageW*kesiArtwork.height/kesiArtwork.width
 solid(walnut,textile.center,imageY,textile.backZ-.084,imageW+.13,imageH+.125,.04)
 const fabric=new T.TextureLoader().load(assetUrl(kesiArtwork.image),onTexture)
 fabric.colorSpace=T.SRGBColorSpace;fabric.anisotropy=4
 const cloth=face(new T.MeshBasicMaterial({map:fabric}),textile.center,imageY,textile.backZ-.112,imageW,imageH)
 cloth.userData.referenceArtwork=kesiArtwork
 const caption=paint(512,86,c=>{
  c.fillStyle='#eddbc0';c.fillRect(0,0,512,86)
  c.fillStyle='#4d3b2b';c.font='600 40px SimSun,serif';c.textAlign='center';c.textBaseline='middle'
  c.fillText('八吉祥经夹',256,45)
 })
 face(new T.MeshBasicMaterial({map:caption}),textile.center,kesiBay.bottom+.20,frontZ-.034,1.44,.242)
  .userData.referenceArtwork=kesiArtwork

 for(const [i,bay] of entranceCases.entries()){
  const detail=niche(bay,i===1?tobacco:jade)
  const labelText=['莲华','法轮','宝瓶'][i]
  const label=paint(256,80,c=>{
   c.fillStyle='#e6d6bb';c.fillRect(0,0,256,80)
   c.fillStyle='#3b312b';c.font='600 42px SimSun,serif';c.textAlign='center';c.textBaseline='middle'
   c.fillText(labelText,128,42)
  })
  face(new T.MeshBasicMaterial({map:label}),detail.center,bay.bottom+.115,frontZ-.055,.77,.231)
   .userData.ornament=bay.ornament
  solid(walnut,bay.center,bay.top-.082,bay.objectZ,.18,.064,.12)
 }

 // The interior opening ends in a thin timber lintel with simple vertical jambs.
 for(const side of [-1,1])
  solid(oak,side*2.39,2.22,13.91,.15,4.44,.27)
 solid(plaster,0,4.93,13.982,4.72,.98,.272)
 solid(oak,0,4.44,13.90,4.9,.18,.28)
 solid(gold,0,4.345,13.775,4.76,.028,.060)
 return fabric
}

