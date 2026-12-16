import {test,expect} from '@playwright/test'
import {distanceFor,ring,views,route,free,placements,clearLine,entryPath,tables,branches,type Point} from '../src/museum/layout'

test('continuous two metre loop and open west approach',()=>{
 for(let i=0;i<720;i++){
  const a=i*Math.PI/360
  expect(free(ring*Math.sin(a),ring*Math.cos(a),1),String(i)).toBe(true)
 }
 for(const path of [entryPath,...branches])for(let i=1;i<path.length;i++)
  expect(clearLine(path[i-1],path[i],path===entryPath?1:.34),JSON.stringify(path)).toBe(true)
})
test('all ground cameras are reachable and collision free',()=>{
 const targets:Point[]=views.slice(3).map(({eye})=>[eye[0],eye[2]])
 for(const [i,p] of placements.entries())targets.push([p.x+Math.sin(p.yaw)*distanceFor(i),p.z+Math.cos(p.yaw)*distanceFor(i)])
 for(const [x,z] of tables)targets.push([x,z+3.55])
 for(const p of targets){
  const path=route([0,21],p)
  expect(path.length,JSON.stringify(p)).toBeGreaterThan(1)
  for(let i=1;i<path.length;i++)expect(clearLine(path[i-1],path[i])).toBe(true)
 }
})
