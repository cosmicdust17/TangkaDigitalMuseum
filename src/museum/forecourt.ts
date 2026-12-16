import * as T from 'three'
import { paint } from './paint'

const fullTurn=Math.PI*2
const wrap=(x:number)=>Math.atan2(Math.sin(x),Math.cos(x))
const peaks=[
 {angle:.16,width:.25,height:104},
 {angle:.89,width:.34,height:152},
 {angle:1.82,width:.40,height:120},
 {angle:2.82,width:.48,height:160},
 {angle:3.51,width:.32,height:108},
 {angle:4.45,width:.45,height:154},
 {angle:5.54,width:.32,height:127}
]

function panorama(){
 const sky=paint(3072,1536,c=>{
  const {width,height}=c.canvas
  const gradient=c.createLinearGradient(0,0,0,height)
  for(const [stop,color] of [[0,'#7893a5'],[.30,'#adc4cb'],[.47,'#f3e8d4'],[.52,'#dedac6'],[.64,'#929e89'],[1,'#728a76']] as const)
   gradient.addColorStop(stop,color)
  c.fillStyle=gradient;c.fillRect(0,0,width,height)
  const ray=c.createRadialGradient(width*.68,645,0,width*.68,645,300)
  ray.addColorStop(0,'#fff8dd');ray.addColorStop(1,'#fff8dd00')
  c.fillStyle=ray;c.fillRect(0,0,width,height)
  for(const layer of [
   {base:820,offset:.09,size:1.35,top:'#8999a5',baseColor:'#d5d4c7'},
   {base:843,offset:1.02,size:.91,top:'#698b8b',baseColor:'#bccec2'},
   {base:870,offset:2.51,size:.59,top:'#557b73',baseColor:'#a9ba9e'}
  ]){
   const ridge=(x:number)=>{
    const a=x/width*fullTurn
    let shoulder=9*Math.sin(a*7+layer.offset)+5*Math.sin(a*23+layer.offset)+2.5*Math.cos(a*71)
    for(const p of peaks){
     const dx=wrap(a-p.angle-layer.offset)
     const ridgeWidth=p.width*(dx>0?1.25:.78)
     shoulder+=p.height*Math.exp(-Math.pow(Math.abs(dx)/ridgeWidth,1.52))
    }
    return layer.base-shoulder*layer.size
   }
   c.beginPath();c.moveTo(0,915)
   for(let x=0;x<=width;x+=3)c.lineTo(x,ridge(x))
   c.lineTo(width,915);c.closePath()
   c.save();c.clip()
   const mountain=c.createLinearGradient(0,610,0,890)
   mountain.addColorStop(0,layer.top);mountain.addColorStop(.4,layer.top);mountain.addColorStop(1,layer.baseColor)
   c.fillStyle=mountain;c.fillRect(0,575,width,340)
   for(let j=0;j<127;j++){
    const x=j/127*width,x2=x+10+16*Math.sin(j*33)
    const y=ridge(x)+4,d=26+55*(.5+.5*Math.sin(j*2.6))
    const face=c.createLinearGradient(x,y,x2-16,y+d)
    face.addColorStop(0,j%3===0?'#fff0d668':'#3b596154')
    face.addColorStop(.6,j%3===0?'#e6dfce32':'#3b596127')
    face.addColorStop(1,'#a9bcba00')
    c.fillStyle=face
    c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x-6,y+d*.34,x2-23,y+d*.71,x2-38,y+d)
    c.quadraticCurveTo(x2-14,y+d*.83,x2+2,y+d*.69);c.quadraticCurveTo(x-4,y+d*.48,x,y);c.fill()
   }
   c.restore()
   const haze=c.createLinearGradient(0,layer.base-52,0,layer.base+47)
   haze.addColorStop(0,'#e7e2ce00');haze.addColorStop(.52,'#e7e2ce91');haze.addColorStop(1,'#e7e2ce00')
   c.fillStyle=haze;c.fillRect(0,layer.base-52,width,100)
  }
 })
 sky.mapping=T.EquirectangularReflectionMapping
 return sky
}

export function forecourt(scene:T.Scene){
 scene.background=panorama()
 const ground=paint(512,512,c=>{
  c.fillStyle='#b7beb0';c.fillRect(0,0,512,512)
  for(let i=0;i<58;i++){
   const x=i*139%512,y=i*263%512
   const shade=c.createRadialGradient(x,y,0,x,y,68)
   shade.addColorStop(0,i%2?'#758c755d':'#e7d8b84d');shade.addColorStop(1,'#98a49300')
   c.fillStyle=shade;c.fillRect(x-68,y-68,136,136)
  }
 })
 const garden=new T.Mesh(new T.CircleGeometry(116,96),new T.MeshBasicMaterial({map:ground}))
 garden.rotation.x=-Math.PI/2;garden.position.y=-.42;scene.add(garden)

 const tile=paint(256,256,c=>{
  c.fillStyle='#c1b39d';c.fillRect(0,0,256,256)
  for(let i=0;i<4;i++){
   c.fillStyle=['#d6c7b1','#cbbda8','#d3c5b2','#d8c9b4'][i]
   c.fillRect(2,i*64+2,252,60)
  }
  for(let i=0;i<7200;i++){
   c.fillStyle=i%2?'#5d4f391e':'#fff8e51d'
   c.fillRect(i*137.013%256,i*79.021%256,1+i%3,1)
  }
 })
 tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.repeat.set(13,2.1)
 const plaza=new T.Mesh(new T.PlaneGeometry(40.4,16),new T.MeshStandardMaterial({map:tile,roughness:.93}))
 plaza.rotation.x=-Math.PI/2;plaza.position.set(0,-.032,27);plaza.receiveShadow=true;scene.add(plaza)
 const slab=new T.Mesh(new T.BoxGeometry(40.4,.37,16),new T.MeshStandardMaterial({color:0x9d917c,roughness:1}))
 slab.position.set(0,-.222,27);scene.add(slab)
 const inlay=new T.MeshStandardMaterial({color:0x987a4c,metalness:.25,roughness:.6})
 const path=new T.CatmullRomCurve3([new T.Vector3(-8.1,-.018,34.8),new T.Vector3(-6.15,-.018,30.4),new T.Vector3(-2.8,-.018,26.9),new T.Vector3(0,-.018,23),new T.Vector3(0,-.018,19.03)])
 for(const side of [-1,1]){
  const points=path.getPoints(48).map((p,i)=>{
   const tangent=path.getTangent(i/48)
   return p.add(new T.Vector3(-tangent.z,0,tangent.x).multiplyScalar(side*1.58))
  })
  const edge=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),48,.019,5,false),inlay)
  scene.add(edge)
 }
 const emblem=new T.Group();emblem.position.set(-3.15,-.019,27.34);scene.add(emblem)
 for(const radius of [1.1,1.29]){
  const ring=new T.Mesh(new T.RingGeometry(radius-.012,radius,64),inlay)
  ring.rotation.x=-Math.PI/2;emblem.add(ring)
 }
 const petal=new T.Shape()
 petal.moveTo(0,.1);petal.quadraticCurveTo(-.34,.45,0,.95);petal.quadraticCurveTo(.34,.45,0,.1)
 const petalGeo=new T.ShapeGeometry(petal)
 for(let i=0;i<8;i++){
  const p=new T.Mesh(petalGeo,inlay);p.rotation.set(-Math.PI/2,0,i*Math.PI/4,'XYZ');emblem.add(p)
 }

 const gardens:[number,number,number][]=[
  [-15,36,1.25],[-8,36,.68],[9,36,.84],[16,36,1.1],
  [-25,23,1.6],[28,16,1.8],[-24,-6,1.5],[24,-6,1.3],[-14,-20,1.2],[12,-22,1.4]
 ]
 const earth=new T.MeshStandardMaterial({color:0x688678,roughness:1,flatShading:false})
 const brush=new T.MeshStandardMaterial({color:0xffffff,roughness:1,flatShading:true})
 const bank=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),earth,gardens.length)
 const shrubs=new T.InstancedMesh(new T.IcosahedronGeometry(1,2),brush,gardens.length*26)
 const matrix=new T.Object3D()
 const hues=[0x4a6b59,0x678377,0x879a74,0x8e9572,0x607969,0xa6a17b,0x907b66].map(c=>new T.Color(c))
 for(const [i,[x,z,scale]] of gardens.entries()){
  matrix.position.set(x,-.8,z);matrix.rotation.set(0,i*.7,0);matrix.scale.set(4.8*scale,.83*scale,1.8*scale);matrix.updateMatrix();bank.setMatrixAt(i,matrix.matrix)
  for(let k=0;k<26;k++){
   const angle=k*2.399+i,dist=Math.sqrt((k+.5)/26),size=(.34+((k*31+i*13)%19)/39)*scale
   matrix.position.set(x+Math.cos(angle)*4.2*dist*scale,-.11+size*.55,z+Math.sin(angle)*1.38*dist*scale)
   matrix.rotation.set(0,k*.84,0);matrix.scale.set(size,size*(.76+((k+5)%6)*.16),size*.72);matrix.updateMatrix()
   shrubs.setMatrixAt(i*26+k,matrix.matrix);shrubs.setColorAt(i*26+k,hues[(i+k*3)%hues.length])
  }
 }
 scene.add(bank,shrubs)
 const pineLocations:[number,number,number][]=[[-21.9,21.0,1.18],[22.2,24.1,.96],[-19.1,35.55,.78],[21.6,9.8,1.37]]
 const bark=new T.MeshStandardMaterial({color:0x645743,roughness:1})
 const needles=new T.MeshStandardMaterial({color:0xffffff,roughness:1})
 const canopies=new T.InstancedMesh(new T.IcosahedronGeometry(1,2),needles,pineLocations.length*45)
 const twig=new T.CylinderGeometry(.65,1,1,8)
 const up=new T.Vector3(0,1,0)
 const branchHues=[0x425d4d,0x54725d,0x5d755e,0x647c67,0x809070].map(c=>new T.Color(c))
 function branch(from:T.Vector3,to:T.Vector3,r:number){
  const part=new T.Mesh(twig,bark),delta=to.clone().sub(from)
  part.position.copy(from).add(to).multiplyScalar(.5)
  part.quaternion.setFromUnitVectors(up,delta.clone().normalize())
  part.scale.set(r,delta.length(),r);scene.add(part)
 }
 for(const [i,[x,z,scale]] of pineLocations.entries()){
  const root=new T.Vector3(x,-.40,z),crown=new T.Vector3(x+.43*scale,4.5*scale,z-.24*scale)
  branch(root,crown,.17*scale)
  for(let level=0;level<5;level++){
   const angle=i+level*2.43,r=(2.2-level*.34)*scale,y=(2.4+level*.48)*scale
   const tip=new T.Vector3(x+Math.cos(angle)*r,y,z+Math.sin(angle)*r)
   branch(new T.Vector3(x+.13*scale,y-.42*scale,z),tip,.067*scale)
   for(let j=0;j<9;j++){
    const a=j*2.39,k=i*45+level*9+j
    const width=(.38+(j*5%9)*.063)*scale
    matrix.position.set(tip.x+Math.cos(a)*width*.83,tip.y+.15*scale+Math.sin(j*4)*.16,tip.z+Math.sin(a)*width*.9)
    matrix.rotation.set(.13,a,.12)
    matrix.scale.set(width*1.31,width*.43,width*.83)
    matrix.updateMatrix();canopies.setMatrixAt(k,matrix.matrix)
    canopies.setColorAt(k,branchHues[(j+level)%branchHues.length])
   }
  }
 }
 scene.add(canopies)
}
