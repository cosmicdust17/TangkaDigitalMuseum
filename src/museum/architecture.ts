import * as T from 'three'
import {arcs,desks,polar,seats,tables} from './layout'
import {paint,medallion,textile,floor,wall,mountains} from './paint'
import type {Exhibit} from './exhibits'

const tau=Math.PI*2
export function architecture(scene:T.Scene,exhibits:Exhibit[]){
 const gold=new T.MeshStandardMaterial({color:0xc9a34a,metalness:.52,roughness:.34})
 const wood=new T.MeshStandardMaterial({color:0x46352c,roughness:.65})
 const red=new T.MeshStandardMaterial({color:0x8f2d2d})
 const blue=new T.MeshStandardMaterial({color:0x203746})
 const glow=new T.MeshBasicMaterial({color:0xffdb95})
 const glass=new T.MeshStandardMaterial({color:0x10202a,metalness:.36,roughness:.19})
 const surface=(map:T.Texture)=>new T.MeshBasicMaterial({map,side:T.DoubleSide})
 const fabric=surface(textile()),mural=surface(wall()),pattern=surface(medallion())
 const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry()
 function mesh(parent:T.Object3D,g:T.BufferGeometry,m:T.Material,x:number,y:number,z:number){
  const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o
 }
 function box(parent:T.Object3D,m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number){
  const o=mesh(parent,cube,m,x,y,z);o.scale.set(w,h,d);return o
 }
 function panel(parent:T.Object3D,m:T.Material,x:number,y:number,z:number,w:number,h:number){
  const o=mesh(parent,plane,m,x,y,z);o.scale.set(w,h,1);return o
 }
 function drum(parent:T.Object3D,m:T.Material,r:number,y:number,h:number,x=0,z=0){
  return mesh(parent,new T.CylinderGeometry(r,r,h,72),m,x,y,z)
 }
 function disk(parent:T.Object3D,m:T.Material,r:number,y:number){
  const o=mesh(parent,new T.CircleGeometry(r,96),m,0,y,0);o.rotation.x=-Math.PI/2;return o
 }
 function sign(title:string,sub:string){
  return surface(paint(1024,176,c=>{
   c.fillStyle='#142833';c.fillRect(0,0,1024,176)
   c.strokeStyle='#c9a34a';c.lineWidth=3;c.strokeRect(7,7,1010,162)
   c.textAlign='center';c.fillStyle='#f5dcac';c.font='bold 70px SimSun,serif';c.fillText(title,512,85,980)
   c.font='32px Georgia';c.fillStyle='#d9b96f';c.fillText(sub,512,142,980)
  }))
 }
 // Unit boxes share a single draw call for each run of brass fins.
 function fins(points:T.Matrix4[]){
  const ribs=new T.InstancedMesh(cube,gold,points.length)
  points.forEach((p,i)=>ribs.setMatrixAt(i,p));scene.add(ribs)
 }
 const paving=mesh(scene,new T.PlaneGeometry(2048/48,2048/48),
  new T.MeshStandardMaterial({map:floor(),roughness:.58,metalness:.12}),0,0,128/48)
 paving.rotation.x=-Math.PI/2;paving.receiveShadow=true
 box(scene,wood,0,-.22,0,40.55,.42,28.55)
 for(const [x,z,w,angle] of [[0,-14,40,0],[-20,0,28,Math.PI/2],[20,0,28,-Math.PI/2],[-11.2,14,17.6,Math.PI],[11.2,14,17.6,Math.PI]]){
  const g=new T.Group();scene.add(g);g.position.set(x,0,z);g.rotation.y=angle
  box(g,mural,0,2.65,0,w,5.3,.28)
  for(const y of [.18,4.38,5.26])box(g,gold,0,y,0,w,.09,.37)
  for(const y of [.28,4.48])box(g,glow,0,y,0,w,.045,.38)
  for(let i=0;i<4;i++)box(g,fabric,(i-1.5)*w/4,4.88,0,w/4,.63,.35)
 }
 for(const s of [-1,1]){
  const x=2.48*s
  box(scene,red,x,2.54,14,.56,5.08,.84)
  for(const y of [.23,.5,3.92,4.16,4.98])box(scene,gold,x,y,14,.75,.13,1)
  for(const dx of [-.2,.2])box(scene,glow,x+dx,2.18,14.43,.032,3.4,.05)
  const p=panel(scene,fabric,x,2.2,14.46,3.3,.37);p.rotation.z=Math.PI/2
 }
 box(scene,red,0,4.62,14,5.9,1.18,1)
 for(const y of [4,5.17])box(scene,glow,0,y,14,6.1,.07,1.08)
 panel(scene,sign('唐 卡 数 字 展 馆','T A N G K A    /    D I G I T A L    M U S E U M'),0,4.6,14.52,5.2,.92)

 // Curved layers share the same radius and arc as the plan and collision segments.
 arcs.forEach((a,i)=>{
  function arc(m:T.Material,offset:number,y:number,h:number){
   const r=a.r-offset
   const g=new T.PlaneGeometry(1,h,80,1),pos=g.attributes.position
   for(let v=0;v<pos.count;v++){
    const theta=pos.getX(v)*a.span*2
    pos.setXYZ(v,r*Math.sin(theta),pos.getY(v),-r*Math.cos(theta))
   }
   g.computeVertexNormals()
   return mesh(scene,g,m,a.x,y,a.z)
  }
  arc(mural,0,2.58,5.16);arc(mural,-.16,2.58,5.16)
  for(const y of [.36,4.82]){
   arc(fabric,.015,y,.53);arc(fabric,-.18,y,.53)
   for(const dy of [-.29,.29])arc(glow,.04,y+dy,.045)
  }
  const cap=new T.RingGeometry(a.r-.08,a.r+.2,80,1,Math.PI/2-a.span,2*a.span)
  const rim=mesh(scene,cap,gold,a.x,5.17,a.z);rim.rotation.x=-Math.PI/2
  for(const angle of [-a.span,a.span]){
   const [x,z]=polar(a,angle)
   drum(scene,red,.21,2.6,5.2,x,z)
   for(const y of [.25,.55,4.55,4.95])drum(scene,gold,.245,y,.12,x,z)
  }
  if(i===0)arc(surface(mountains()),.065,2.58,3.76)
  if(i===3||i===1){
   const list:T.Matrix4[]=[]
   for(let j=-34;j<=34;j++){
    const angle=j*a.span/35
    if(i===3&&Math.abs(j)<10)continue
    const [x,z]=polar(a,angle,.09)
    list.push(new T.Matrix4().makeRotationY(-angle).scale(new T.Vector3(.042,3.8,.075)).setPosition(x,2.57,z))
   }
   fins(list)
  }
 })
 const canopy=new T.Group();scene.add(canopy)
 disk(scene,pattern,4.55,.018)
 for(const [r,y,h,m] of [[1.72,.11,.19,gold],[1.58,.24,.1,glow],[1.6,.62,.7,wood],[1.65,.93,.08,glow],[1.7,1,.1,gold]] as const)
  drum(scene,m,r,y,h)
 disk(scene,pattern,1.68,1.06)
 // Layered convex crown and recessed patterned soffit.
 for(let j=0;j<5;j++){
  const r=5.22-j*.88,y=5.41+j*.32
  drum(canopy,j%2?red:blue,r,y,.29)
  drum(canopy,glow,r+.014,y-.096,.052)
  drum(canopy,gold,r+.03,y+.095,.085)
  disk(canopy,pattern,r,y+.151)
 }
 disk(canopy,pattern,5.21,5.258)
 for(const r of [1.3,3.45,4.86,5.14]){
  const rim=mesh(canopy,new T.TorusGeometry(r,.038,8,112),glow,0,5.22,0)
  rim.rotation.x=Math.PI/2
 }
 const screens:T.Mesh[]=[]
 function projection(parent:T.Object3D,index:number,x:number,y:number,z:number,h:number,detail=false){
  const e=exhibits[index],w=h*e.artwork.width/e.artwork.height
  const o=panel(parent,e.image.material,x,y,z,w,h)
  o.userData={id:e.artwork.id,detail};screens.push(o);return o
 }
 for(const [index,angle] of [[6,-.74],[10,0],[7,.74]]){
  const [x,z]=polar(arcs[0],angle,.39),g=new T.Group()
  g.position.set(x,2.58,z);g.rotation.y=-angle;scene.add(g)
  const h=index===10?3.48:2.75
  box(g,gold,0,0,0,h*exhibits[index].artwork.width/exhibits[index].artwork.height+.1,h+.1,.06)
  projection(g,index,0,0,.04,h)
 }
 const top=projection(scene,6,0,1.07,0,2.04);top.rotation.x=-Math.PI/2
 for(const [i,[x,z]] of desks.entries()){
  const g=new T.Group();scene.add(g);g.position.set(x,0,z)
  box(g,gold,0,.09,0,1.78,.16,1)
  box(g,blue,0,.69,0,1.42,1.12,.75)
  box(g,glow,0,.25,0,1.45,.036,.78)
  const head=new T.Group();g.add(head);head.position.y=1.43;head.rotation.x=-.91
  box(head,gold,0,0,0,2.48,1.5,.14)
  box(head,glass,0,0,.05,2.43,1.45,.09)
  projection(head,10+i*2,-.59,0,.101,1.3,true)
  panel(head,sign('局 部 鉴 赏  +','CLICK   /   ZOOM'),.57,.04,.105,1.1,.32)
  g.traverse(o=>{if(o instanceof T.Mesh){o.userData={id:exhibits[10+i*2].artwork.id,detail:true};screens.push(o)}})
 }
 panel(scene,sign('05    数 字 鉴 赏','DETAIL   /   SELECT A SCREEN'),-14,4.79,3.62,4.25,.72)
 tables.forEach(([x,z],i)=>{
  const e=exhibits[[3,5,6,0,19][i]],a=e.artwork
  const g=new T.Group();g.position.set(x,3.52,z-.86);scene.add(g)
  const plaque=paint(768,508,c=>{
   c.fillStyle='#f2e6cf';c.fillRect(0,0,768,508)
   c.fillStyle='#8f2d2d';c.font='bold 49px SimSun';c.fillText(a.title,32,75,710)
   c.fillStyle='#46352c';c.font='31px Georgia';c.fillText(a.period+'   /   '+a.accession_number,34,132,700)
   c.font='32px Microsoft YaHei';c.fillText(a.craft_type,34,193,695)
   const lines=a.looking_guide.slice(0,60).match(/.{1,20}/g)||[]
   lines.forEach((line,j)=>c.fillText(line,34,265+j*54,697))
   c.font='27px Georgia';c.fillText('THE MET   ·   OPEN ACCESS    /    '+a.id,34,472)
  })
  const p=panel(g,surface(plaque),0,0,0,2.84,1.88);p.userData.id=a.id;screens.push(p)
  for(const dx of [-1.42,1.42])box(g,gold,dx,0,0,.045,1.95,.065)
 })
 for(const [x,z] of seats){
  drum(scene,wood,.63,.29,.56,x,z);drum(scene,gold,.67,.54,.07,x,z)
  const cushion=mesh(scene,new T.SphereGeometry(.72,36,18),new T.MeshStandardMaterial({color:0xd2aa78}),x,.64,z)
  cushion.scale.y=.24
 }
 for(const x of [10.3,17.8]){
  drum(scene,wood,.8,.29,.55,x,-10.4);drum(scene,gold,.83,.55,.06,x,-10.4)
  const leaves=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:0x507353,flatShading:true}),75)
  for(let i=0;i<75;i++){
   const y=.9+(i%7)*.37,a=i*2.4,r=(3.9-y)*.33
   leaves.setMatrixAt(i,new T.Matrix4().makeRotationY(a).scale(new T.Vector3(.42,.27,.34)).setPosition(x+r*Math.sin(a),y,-10.4+r*Math.cos(a)))
  }
  scene.add(leaves);drum(scene,wood,.15,1.75,2.5,x,-10.4)
 }
 scene.add(new T.HemisphereLight(0xfff0dc,0xb99880,1.56))
 const sun=new T.DirectionalLight(0xffdfad,2.08)
 sun.position.set(-8,18,10);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-25,right:25,top:24,bottom:-24,near:.1,far:64})
 sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.025;sun.shadow.bias=-.0003
 scene.add(sun)
 for(const [x,z] of [[0,0],[-14,6],[14,-10],[-12,-9],[14,4],[0,14]]){
  const light=new T.PointLight(0xffbb68,21,9,1.7);light.position.set(x,4.5,z);scene.add(light)
 }
 return {canopy,screens,sun}
}
