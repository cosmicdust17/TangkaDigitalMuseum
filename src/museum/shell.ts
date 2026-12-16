import * as T from 'three'

const tau=Math.PI*2
import { porchZ } from './layout'

export function museumShell(scene:T.Scene,pattern:T.MeshBasicMaterial){
 const roof=new T.Group();roof.name='屋顶与天窗';scene.add(roof)
 const facade=new T.Group();facade.name='前庭立面';scene.add(facade)
 const cube=new T.BoxGeometry()
 const shadeWood=new T.MeshStandardMaterial({color:0x463733,roughness:.87})
 const wood=new T.MeshStandardMaterial({color:0x785444,roughness:.78})
 const stone=new T.MeshStandardMaterial({color:0xd3bea2,roughness:.94})
 const chalk=new T.MeshStandardMaterial({color:0xe8d7ba,roughness:.92,side:T.DoubleSide})
 const brass=new T.MeshStandardMaterial({color:0x987544,metalness:.29,roughness:.54})
 const slate=new T.MeshStandardMaterial({color:0x36484a,roughness:.88,side:T.DoubleSide})
 const paleLight=new T.MeshBasicMaterial({color:0xf0dfb9,side:T.DoubleSide})
 const slatLight=new T.MeshStandardMaterial({color:0xac865b,roughness:.68})

 function box(parent:T.Object3D,m:T.Material,w:number,h:number,d:number,x:number,y:number,z:number){
  const part=new T.Mesh(cube,m);part.scale.set(w,h,d);part.position.set(x,y,z);parent.add(part);return part
 }
 function surface(parent:T.Object3D,mat:T.Material,vertices:number[],indices:number[]){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,mat);parent.add(mesh);return mesh
 }
 function ring(r1:number,r2:number,y:number,mat:T.Material){
  const mesh=new T.Mesh(new T.RingGeometry(r1,r2,96),mat)
  mesh.rotation.x=-Math.PI/2;mesh.position.y=y;roof.add(mesh)
  return mesh
 }
 type Beam={from:T.Vector3;to:T.Vector3;w:number;d:number}
 function beams(parent:T.Object3D,material:T.Material,list:Beam[]){
  const mesh=new T.InstancedMesh(cube,material,list.length)
  const object=new T.Object3D(),direction=new T.Vector3(),up=new T.Vector3(0,1,0)
  list.forEach(({from,to,w,d},i)=>{
   direction.subVectors(to,from)
   object.scale.set(w,direction.length(),d)
   object.quaternion.setFromUnitVectors(up,direction.normalize())
   object.position.copy(from).add(to).multiplyScalar(.5);object.updateMatrix()
   mesh.setMatrixAt(i,object.matrix)
  })
  parent.add(mesh);return mesh
 }
 const point=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)

 function pitchedRoof(center:number,half:number,back:number,front:number,eave:number,crown:number,porch=false){
  const x1=center-half,x2=center+half,top=eave+crown
  for(const edge of [x1,x2]){
   surface(roof,slate,[edge,eave,back, edge,eave,front, center,top,front, center,top,back],[0,1,2,0,2,3])
   surface(roof,chalk,[edge,eave-.15,back, edge,eave-.15,front, center,top-.15,front, center,top-.15,back],[0,1,2,0,2,3])
   box(roof,shadeWood,.18,.30,front-back+.2,edge,eave-.12,(back+front)/2)
   box(roof,brass,.22,.043,front-back+.24,edge,eave-.015,(back+front)/2)
  }
  const edgeBeams:Beam[]=[],rafters:Beam[]=[],standingSeams:Beam[]=[]
  for(const z of (porch?[front]:[back,front])){
   surface(roof,chalk,[x1,eave-.14,z, x2,eave-.14,z, center,top,z],[0,1,2])
   for(const side of [-1,1]){
    edgeBeams.push({from:point(center,top,z),to:point(center+side*half,eave,z),w:.23,d:.18})
   }
  }
  box(roof,shadeWood,.23,.20,front-back+.4,center,top+.035,(back+front)/2)
  const count=Math.ceil(half*2/(porch?.4:.82))
  for(let i=0;i<=count;i++){
   const x=x1+(x2-x1)*i/count,y=top-crown*Math.abs(x-center)/half
   standingSeams.push({from:point(x,y+.035,back),to:point(x,y+.035,front),w:.04,d:.045})
  }
  // Leave the underside visible from just below the entrance and from the plaza.
  for(let z=back+.28;z<front;z+=porch?.57:1.32){
   for(const side of [-1,1]){
    rafters.push({from:point(center,top-.23,z),to:point(center+side*half,eave-.23,z),w:.119,d:.15})
   }
  }
  beams(roof,shadeWood,edgeBeams);beams(roof,slatLight,rafters);beams(roof,brass,standingSeams)
 }
 pitchedRoof(-14.65,6.25,-14.72,17.82,6.17,1.06)
 pitchedRoof(14.65,6.25,-14.72,17.76,6.65,1.14)
 pitchedRoof(0,4.13,14.61,20.20,4.94,1.49,true)

 // The shell closes the space over the circulation ring while the raised dome opens above it.
 const soffit=new T.Shape()
 soffit.moveTo(-20,-14.6);soffit.lineTo(20,-14.6);soffit.lineTo(20,14.6);soffit.lineTo(-20,14.6);soffit.closePath()
 const opening=new T.Path();opening.absarc(0,0,8.31,0,tau,true);soffit.holes.push(opening)
 const hangingOpening=new T.Path();hangingOpening.moveTo(9.45,-13.7);hangingOpening.lineTo(9.45,5.5);hangingOpening.lineTo(19.32,5.5);hangingOpening.lineTo(19.32,-13.7);hangingOpening.closePath();soffit.holes.push(hangingOpening)
 const flat=new T.Mesh(new T.ShapeGeometry(soffit,72),chalk)
 flat.rotation.x=-Math.PI/2;flat.position.y=6.02;roof.add(flat)
 // Short coffered runs overhead and smaller ribs trace the walking route in plan.
 const ceilingRibs:Beam[]=[]
 for(let i=0;i<44;i++){
  const ang=i*tau/44,dx=Math.cos(ang),dz=Math.sin(ang)
  const edge=Math.min(19.65/Math.max(Math.abs(dx),.001),13.55/Math.max(Math.abs(dz),.001))
  if(edge<9||(dx>.49&&dz>-.57))continue
  ceilingRibs.push({from:point(dx*8.40,5.87,dz*8.40),to:point(dx*edge,5.87,dz*edge),w:.12,d:.19})
 }
 beams(roof,wood,ceilingRibs)
 ring(8.16,8.59,5.91,shadeWood);ring(8.21,8.36,5.892,brass);ring(8.26,8.32,5.884,paleLight)

 const profile:[number,number][]=[[8.24,6.02],[8.44,6.24],[8.18,6.48],[7.8,7.35],[7.08,8.24],[6.02,9.14],[4.75,9.93],[3.40,10.48],[2.56,10.85],[2.56,11.15],[1.83,11.56]]
 const shellMesh=new T.Mesh(new T.LatheGeometry(profile.map(([radius,y])=>new T.Vector2(radius,y)),96),chalk)
 roof.add(shellMesh)
 const capProfile=profile.slice(2).map(([r,y])=>new T.Vector2(r+.073,y+.055))
 roof.add(new T.Mesh(new T.LatheGeometry(capProfile,96),slate))
 const radial:Beam[]=[]
 for(let i=0;i<32;i++){
  const a=i*tau/32,c=Math.cos(a),s=Math.sin(a)
  for(let j=0;j<profile.length-1;j++){
   const [r,y]=profile[j],[nr,ny]=profile[j+1]
   radial.push({from:point(c*(r-.10),y-.12,s*(r-.10)),to:point(c*(nr-.10),ny-.12,s*(nr-.10)),w:i%4===0?.16:.074,d:.14})
  }
 }
 beams(roof,wood,radial)
 for(const [r,y] of [[8.3,6.33],[7.89,7.12],[6.35,8.91],[4.76,10.0],[2.61,10.9],[1.86,11.61]]){
  const rim=new T.Mesh(new T.TorusGeometry(r,.091,8,96),brass);rim.rotation.x=Math.PI/2;rim.position.y=y;roof.add(rim)
 }
 const liner=pattern.clone();liner.side=T.DoubleSide
 const medallion=ring(1.54,3.28,10.33,liner);medallion.rotation.z=Math.PI/24
 ring(1.46,1.55,10.35,paleLight)
 const crown=new T.Mesh(new T.CylinderGeometry(2.08,2.58,.23,72,1,true),shadeWood)
 crown.position.y=11.47;roof.add(crown)

 for(const side of [-1,1]){
  const x=side*11.98
  box(facade,stone,16.04,5.10,.56,x,2.55,porchZ)
  box(facade,shadeWood,16.22,.43,.85,x,5.27,porchZ)
  box(facade,brass,16.24,.052,.89,x,5.07,porchZ)
  box(facade,shadeWood,16.24,.21,.84,x,.21,porchZ)
  box(facade,stone,.57,5.10,2.87,side*19.98,2.55,15.15)
  box(facade,stone,.50,5.10,2.87,side*3.99,2.55,15.15)
  for(const spacing of [4.46,9.04,13.56,19.54]){
   box(facade,wood,.28,4.91,.24,side*spacing,2.52,porchZ+.33)
   box(facade,brass,.32,.061,.28,side*spacing,4.77,porchZ+.36)
  }
  // Spaced timber battens add real relief and deep joints along the approach.
  const battens:Beam[]=[]
  for(let i=0;i<15;i++){
   const xx=side*(15.45+i*.235)
   battens.push({from:point(xx,.64,porchZ+.37),to:point(xx,4.48,porchZ+.37),w:.08,d:.13})
  }
  beams(facade,shadeWood,battens)
  box(facade,shadeWood,3.76,.13,.28,side*17.08,4.52,porchZ+.33)
  box(facade,shadeWood,.43,4.83,.47,side*3.69,2.57,19.58).castShadow=true
  box(facade,stone,.67,.25,.70,side*3.69,.18,19.58)
  box(facade,brass,.55,.055,.59,side*3.69,4.56,19.58)
 }
 box(facade,shadeWood,7.55,.26,.44,0,4.80,19.60).castShadow=true
 box(facade,wood,7.52,.16,.48,0,4.54,19.60)
 box(facade,brass,6.95,.04,.08,0,4.46,19.84)
 box(facade,shadeWood,4.78,.43,.16,0,4.61,14.94)
 box(facade,brass,4.76,.036,.19,0,4.82,14.94)
 return roof
}

export function mezzanine(scene:T.Scene){
 const group=new T.Group();group.name='悬挂区夹层';scene.add(group)
 const wood=new T.MeshStandardMaterial({color:0x76594a,roughness:.82})
 const pale=new T.MeshStandardMaterial({color:0xd8c5a9,roughness:.92})
 const trim=new T.MeshStandardMaterial({color:0x9c7f52,metalness:.27,roughness:.62})
 const cube=new T.BoxGeometry()
 const beam=(m:T.Material,w:number,h:number,d:number,x:number,y:number,z:number)=>{
  const mesh=new T.Mesh(cube,m);mesh.scale.set(w,h,d);mesh.position.set(x,y,z);group.add(mesh);return mesh
 }
 // A shallow lookout spans the entry edge of the hanging gallery.
 beam(wood,6.36,.27,3.05,14,4.12,10.98)
 beam(pale,6.30,.036,2.99,14,4.276,10.98)
 beam(trim,6.39,.059,.13,14,4.21,9.44)
 for(const x of [10.98,17.02]){
  beam(wood,.24,4.03,.26,x,2.015,12.33)
  beam(pale,.43,.16,.44,x,.09,12.33)
  beam(wood,.075,.98,2.94,x,4.775,10.99)
 }
 for(const y of [4.40,5.29])beam(wood,6.28,.067,.08,14,y,9.52)
 const balusters=new T.InstancedMesh(cube,trim,23)
 for(let i=0;i<23;i++){
  const x=10.96+i*.277
  balusters.setMatrixAt(i,new T.Matrix4().makeScale(.031,.86,.035).setPosition(x,4.84,9.52))
 }
 group.add(balusters)
}
