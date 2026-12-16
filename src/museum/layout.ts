export type Point = [number, number]
export type XYZ = [number, number, number]
export const porchZ=16.7
export const mezzanineZone=8
export const thresholdZone=9
export const textileStudyZone=12
export const kesiBay={left:-19.16,right:-4.57,bottom:.99,top:4.09,depth:.55}
export const entranceCases=[
 {left:4.53,right:8.82,bottom:1.22,top:4.08,depth:.82,ornament:0,objectY:2.39,objectZ:14.17,scale:1.72,rotation:.22},
 {left:9.36,right:13.62,bottom:1.11,top:4.15,depth:1.08,ornament:1,objectY:2.47,objectZ:14.25,scale:1.81,rotation:-.18},
 {left:14.17,right:19.11,bottom:1.22,top:3.98,depth:.73,ornament:3,objectY:2.34,objectZ:14.11,scale:1.75,rotation:.23}
].map(bay=>({...bay,center:(bay.left+bay.right)/2}))
const entrance:XYZ=[-8.25,2.25,32.2]
type View = { name:string; eye:XYZ; aim:XYZ; marker:Point }
export const views:View[] = [
 {name:'全馆总览',eye:[-21,33,41],aim:[0,0,1],marker:[0,0]},
 {name:'入口',eye:entrance,aim:[0,4.35,14.8],marker:[0,14]},
 {name:'环线',eye:[0,48,.1],aim:[0,0,0],marker:[-8.3,0]},
 {name:'沉浸',eye:[0,2.15,7.25],aim:[0,2.68,-1],marker:[0,0]},
 {name:'悬挂',eye:[13.1,2.45,12.85],aim:[14,3.3,3],marker:[14,3]},
 {name:'鉴赏',eye:[-12.8,2.35,11.35],aim:[-14,2.25,4.4],marker:[-14,7]},
 {name:'文化',eye:[-12,2.45,-2.7],aim:[-12,2.5,-12],marker:[-12,-10]},
 {name:'静观',eye:[13.1,2.15,-4.85],aim:[14,2,-12],marker:[14,-10]},
 {name:'夹层视角',eye:[13.98,6.40,10.42],aim:[14,2.95,3.35],marker:[14,10.4]},
 {name:'门廊',eye:[0,2.25,16.03],aim:[.9,3.9,1.6],marker:[0,16.03]},
 {name:'长卷',eye:[16.30,2.30,7.92],aim:[19.82,2.60,3.62],marker:[18.35,7.4]},
 {name:'文创展龛',eye:[1.3,2.24,-2.85],aim:[1.25,2.80,14],marker:[11.2,13.25]},
 {name:'装裱工艺',eye:[-13.8,2.29,-1.42],aim:[-13.7,2.45,3.05],marker:[-13.8,2.75]}
]
export const order=[1,9,11,5,12,6,3,4,10,7,8]
export const ring=8.3
export const arcs=[
 {x:0,z:0,r:6.2,span:1.21},
 {x:-14,z:9,r:6,span:1.04},
 {x:-12,z:-5.4,r:8,span:1.08},
 {x:14,z:-7,r:6,span:1.08}
]
export function polar({x,z,r}:typeof arcs[number],a:number,inset=0):Point{
 return [x+Math.sin(a)*(r-inset),z-Math.cos(a)*(r-inset)]
}
export const wallLines=arcs.map(arc=>Array.from({length:49},(_,i)=>polar(arc,arc.span*(i/24-1))))
export const desks:Point[]=[[-15.65,6.25],[-12.35,6.25]]
export const seats:Point[]=[[12,-8.2],[14,-7.45],[16,-8.2]]
export const tables:Point[]=[[-17.63,-8.45],[-15,-11],[-12,-11.5],[-9,-11],[-6.37,-8.45]]
export const quietPlants:Point[]=[[10.72,-9.9],[17.28,-9.9]]
export const entryPath:Point[]=[[entrance[0],entrance[2]],[0,23.4],[0,10.5],[-5,9],[-9,9],[-12.8,11.35]]
export const branches:Point[][]=[
 [[0,14],[0,8.3],[0,4.5]],[[-4.98,6.64],[-6.5,9],[-12.8,9.9]],
 [[-8.3,0],[-12,0],[-12,-6]],[[7.6,3.34],[9,8.8],[14,9]],
 [[7.6,-3.34],[9.7,-6],[12,-6]]
]
export function distanceFor(index:number){return index>=10&&index<=12?4.65:index===0?4.5:index===9?3.95:3.35}
export type Placement={x:number;z:number;y:number;yaw:number;h:number; suspended:boolean}
export const placements:Placement[]=[]
function place([x,z]:Point,yaw=0,h=2.6,y=2.55,suspended=false){
 placements.push({x,z,yaw,h,y,suspended})
}
// Three independent suspension runs, with the centrepiece set slightly back.
place([14,4.6],0,3.55,2.8,true)
for(const side of [-1,1])place([14+side*3.45,5.65],-side*.2,2.65,2.47,true)
for(const z of [.1,-4])for(const side of [-1,0,1])
 place([14+side*2.99,z],-side*.09,z>0?2.75:2.35,side===0?2.55:2.9,true)
place([14,-12.65],0,3.1,2.6)
for(const a of [-.64,0,.64])place(polar(arcs[1],a,.36),-a,2.65,2.85)
for(const z of [-6.9,-3.65,-.4])place([-19.62,z],Math.PI/2)
for(const x of [-12,-7.48,7.48,12])place([x,porchZ+.34],0,2.70)

type Barrier={x:number;z:number;dx:number;dz:number;length2:number;r:number}
const barriers:Barrier[]=[]
function block([x,z]:Point,[u,v]:Point,r=.18){
 const dx=u-x,dz=v-z
 barriers.push({x,z,dx,dz,length2:dx*dx+dz*dz||1,r})
}
for(const line of wallLines)line.slice(1).forEach((p,i)=>block(line[i],p))
for(const side of [-1,1]){
 block([20*side,-14],[20*side,14])
 block([2.35*side,14],[20*side,14],.38)
 block([3.95*side,porchZ],[20*side,porchZ],.35)
 for(const x of [3.99,19.98])block([x*side,14],[x*side,porchZ],.29)
 block([3.69*side,19.58],[3.69*side,19.58],.30)
}
block([-20,-14],[20,-14])
block([0,0],[0,0],1.72)
for(const [x,z] of [...desks,...tables])block([x-.78,z],[x+.78,z],.82)
for(const p of seats)block(p,p,.72)
for(const p of [...quietPlants,[10.98,12.33],[17.02,12.33]] as Point[])block(p,p,.95)
for(const {x,z,yaw,h} of placements){
 const w=h*.46+.22,dx=w*Math.cos(yaw),dz=-w*Math.sin(yaw)
 block([x-dx,z-dz],[x+dx,z+dz],.18)
}
export function free(x:number,z:number,pad=.34){
 if(Math.abs(x)>19.65||z< -13.7||z>34.75)return false
 return barriers.every(b=>{
  const u=x-b.x,v=z-b.z
  if(Math.abs(u)>Math.abs(b.dx)+pad+b.r||Math.abs(v)>Math.abs(b.dz)+pad+b.r)return true
  const t=Math.max(0,Math.min(1,(u*b.dx+v*b.dz)/b.length2))
  return (u-t*b.dx)**2+(v-t*b.dz)**2>(pad+b.r)**2
 })
}
export function clearLine(a:Point,b:Point,pad=.34){
 const dx=b[0]-a[0],dz=b[1]-a[1],n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.1))
 for(let i=0;i<=n;i++)if(!free(a[0]+dx*i/n,a[1]+dz*i/n,pad))return false
 return true
}
// Grid search only on navigation, followed by line-of-sight simplification.
const grid:Point[]=[]
export function route(from:Point,to:Point):Point[]{
 if(clearLine(from,to))return [from,to]
 if(!grid.length)for(let x=-19.5;x<=19.5;x+=.5)for(let z=-13.5;z<=34.5;z+=.5)
  if(free(x,z,.39))grid.push([x,z])
 const dist=(a:Point,b:Point)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 const id=([x,z]:Point)=>200*x+2*z
 const cells=new Map(grid.map(p=>[id(p),p]))
 const queue=grid.filter(p=>dist(from,p)<1&&clearLine(from,p))
 const parents=new Map<Point,Point>(queue.map(p=>[p,from]))
 for(let i=0;i<queue.length;i++){
  const p=queue[i]
  if(dist(p,to)<1&&clearLine(p,to)){
   const path=[to,p]
   while(path.at(-1)!==from)path.push(parents.get(path.at(-1)!)!)
   path.reverse()
   const result=[from]
   for(let j=0;j<path.length-1;){
    let k=path.length-1
    while(k>j+1&&!clearLine(path[j],path[k]))k--
    result.push(path[k]);j=k
   }
   return result
  }
  for(const offset of [-100,100,-1,1,-101,101,-99,99]){
   const next=cells.get(id(p)+offset)
   if(next&&!parents.has(next)&&clearLine(p,next)){
    parents.set(next,p);queue.push(next)
   }
  }
 }
 return []
}
