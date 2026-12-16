import {test,expect,type Page} from '@playwright/test'
import {readFileSync} from 'node:fs'
const works=JSON.parse(readFileSync('public/artworks.json','utf8'))

async function visit(page:Page,zone:number){
 await page.locator('[data-zone="'+zone+'"]').click()
 await expect(page.locator('.canvas-host canvas')).toHaveAttribute('data-moving','false')
 await expect(page.locator('[data-zone="'+zone+'"]')).toHaveAttribute('aria-pressed','true')
}
async function clickAt(page:Page,x:number,y:number){
 const box=(await page.locator('.canvas-host canvas').boundingBox())!
 await page.mouse.click(box.x+box.width*x,box.y+box.height*y)
}
test('entry to open alcove, both touchscreens, visible map and all zones',async({page})=>{
 const errors:string[]=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 await page.goto('./')
 await page.locator('.canvas-host canvas').waitFor()
 await expect(page.locator('.loading')).toHaveCount(0)
 await page.locator('.plan button').click()
 await expect(page.locator('.plan svg')).toHaveCount(0)
 await page.locator('.plan button').click()
 await expect(page.locator('.plan svg')).toBeVisible()
 await visit(page,1)
 await visit(page,5)
 for(const [x,i] of [[.34,10],[.72,12]]){
  await clickAt(page,x,.67)
  await expect(page.locator('.object-viewer h2')).toHaveText(works[i].title)
  await page.locator('.object-close').click()
 }
 for(const id of [6,3,4,7,2,0])await visit(page,id)
 expect(errors).toEqual([])
})

test('each framed image can be picked through its glazing',async({page})=>{
 test.setTimeout(240000)
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.goto('./')
 await page.locator('.canvas-host canvas').waitFor()
 await expect(page.locator('.loading')).toHaveCount(0)
 for(const [i,work] of works.entries()){
  await page.locator('.collection-index button').nth(i).click()
  await expect(page.locator('.detail h2')).toHaveText(work.title)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(450)
  await clickAt(page,.5,.5)
  await expect(page.locator('.detail h2'),work.id).toHaveText(work.title)
  await page.keyboard.press('Escape')
 }
})
