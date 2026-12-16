import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { entranceCases } from './layout'
import { paint } from './paint'

const source = 'https://www.metmuseum.org/art/collection/search/78284'
export const ornaments = [
 { name:'莲华铜珐琅', motif:'莲花', meaning:'清净', story:'莲花由水中生长，在佛教图像里常用来表达清净。馆藏经夹上的八件吉祥纹饰分别立在莲座上。', design:'双层珐琅花瓣围绕粒纹花心，背托与上方吊耳相接，可穿绳佩戴。', source },
 { name:'八辐法轮', motif:'法轮', meaning:'佛陀的教法', story:'轮是佛陀教法的象征，八根轮辐常联系到八正道。观看时可以沿轮缘数出八辐。', design:'透空轮辐、蓝色内缘和凸起轮毂构成双面挂饰，吊耳焊接于外轮缘。', source },
 { name:'宝伞流苏', motif:'宝伞', meaning:'庇护与尊崇', story:'伞盖原是地位与尊崇的标志，在佛教造像与仪式语境中也承载庇护的意涵。', design:'拱形伞面包住内侧八道伞骨，浅色垂珠绕伞沿排列。展厅吊绳连接伞顶金属座。', source },
 { name:'宝瓶小坠', motif:'宝瓶', meaning:'丰足', story:'宝瓶是八吉祥之一，盛物的器形常使人联想到丰足。经夹上的宝瓶纹有莲座与飘带作衬。', design:'外翻口沿连着完整内壁，瓶腹留有空腔。口沿两侧由金属提梁托住吊耳，瓶口仍可从上方看见。', source },
 { name:'海螺金坠', motif:'右旋海螺', meaning:'教法之声', story:'右旋海螺是八吉祥之一。海螺也可作号角，螺号清亮而传远的声音常用来比喻教法传播。', design:'螺旋外壳收向尖端，金属口缘沿开口包边，吊耳由嵌入贝壳肩部的金属座承托。', source }
]

function studioReflection(){
 const map=paint(384,192,c=>{
  const tone=c.createLinearGradient(0,0,0,192)
  tone.addColorStop(0,'#dfd5c4');tone.addColorStop(.36,'#99978d')
  tone.addColorStop(.63,'#4a4843');tone.addColorStop(1,'#292b2a')
  c.fillStyle=tone;c.fillRect(0,0,384,192)
  for(const [x,y,w,h,bright] of [[65,48,46,56,'#fff5dc'],[228,64,20,58,'#dae5e5'],[311,42,37,31,'#fff2de']] as const){
   c.save();c.translate(x,y);c.scale(w,h)
   const glow=c.createRadialGradient(0,0,.16,0,0,1)
   glow.addColorStop(0,bright);glow.addColorStop(.54,bright+'bc');glow.addColorStop(1,bright+'00')
   c.fillStyle=glow;c.fillRect(-1,-1,2,2);c.restore()
  }
 })
 map.mapping=T.EquirectangularReflectionMapping
 return map
}

export function createOrnament(index:number,environment=studioReflection()){
 const group=new T.Group()
 const brass=new T.MeshStandardMaterial({color:0xcca371,metalness:.76,roughness:.31,envMap:environment,envMapIntensity:.85})
 const enamel=new T.MeshPhysicalMaterial({
  color:[0x963844,0x245976,0x9c3849,0x26736a,0xe8cd9c][index],
  metalness:.16,roughness:.23,clearcoat:.57,clearcoatRoughness:.19,envMap:environment,envMapIntensity:.82
 })
 const pale=new T.MeshPhysicalMaterial({color:0xf3dfb3,metalness:.18,roughness:.26,clearcoat:.26,envMap:environment,envMapIntensity:.70})
 const rose=new T.MeshPhysicalMaterial({color:0xbf7066,metalness:.12,roughness:.23,clearcoat:.49,envMap:environment,envMapIntensity:.78})
 function add(geometry:T.BufferGeometry,material:T.Material,x=0,y=0,z=0){
  const mesh=new T.Mesh(geometry,material);mesh.position.set(x,y,z);group.add(mesh);return mesh
 }
 const ring=(radius:number,thickness:number,material:T.Material,y=0)=>add(new T.TorusGeometry(radius,thickness,10,48),material,0,y)
 function lathe(profile:number[][],material:T.Material,y=0){
  return add(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),64),material,0,y)
 }
 function curvedMetal(points:T.Vector3[],radius:number){
  const curve=new T.CatmullRomCurve3(points)
  return add(new T.TubeGeometry(curve,24,radius,10,false),brass)
 }
 function bail(x:number,y:number,z=0){
  const radius=.04, thickness=.011
  add(new T.TorusGeometry(radius,thickness,12,40),brass,x,y,z)
  group.userData.suspension=new T.Vector3(x,y+radius-thickness+.004,z)
 }
 function saddle(x:number,y:number,z:number,w:number,h:number,d:number){
  const base=add(new T.SphereGeometry(1,18,12),brass,x,y,z)
  base.scale.set(w,h,d)
  return base
 }
 if(index===0){
  // Shaped copper petals enclose curved enamel fields on both faces of the pendant.
  const back=add(new T.CylinderGeometry(.226,.235,.043,64),brass,0,0,0)
  back.rotation.x=Math.PI/2
  const steps=24,across=12
  for(const [length,width,origin,rows,offset,mat] of [
   [.319,.101,.107,8,0,enamel],[.236,.073,.039,8,Math.PI/8,rose]
  ] as const){
   for(let i=0;i<rows;i++){
    const angle=i*Math.PI*2/rows+offset
    const pos=(t:number,u:number,face:number)=>{
     const breadth=Math.pow(Math.sin(Math.PI*t),.80)*width
     const xx=u*breadth,yy=origin+length*t
     const zz=face*(.020+.039*Math.sin(Math.PI*t)*(.45+.55*(1-u*u))+.018*t*t)
     return new T.Vector3(xx*Math.cos(angle)+yy*Math.sin(angle),yy*Math.cos(angle)-xx*Math.sin(angle),zz)
    }
    for(const face of [1,-1]){
     const vertices:number[]=[],indices:number[]=[]
     for(let j=0;j<=steps;j++){
      for(let k=0;k<=across;k++){
       const p=pos(j/steps,2*k/across-1,face);vertices.push(p.x,p.y,p.z)
       if(j===steps||k===across)continue
       const a=j*(across+1)+k,b=a+across+1
       if(face===1)indices.push(a,a+1,b,a+1,b+1,b)
       else indices.push(a,b,a+1,a+1,b,b+1)
      }
     }
     const geometry=new T.BufferGeometry()
     geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geometry.setIndex(indices);geometry.computeVertexNormals()
     add(geometry,mat)
     const outline=Array.from({length:19},(_,i)=>pos(i/18,-1,face))
     for(let j=17;j>=0;j--)outline.push(pos(j/18,1,face))
     curvedMetal(outline,.0057)
     curvedMetal([.16,.32,.56,.76,.91].map(t=>pos(t,0,face).add(new T.Vector3(0,0,face*.003))),.0028)
    }
   }
  }
  for(const face of [-1,1]){
   const bezel=add(new T.TorusGeometry(.078,.009,12,56),brass,0,0,face*.080)
   bezel.scale.z=.76
   const seed=add(new T.SphereGeometry(.065,26,18),pale,0,0,face*.081)
   seed.scale.z=.48
   for(let i=0;i<16;i++){
    const a=i*Math.PI/8
    add(new T.SphereGeometry(.010,12,8),brass,Math.cos(a)*.063,Math.sin(a)*.063,face*.112)
   }
  }
  saddle(0,.419,0,.034,.034,.031)
  bail(0,.477)
 }else if(index===1){
  // Eight profiled spokes join an enamel channel with two separately machined rims.
  const outer=add(new T.TorusGeometry(.372,.031,16,96),brass)
  outer.scale.z=1.22
  const channel=add(new T.TorusGeometry(.338,.035,20,96),enamel)
  channel.scale.z=.75
  ring(.303,.014,brass);ring(.088,.021,brass)
  for(const side of [-1,1]){
   for(const [radius,z] of [[.378,.025],[.347,.035],[.313,.030]]){
    add(new T.TorusGeometry(radius,.0064,10,96),brass,0,0,side*z)
   }
   const jewel=add(new T.SphereGeometry(.072,28,22),enamel,0,0,side*.038)
   jewel.scale.z=.51
   add(new T.TorusGeometry(.075,.009,12,56),brass,0,0,side*.050)
  }
  const spoke=new T.Shape()
  spoke.moveTo(-.036,.079);spoke.bezierCurveTo(-.028,.15,-.013,.17,-.018,.210)
  spoke.bezierCurveTo(-.021,.247,-.037,.278,-.041,.318)
  spoke.lineTo(.041,.318);spoke.bezierCurveTo(.037,.278,.021,.247,.018,.210)
  spoke.bezierCurveTo(.013,.17,.028,.15,.036,.079);spoke.closePath()
  const spokes=new T.ExtrudeGeometry(spoke,{depth:.026,bevelEnabled:true,bevelSize:.006,bevelThickness:.009,bevelSegments:3,curveSegments:14})
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4
   add(spokes,brass,0,0,-.013).rotation.z=-a
   for(const face of [-1,1]){
    add(new T.SphereGeometry(.020,18,12),pale,Math.sin(a)*.369,Math.cos(a)*.369,face*.033).scale.z=.59
    const inlay=add(new T.SphereGeometry(.011,14,10),enamel,Math.sin(a)*.234,Math.cos(a)*.234,face*.022)
    inlay.scale.set(1,2.75,.57);inlay.rotation.z=-a
   }
  }
  for(let i=0;i<48;i++){
   const a=i*Math.PI/24
   add(new T.SphereGeometry(.0064,9,7),brass,Math.sin(a)*.402,Math.cos(a)*.402,0)
  }
  saddle(0,.399,0,.035,.031,.026)
  bail(0,.461)
 }else if(index===2){
  // The lathe returns along the interior of the canopy, joining both skins at the hem.
  lathe([
   [.35,0],[.353,.011],[.346,.028],[.325,.049],[.301,.088],[.264,.136],
   [.22,.178],[.166,.215],[.11,.243],[.054,.261],[.024,.265],
   [.024,.247],[.05,.243],[.104,.226],[.158,.196],[.21,.161],
   [.251,.121],[.288,.074],[.31,.037],[.33,.009],[.345,-.005],[.35,0]
  ],enamel,.035)
  const hem=ring(.347,.017,brass,.042);hem.rotation.x=Math.PI/2
  add(new T.CylinderGeometry(.021,.022,.59,22),brass,0,.019)
  add(new T.CylinderGeometry(.039,.032,.057,20),brass,0,.202)
  saddle(0,.298,0,.047,.044,.047)
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4
   curvedMetal([
    new T.Vector3(.022*Math.cos(a),.22,.022*Math.sin(a)),
    new T.Vector3(.13*Math.cos(a),.232,.13*Math.sin(a)),
    new T.Vector3(.243*Math.cos(a),.155,.243*Math.sin(a)),
    new T.Vector3(.339*Math.cos(a),.042,.339*Math.sin(a))
   ],.007)
  }
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6,x=Math.cos(a)*.346,z=Math.sin(a)*.346
   const drop=.084+.027*(i%2)
   add(new T.CylinderGeometry(.006,.006,drop,8),brass,x,.039-drop/2,z)
   add(new T.SphereGeometry(.023,14,10),pale,x,.027-drop,z).scale.y=1.4
  }
  group.userData.suspension=new T.Vector3(0,.336,0)
 }else if(index===3){
  // Continuous section from the exterior foot around the lip and down to the interior floor.
  lathe([
   [0,-.35],[.117,-.35],[.153,-.348],[.167,-.339],[.172,-.325],
   [.168,-.31],[.16,-.297],[.174,-.279],[.208,-.251],[.238,-.216],
   [.258,-.161],[.263,-.116],[.256,-.071],[.236,-.029],[.207,.007],
   [.171,.039],[.134,.071],[.108,.103],[.095,.133],[.091,.166],
   [.091,.215],[.098,.247],[.118,.27],[.144,.29],[.151,.301],
   [.151,.313],[.143,.322],[.128,.323],[.118,.317],[.114,.304],
   [.101,.288],[.082,.268],[.074,.242],[.073,.166],[.077,.129],
   [.09,.099],[.122,.061],[.159,.03],[.196,-.002],[.224,-.042],
   [.238,-.089],[.242,-.128],[.237,-.165],[.221,-.205],[.193,-.238],
   [.153,-.27],[.109,-.287],[.064,-.293],[0,-.295]
  ],enamel)
  for(const [y,r,t] of [[-.331,.168,.009],[-.315,.168,.005],[-.222,.234,.007],[-.196,.245,.004],[-.083,.259,.008],[-.066,.253,.005],[.148,.094,.009],[.176,.092,.004],[.297,.148,.005],[.313,.148,.008]]){
   const band=ring(r,t,brass,y);band.rotation.x=Math.PI/2
  }
  for(let i=0;i<10;i++){
   const a=i*Math.PI/5,x=Math.sin(a),z=Math.cos(a)
   const setting=saddle(x*.256,-.141,z*.256,.024,.03,.013)
   setting.rotation.y=a
   const bead=add(new T.SphereGeometry(.017,14,10),pale,x*.268,-.141,z*.268)
   bead.scale.set(.84,1.12,.65);bead.rotation.y=a
  }
  for(let i=0;i<12;i++){
   const angle=i*Math.PI/6,c=Math.cos(angle),s=Math.sin(angle)
   curvedMetal([
    new T.Vector3(s*.226,-.233,c*.226),
    new T.Vector3(Math.sin(angle-.112)*.246,-.198,Math.cos(angle-.112)*.246),
    new T.Vector3(s*.261,-.167,c*.261),
    new T.Vector3(Math.sin(angle+.112)*.246,-.198,Math.cos(angle+.112)*.246),
    new T.Vector3(s*.226,-.233,c*.226)
   ],.0038)
  }
  for(let i=0;i<36;i++){
   const a=i*Math.PI/18
   add(new T.SphereGeometry(.005,8,6),pale,Math.sin(a)*.151,.312,Math.cos(a)*.151)
  }
  for(const sign of [-1,1]){
   saddle(sign*.14,.295,0,.025,.029,.023)
   curvedMetal([
    new T.Vector3(sign*.144,.301,0),new T.Vector3(sign*.141,.352,0),
    new T.Vector3(sign*.093,.395,0),new T.Vector3(sign*.011,.407,0)
   ],.011)
  }
  saddle(0,.408,0,.028,.017,.02)
  bail(0,.454)
 }else{
  const sections=72,sides=24,positions:number[]=[],indices:number[]=[]
  for(let i=0;i<=sections;i++){
   const t=i/sections,a=t*Math.PI*4.6,r=.015+.24*t,thickness=.021+.104*t*t
   for(let k=0;k<sides;k++){
    const v=k*Math.PI*2/sides
    positions.push(Math.cos(a)*(r+Math.cos(v)*thickness),Math.sin(a)*(r+Math.cos(v)*thickness),Math.sin(v)*thickness)
    if(i<sections){const a0=i*sides+k,b=i*sides+(k+1)%sides;indices.push(a0,b,a0+sides,b,b+sides,a0+sides)}
   }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setIndex(indices);geo.computeVertexNormals()
  enamel.side=T.DoubleSide;add(geo,enamel)
  const lipAngle=Math.PI*4.6
  const lip=add(new T.TorusGeometry(.125,.015,12,44),brass,Math.cos(lipAngle)*.255,Math.sin(lipAngle)*.255)
  lip.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(-Math.sin(lipAngle),Math.cos(lipAngle),0))
  // Follow the actual outer surface at the top of the shell when adding its setting.
  let anchor=0
  for(let i=3;i<positions.length;i+=3)if(positions[i+1]>positions[anchor+1])anchor=i
  const [x,y,z]=positions.slice(anchor,anchor+3)
  saddle(x,y-.004,z,.039,.025,.026)
  bail(x,y+.065,z)
 }
 return group
}

export function addOrnaments(scene:T.Scene){
 const environment=studioReflection()
 const metal=new T.MeshStandardMaterial({color:0xb48b57,metalness:.59,roughness:.39,envMap:environment})
 for(const station of entranceCases){
  const model=createOrnament(station.ornament,environment)
  const mount=new T.Group()
  const scale=station.scale
  model.rotation.y=station.rotation
  model.scale.setScalar(scale)
  model.traverse(object=>{object.userData.ornament=station.ornament})
  mount.position.set(station.center,station.objectY,station.objectZ)
  mount.add(model);scene.add(mount)
  const attachment=model.localToWorld(model.userData.suspension as T.Vector3)
  const anchor=new T.Vector3(station.center,station.top-.11,station.objectZ)
  const difference=anchor.clone().sub(attachment)
  const hook=new T.Mesh(new T.CylinderGeometry(.009,.009,difference.length(),12),metal)
  hook.position.copy(attachment).lerp(anchor,.5)
  hook.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),difference.normalize())
  hook.userData.ornament=station.ornament
  scene.add(hook)
  const ferrule=new T.Mesh(new T.CylinderGeometry(.042,.038,.06,28),metal)
  ferrule.position.copy(anchor);scene.add(ferrule)

  // Merge parts by material in the gallery. The detailed original remains available on inspection.
  const surfaces=new Map<T.Material,T.BufferGeometry[]>()
  for(const child of [...model.children]){
   if(!(child instanceof T.Mesh)||Array.isArray(child.material))continue
   child.updateMatrix()
   const combined=child.geometry.index?child.geometry.toNonIndexed():child.geometry.clone()
   combined.applyMatrix4(child.matrix)
   child.geometry.dispose()
   for(const name of Object.keys(combined.attributes))if(name!=='position'&&name!=='normal')combined.deleteAttribute(name)
   const entries=surfaces.get(child.material)??[]
   entries.push(combined);surfaces.set(child.material,entries);child.removeFromParent()
  }
  for(const [material,parts] of surfaces){
   const geometry=mergeGeometries(parts)
   parts.forEach(p=>p.dispose())
   if(geometry){
    const mesh=new T.Mesh(geometry,material);mesh.userData.ornament=station.ornament
    model.add(mesh)
   }
  }
 }
}
