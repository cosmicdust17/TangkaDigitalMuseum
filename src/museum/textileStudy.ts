import * as T from 'three'
import { arcs,polar } from './layout'
import { paint } from './paint'
import type { Exhibit } from './exhibits'
import { kesiArtwork } from './entranceGallery'

function clothTexture(kind:'linen'|'silk'|'wood'){
 const colors={
  linen:['#d7bc94','#f3e7ce','#967754'],
  silk:['#713b37','#975548','#d8b582'],
  wood:['#514137','#8d6d51','#463529']
 }[kind]
 return paint(448,448,c=>{
  const wash=c.createLinearGradient(0,0,448,448)
  wash.addColorStop(0,colors[0]);wash.addColorStop(.52,colors[1]);wash.addColorStop(1,colors[0])
  c.fillStyle=wash;c.fillRect(0,0,448,448)
  if(kind==='wood'){
   for(let i=0;i<165;i++){
    const x=(i*49.684)%448
    c.strokeStyle=(i%2?'#d6ab7922':'#301b1833')
    c.lineWidth=i%9===0?2.2:.6
    c.beginPath();c.moveTo(x,-8);c.bezierCurveTo(x-8,128,x+9,342,x+4,456);c.stroke()
   }
  }else{
   for(let i=0;i<448;i+=3){
    c.fillStyle=i%2?'#fff2cc30':'#49392624';c.fillRect(i,0,1,448)
    c.fillStyle=i%2?'#f7e6bd32':'#4e3d2e23';c.fillRect(0,i,448,1)
   }
   if(kind==='silk'){
    c.fillStyle='#893c3629';c.fillRect(0,0,448,448)
    c.lineWidth=1.15;c.strokeStyle='#e4ba747c'
    for(let row=0;row<7;row++)for(let x=-36;x<490;x+=71){
     const a=x+(row%2)*35,y=16+row*69
     c.beginPath();c.moveTo(a-21,y);c.bezierCurveTo(a-6,y-22,a+13,y-22,a+21,y)
     c.bezierCurveTo(a+6,y+22,a-13,y+22,a-21,y);c.stroke()
     c.beginPath();c.moveTo(a,y-16);c.quadraticCurveTo(a+18,y,a,y+17);c.quadraticCurveTo(a-18,y,a,y-16);c.stroke()
    }
   }
  }
 })
}

export function addTextileStudy(scene:T.Scene,exhibits:Exhibit[],kesiTexture:T.Texture){
 const group=new T.Group()
 group.name='转角织物与挂轴工艺'
 scene.add(group)
 const walnut=new T.MeshStandardMaterial({map:clothTexture('wood'),roughness:.73})
 const bronze=new T.MeshStandardMaterial({color:0x967348,metalness:.49,roughness:.55})
 const linen=new T.MeshStandardMaterial({map:clothTexture('linen'),roughness:.96,side:T.DoubleSide})
 const silk=new T.MeshStandardMaterial({map:clothTexture('silk'),roughness:.69,side:T.DoubleSide})
 const shadow=new T.MeshStandardMaterial({color:0x3d332c,roughness:.89})
 const warm=new T.MeshBasicMaterial({color:0xe4cb9e})
 const silkThread=new T.MeshStandardMaterial({color:0xd6c08e,roughness:.81})
 const pin=new T.SphereGeometry(.026,12,8)
 const bar=new T.BoxGeometry(),quad=new T.PlaneGeometry()
 function body(parent:T.Object3D,material:T.Material,w:number,h:number,d:number,x:number,y:number,z:number){
  const piece=new T.Mesh(bar,material);piece.scale.set(w,h,d);piece.position.set(x,y,z);parent.add(piece);return piece
 }
 function plane(parent:T.Object3D,material:T.Material,w:number,h:number,x:number,y:number,z:number){
  const mesh=new T.Mesh(quad,material);mesh.scale.set(w,h,1);mesh.position.set(x,y,z);parent.add(mesh);return mesh
 }
 function curveStation(arc:typeof arcs[number],angle:number,y:number){
  const [x,z]=polar(arc,angle,-.249)
  const station=new T.Group();station.position.set(x,y,z);station.rotation.y=Math.PI-angle
  group.add(station);return station
 }
 function name(parent:T.Object3D,value:string,x:number,y:number,z:number,action=false){
  const map=paint(384,90,c=>{
   c.fillStyle='#e8d9bc';c.fillRect(0,0,384,90)
   c.fillStyle='#4d392c';c.font='600 42px SimSun,serif';c.textAlign='center';c.textBaseline='middle';c.fillText(value,192,47,330)
  })
  const plate=plane(parent,new T.MeshBasicMaterial({map}),value.length*.14+.37,.221,x,y,z)
  if(action)plate.userData.mountingStudy=true
 }
 function rolledRod(parent:T.Object3D,x:number,y:number,z:number,length:number,r:number){
  const roll=new T.Mesh(new T.CylinderGeometry(r,r,length,36),walnut);roll.rotation.z=Math.PI/2
  roll.position.set(x,y,z);parent.add(roll)
  for(const side of [-1,1]){
   const cap=new T.Mesh(new T.LatheGeometry([
    [0,-.055],[r*.62,-.052],[r*.94,-.038],[r*1.13,-.015],[r*1.07,.019],[r*.81,.051],[0,.055]
   ].map(([radius,y])=>new T.Vector2(radius,y)),36),bronze)
   cap.rotation.z=-Math.PI/2;cap.position.set(x+side*(length/2+.009),y,z);parent.add(cap)
  }
 }

 // Two independent pieces follow the round wall rather than sharing an oversized backing board.
 const frame=curveStation(arcs[1],.315,2.54)
 const frameObject=new T.Group();frameObject.rotation.z=-.05;frame.add(frameObject)
 const frameW=1.74,frameH=1.75,clothW=1.27,clothH=1.22
 for(const sign of [-1,1]){
  body(frameObject,walnut,frameW+.10,.082,.103,0,sign*frameH/2,.116)
  body(frameObject,walnut,.075,frameH+.09,.104,sign*frameW/2,0,.116)
  for(const y of [-frameH/2,frameH/2]){
   const nail=new T.Mesh(pin,bronze);nail.scale.z=.44;nail.position.set(sign*frameW/2,y,.172);frameObject.add(nail)
  }
 }
 const canvas=new T.PlaneGeometry(clothW,clothH,22,21)
 const canvasPoints=canvas.attributes.position
 for(let i=0;i<canvasPoints.count;i++){
  const u=canvasPoints.getX(i)*2/clothW,v=canvasPoints.getY(i)*2/clothH
  canvasPoints.setZ(i,.024*(1-u*u)*(1-v*v)+.008*Math.sin(u*13+v*10))
 }
 canvas.computeVertexNormals()
 const screen=new T.Mesh(canvas,linen);screen.position.z=.119;frameObject.add(screen)
 const rope=new T.CylinderGeometry(.0048,.0048,1,6)
 const cords=new T.InstancedMesh(rope,silkThread,74)
 const guide=new T.Object3D(),up=new T.Vector3(0,1,0)
 let cordIndex=0
 function tension(x1:number,y1:number,x2:number,y2:number){
  const p=new T.Vector3(x1,y1,.169),q=new T.Vector3(x2,y2,.130)
  const axis=q.clone().sub(p)
  guide.position.copy(p).lerp(q,.5);guide.scale.set(1,axis.length(),1)
  guide.quaternion.setFromUnitVectors(up,axis.normalize());guide.updateMatrix()
  cords.setMatrixAt(cordIndex++,guide.matrix)
 }
 for(const sign of [-1,1]){
  for(let i=0;i<20;i++){
   const x=-.614+i*.0647
   tension(x-.026,sign*(frameH/2-.022),x,sign*(clothH/2-.014))
  }
  for(let i=0;i<17;i++){
   const y=-.578+i*.071
   tension(sign*(frameW/2-.022),y-.025,sign*(clothW/2-.010),y)
  }
 }
 frameObject.add(cords)
 body(frame,walnut,2.07,.062,.32,0,-.984,.065)
 for(const x of [-.68,.68])body(frame,bronze,.081,.12,.178,x,-1.042,.064)
 name(frame,'绷布',0,-1.20,.13)

 const hanging=curveStation(arcs[1],-.260,2.49)
 const backing=new T.Group(),border=new T.Group(),painting=new T.Group()
 hanging.add(backing,border,painting)
 const outer=new T.BoxGeometry(1.77,2.18,.020,22,27,1)
 const outerPositions=outer.attributes.position
 for(let i=0;i<outerPositions.count;i++){
  const x=outerPositions.getX(i),y=outerPositions.getY(i)
  outerPositions.setZ(i,outerPositions.getZ(i)+.019*Math.cos(x*2.7)*(1-.52*Math.abs(y)))
 }
 outer.computeVertexNormals()
 backing.add(new T.Mesh(outer,linen))
 const frameShape=new T.Shape()
 frameShape.moveTo(-.846,-1.04);frameShape.lineTo(.846,-1.04);frameShape.lineTo(.846,1.04);frameShape.lineTo(-.846,1.04);frameShape.closePath()
 const cutout=new T.Path()
 cutout.moveTo(-.562,-.782);cutout.lineTo(-.562,.790);cutout.lineTo(.562,.790);cutout.lineTo(.562,-.782);cutout.closePath()
 frameShape.holes.push(cutout)
 const mounting=new T.ShapeGeometry(frameShape,32)
 const uv=mounting.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.59+.50,uv.getY(i)*.48+.50)
 border.add(new T.Mesh(mounting,silk))
 for(const x of [-.569,.569])body(border,bronze,.016,1.574,.014,x,.004,.011)
 for(const y of [-.789,.797])body(border,bronze,1.14,.017,.014,0,y,.010)
 rolledRod(hanging,0,1.10,.145,1.87,.044)
 rolledRod(hanging,0,-1.094,.165,1.90,.057)
 for(const x of [-.62,.62]){
  body(hanging,bronze,.050,.088,.205,x,1.091,.052)
  body(hanging,bronze,.045,.101,.086,x,1.143,.007)
 }
 body(painting,linen,1.117,1.566,.011,0,0,0)
 const sample=exhibits.find(e=>e.artwork.id==='met-78194')
 if(sample){
  const p=new T.PlaneGeometry(1.104,1.55)
  const uv=p.attributes.uv
  const cropWidth=1.104/1.55*sample.artwork.height/sample.artwork.width*.62
  for(let i=0;i<uv.count;i++)uv.setXY(i,.05+uv.getX(i)*cropWidth,.084+uv.getY(i)*.62)
  const art=new T.Mesh(p,sample.image.material);art.position.z=.009;painting.add(art)
 }
 hanging.traverse(object=>{if(object instanceof T.Mesh)object.userData.mountingStudy=true})
 name(hanging,'挂轴装裱',0,-1.28,.206,true)

 const optical=curveStation(arcs[2],-.882,2.50)
 const optW=2.20,optH=.83
 body(optical,shadow,optW,optH,.063,0,0,.003)
 body(optical,walnut,optW+.034,.042,.088,0,-optH/2,.058)
 body(optical,walnut,optW+.034,.042,.088,0,optH/2,.058)
 for(const x of [-optW/2,optW/2])body(optical,walnut,.038,optH,.087,x,0,.059)
 plane(optical,linen,optW-.106,optH-.107,0,0,.044)
 const view=new T.PlaneGeometry(1.34,.64)
 const mapUv=view.attributes.uv
 for(let i=0;i<mapUv.count;i++)mapUv.setXY(i,.29+mapUv.getX(i)*.268,.252+mapUv.getY(i)*.412)
 const fragment=new T.Mesh(view,new T.MeshBasicMaterial({map:kesiTexture}))
 fragment.position.set(-.335,.036,.059);fragment.userData.referenceArtwork=kesiArtwork;optical.add(fragment)
 // A woven sample beside the original uses two interleaved thread directions.
 const warp=new T.MeshBasicMaterial({color:0x876542})
 const weft=new T.MeshBasicMaterial({color:0xc4a476})
 for(let i=0;i<13;i++){
  const x=.43+i*.040
  body(optical,warp,.008,.519,.009,x,.040,.078)
  const course=new T.CatmullRomCurve3(Array.from({length:13},(_,n)=>new T.Vector3(.43+n*.040,-.220+i*.041,.078+((i+n)%2===0?.010:-.010))))
  optical.add(new T.Mesh(new T.TubeGeometry(course,40,.005,5,false),weft))
 }
 body(optical,warm,optW-.11,.013,.021,0,.377,.092)
 name(optical,'缂丝纹样',-.335,-.52,.073)

 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let start=0,from=0,shown=0,target=0,moving=false
 function placeLayers(t:number){
  backing.position.set(-.39*t,.071*t,.108)
  border.position.set(-.015*t,-.04*t,.126+.12*t)
  painting.position.set(.42*t,-.127*t,.145+.216*t)
  backing.rotation.y=.12*t;border.rotation.y=-.045*t;painting.rotation.y=-.18*t
 }
 placeLayers(0)
 return {
  toggle(){
   target=target===0?1:0;from=shown;start=performance.now()
   if(reduced.matches){shown=target;placeLayers(shown);moving=false}
   else moving=true
   return target===1
  },
  update(now:number){
   if(!moving)return false
   const progress=T.MathUtils.clamp((now-start)/500,0,1)
   shown=T.MathUtils.lerp(from,target,progress*progress*(3-2*progress))
   placeLayers(shown)
   moving=progress<1
   return true
  }
 }
}
