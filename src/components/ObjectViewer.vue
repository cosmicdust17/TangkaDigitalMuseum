<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, computed } from 'vue'
import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { createOrnament, ornaments } from '../museum/ornaments'
import { assetUrl, type Artwork, type ArtworkRegion } from '../types'

const props=defineProps<{ artwork?:Artwork; ornament?:number; previewTexture?:T.Texture; region?:ArtworkRegion }>()
const emit=defineEmits<{ close:[]; selectOrnament:[number] }>()
const host=ref<HTMLElement>()
const dialog=ref<HTMLDialogElement>()
const fault=ref('')
const previewShown=ref(false)
let firstImageReady=false
const viewerReady=ref(false)
const item=computed(()=>props.ornament===undefined?undefined:ornaments[props.ornament])
let renderer:T.WebGLRenderer|undefined, controls:OrbitControls|undefined, observer:ResizeObserver|undefined
let frame=0, stopped=false, dirty=true
const scene=new T.Scene()
const focus=document.activeElement as HTMLElement|null
const ownedTextures=new Set<T.Texture>()
const showLocation=ref(true)
let locationMark:T.Group|undefined

function toggleLocation(){
 showLocation.value=!showLocation.value
 if(locationMark){locationMark.visible=showLocation.value;dirty=true}
}

function markLocation(region:ArtworkRegion,width:number,height:number){
 const left=(region.left-.5)*width,right=left+region.width*width
 const top=(.5-region.top)*height,bottom=top-region.height*height
 const marker=new T.Group()
 const color=new T.MeshBasicMaterial({color:0xffe3a0,depthTest:false,toneMapped:false})
 const length=Math.min(.095,region.width*width*.15,region.height*height*.15)
 for(const [x,dx] of [[left,1],[right,-1]]){
  for(const [y,dy] of [[top,-1],[bottom,1]]){
   const horizontal=new T.Mesh(new T.PlaneGeometry(length,.009),color)
   horizontal.position.set(x+dx*length/2,y,.055);horizontal.renderOrder=2
   const vertical=new T.Mesh(new T.PlaneGeometry(.009,length),color)
   vertical.position.set(x,y+dy*length/2,.055);vertical.renderOrder=2
   marker.add(horizontal,vertical)
  }
 }
 return marker
}

function resetView(){
 if(!controls)return
 const damping=controls.enableDamping
 // Clear leftover rotation so the view stays at the saved position.
 controls.enableDamping=false
 controls.update()
 controls.reset()
 controls.enableDamping=damping
}

onMounted(()=>{
 dialog.value!.showModal()
 try{
  scene.background=new T.Color(0xd4cbb8)
  renderer=new T.WebGLRenderer({antialias:true})
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.4))
  renderer.outputColorSpace=T.SRGBColorSpace
  renderer.toneMapping=T.ACESFilmicToneMapping
  host.value!.appendChild(renderer.domElement)
  const panorama=Boolean(props.artwork&&props.artwork.width/props.artwork.height>2)
  const camera=new T.PerspectiveCamera(35,1,.05,30)
  camera.position.set(props.artwork ? .45 : .84,props.artwork ? .45 : .32,props.artwork?4.6:2.44)
  controls=new OrbitControls(camera,renderer.domElement)
  controls.enableDamping=true;controls.enablePan=panorama
  controls.zoomToCursor=Boolean(props.artwork)
  controls.screenSpacePanning=true
  controls.minDistance=props.artwork?1.1:1;controls.maxDistance=7
  controls.saveState()
  controls.addEventListener('change',()=>{dirty=true})
  scene.add(new T.HemisphereLight(0xe0ecff,0x82704d,2.1))
  const key=new T.DirectionalLight(0xffdeaf,3);key.position.set(3,4,4);scene.add(key)
  const rim=new T.DirectionalLight(0x90cdda,1.8);rim.position.set(-3,1,-4);scene.add(rim)
  if(props.artwork){
   const art=props.artwork, width=1.92*Math.min(1,art.width/art.height),height=1.92*Math.min(1,art.height/art.width)
   const frame=new T.Mesh(new T.BoxGeometry(width+.095,height+.095,.065),new T.MeshStandardMaterial({color:0x9b7d56,roughness:.67}))
   const backing=new T.Mesh(new T.BoxGeometry(width+.05,height+.05,.022),new T.MeshStandardMaterial({color:0x351f1c,roughness:.8}));backing.position.z=.035
   const image=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({color:0xe4d9c2,toneMapped:false}));image.position.z=.049
   scene.add(frame,backing,image)
   if(props.region){locationMark=markLocation(props.region,width,height);scene.add(locationMark)}
   const loader=new T.TextureLoader()
   function apply(texture:T.Texture,owned:boolean){
    if(stopped){if(owned)texture.dispose();return}
    if(owned)ownedTextures.add(texture)
    texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
    image.material.color.set(0xffffff);image.material.map=texture;image.material.needsUpdate=true
    firstImageReady=true;dirty=true
   }
   const upgrade=()=>{
    if(!stopped&&art.image_hd)loader.load(assetUrl(art.image_hd),texture=>apply(texture,true),undefined,()=>{})
   }
   if(props.previewTexture){
    apply(props.previewTexture,false)
    requestAnimationFrame(upgrade)
   }else{
    loader.load(assetUrl(art.image),texture=>{apply(texture,true);requestAnimationFrame(upgrade)},undefined,
     ()=>{if(!stopped)fault.value='画作图像暂未载入。'})
   }
  }else{
   const model=createOrnament(props.ornament!)
   scene.add(model)
   model.traverse(object=>{
    if(object instanceof T.Mesh&&!Array.isArray(object.material)&&'envMap' in object.material&&object.material.envMap instanceof T.Texture)ownedTextures.add(object.material.envMap)
   })
  }
  observer=new ResizeObserver(()=>{
   const {clientWidth:w,clientHeight:h}=host.value!;if(!w||!h)return
   renderer!.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();dirty=true
  })
  observer.observe(host.value!)
  const render=()=>{
   controls!.update()
   if(dirty){renderer!.render(scene,camera);dirty=false;if(firstImageReady&&!previewShown.value)previewShown.value=true}
   frame=requestAnimationFrame(render)
  }
  frame=requestAnimationFrame(render)
  viewerReady.value=true
 }catch{fault.value='当前浏览器无法打开三维鉴赏。'}
})
onBeforeUnmount(()=>{
 stopped=true;cancelAnimationFrame(frame);observer?.disconnect();controls?.dispose()
 scene.traverse(obj=>{if(obj instanceof T.Mesh){obj.geometry.dispose();(Array.isArray(obj.material)?obj.material:[obj.material]).forEach(m=>m.dispose())}})
 ownedTextures.forEach(texture=>texture.dispose());renderer?.dispose();dialog.value?.close();focus?.focus()
})
</script>

<template>
 <dialog ref="dialog" class="object-viewer" aria-labelledby="object-title" @cancel.prevent="emit('close')" @keydown.stop>
  <div class="object-layout">
   <div class="object-image">
    <div ref="host" class="object-canvas"></div>
    <div v-if="artwork&&!previewShown" class="object-placeholder"><img :src="assetUrl(artwork.image)" :alt="artwork.title" decoding="async"></div>
    <button v-if="artwork" type="button" class="object-reset" :disabled="!viewerReady" @click="resetView">↺ 重置视角</button>
    <p v-if="fault" role="status">{{ fault }}</p>
   </div>
   <section class="object-copy">
    <button class="object-close" autofocus @click="emit('close')">返回展厅 ×</button>
    <p class="object-label">{{ region ? '馆藏局部 · '+region.title : artwork ? '画作 · 三维展架' : '八吉祥 · 当代文创' }}</p>
    <h2 id="object-title">{{ artwork?.title || item?.name }}</h2>
    <template v-if="artwork">
     <p class="object-sub">{{ artwork.period }} · {{ artwork.material }}</p>
     <button v-if="region" class="crop-control" :aria-pressed="showLocation" @click="toggleLocation">{{ showLocation?'隐藏原画标记':'显示原画标记' }}</button>
     <details class="viewer-note"><summary>看画细节</summary><p>{{ artwork.looking_guide || artwork.description }}</p></details>
     <a :href="artwork.source_url" target="_blank" rel="noreferrer">大都会艺术博物馆 · 馆藏档案 ↗</a>
    </template>
    <template v-else-if="item">
     <p class="object-sub">{{ item.motif }} · {{ item.meaning }}</p>
     <p>{{ item.story }}</p>
     <p class="object-note">{{ item.design }}</p>
     <div v-if="ornament!==undefined" class="ornament-navigation" aria-label="切换展馆文创">
      <button aria-label="上一件文创" @click="emit('selectOrnament',(ornament+ornaments.length-1)%ornaments.length)">←</button>
      <button aria-label="下一件文创" @click="emit('selectOrnament',(ornament+1)%ornaments.length)">→</button>
     </div>
     <a :href="item.source" target="_blank" rel="noreferrer">纹样出处 · 大都会艺术博物馆《八吉祥经夹》↗</a>
    </template>
   </section>
  </div>
 </dialog>
</template>

<style scoped>
.object-viewer{padding:0;background:#f3ecdf;color:#292d2a;border:1px solid #fff9;border-radius:20px;width:min(1160px,92vw);max-width:92vw;max-height:92dvh;box-shadow:0 26px 85px #28332f4a}
.object-viewer::backdrop{background:#25362a65}
.object-layout{display:grid;grid-template-columns:minmax(350px,1.75fr) minmax(280px,1fr);min-height:min(660px,84dvh)}
.object-image{position:relative;background:#d4cbb8;min-height:470px}
.object-canvas,.object-placeholder{position:absolute;inset:0}
.object-canvas :deep(canvas){display:block;touch-action:none}
.object-placeholder{display:grid;place-items:center;background:#d4cbb8;pointer-events:none}
.object-placeholder img{display:block;width:auto;height:auto;max-width:76%;max-height:78%;object-fit:contain}
.object-image>p{position:absolute;bottom:20px;left:25px;font-size:15px;pointer-events:none}
.object-reset{position:absolute;z-index:1;top:14px;right:14px;min-height:44px;padding:0 13px;background:#fbf5e5d9;border:1px solid #fff7e7;font-size:15px;box-shadow:0 3px 12px #44372819}
.object-reset:hover{background:#fff8e9}
.object-copy{padding:clamp(24px,4vw,48px);align-self:center}
.object-close{display:block;margin-left:auto;min-height:44px;color:#674930;border:1px solid #b7a2885c;padding:0 12px}
.object-label,.object-sub{color:#77563b;font-size:15px}
.object-copy h2{font:600 clamp(30px,3vw,47px)/1.32 var(--serif);margin:12px 0 16px}
.object-copy p{line-height:1.72}
.object-note{border-top:1px solid #a99a8247;padding-top:15px}
.crop-control{min-height:40px;padding:0 10px;border:1px solid #b7a2885c;margin-top:4px}
.viewer-note{margin-top:21px;padding-top:14px;border-top:1px solid #a99a8247}
.viewer-note summary{cursor:pointer;min-height:32px}
.ornament-navigation{display:flex;gap:9px;margin-top:14px}
.ornament-navigation button{width:45px;height:40px;border-color:#b7a28876;font-size:18px}
.object-copy a{display:inline-block;margin-top:15px;font-size:15px}
</style>
