<script setup lang="ts">
import { ref,shallowRef,computed,onMounted,onBeforeUnmount,nextTick } from 'vue'
import type { Artwork, ArtworkRegion } from './types'
import type { Texture } from 'three'
import { categories, categoryOf } from './categories'
import { assetUrl } from './types'
import { createMuseum } from './museum/Museum'
import ArtworkDetail from './components/ArtworkDetail.vue'
import CraftExperience from './components/CraftExperience.vue'
import ObjectViewer from './components/ObjectViewer.vue'
import { crafts, type CraftId } from './museum/crafts'
import { views,order,ring,branches,wallLines,desks,seats,tables,placements,textileStudyZone } from './museum/layout'
const zone=ref(1),mapOpen=ref(false),catalog=ref(false)
const mountingExpanded=ref(false)
function go(id:number){
 close();mapOpen.value=false
 if(category.value!=='all'){category.value='all';museum?.filter('all')}
 museum?.go(id)
}
const activeCraft=ref<CraftId|null>(null)
const inspectedArtwork=ref<Artwork>()
const inspectedTexture=shallowRef<Texture>()
const inspectedRegion=ref<ArtworkRegion>()
const inspectedOrnament=ref<number>()
function focusCraft(id:CraftId){close();museum?.focusCraft(id)}
function inspectArtwork(artwork:Artwork,region?:ArtworkRegion){inspectedRegion.value=region;inspectedTexture.value=museum?.artworkTexture(artwork.id);inspectedArtwork.value=artwork;museum?.setPaused(true)}
function inspectOrnament(index:number){inspectedOrnament.value=index;museum?.setPaused(true)}
function closeViewer(){inspectedRegion.value=undefined;inspectedArtwork.value=undefined;inspectedTexture.value=undefined;inspectedOrnament.value=undefined;museum?.setPaused(false)}
function openCraft(id:CraftId){selected.value=null;museum?.clear();museum?.setPaused(true);activeCraft.value=id}
function closeCraft(){activeCraft.value=null;museum?.setPaused(false)}
const host=ref<HTMLElement>();const artworks=ref<Artwork[]>([]);const selected=ref<Artwork|null>(null);const error=ref('');const notices=ref<string[]>([]);const ready=ref(false);
const category=ref('all');const filtered=computed(()=>artworks.value.filter(a=>category.value==='all'||categoryOf(a.category)===category.value))
function changeCategory(){close();museum?.filter(category.value)}
let museum:ReturnType<typeof createMuseum>|undefined;const abort=new AbortController()
function reload(){window.location.reload()}
function close(){selected.value=null;museum?.clear()}
function reset(){selected.value=null;category.value='all';catalog.value=false;mapOpen.value=false;museum?.filter('all')}
function key(e:KeyboardEvent){if(e.key==='Escape'){if(activeCraft.value)closeCraft();else if(selected.value)close();else{catalog.value=false;mapOpen.value=false}}}
async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notices.value=['浏览器未允许全屏，请使用浏览器全屏功能。']}}
onMounted(async()=>{window.addEventListener('keydown',key);try{const response=await fetch(assetUrl('artworks.json'),{signal:abort.signal});if(!response.ok)throw Error('馆藏数据暂时无法加载');const data=await response.json();if(!Array.isArray(data)||!data.length)throw Error('当前暂无可展示的馆藏');if(!data.every(a=>a.id&&a.title&&/^artworks\/[a-z0-9-]+\.jpg$/.test(a.image)&&/^https:\/\/www\.metmuseum\.org\/art\/collection\/search\/\d+$/.test(a.source_url)&&a.width>0&&a.height>0)||new Set(data.map(a=>a.id)).size!==data.length)throw Error('馆藏数据格式异常');artworks.value=data;await nextTick();if(abort.signal.aborted)return;museum=createMuseum(host.value!,data,a=>selected.value=a,title=>notices.value.push(`图片暂未加载：${title}`),openCraft,inspectArtwork,inspectOrnament,id=>zone.value=id,expanded=>mountingExpanded.value=expanded);ready.value=true}catch(e){if(!abort.signal.aborted)error.value=e instanceof Error?e.message:'无法初始化3D展厅，请检查浏览器是否支持 WebGL'}})
onBeforeUnmount(()=>{abort.abort();museum?.dispose();window.removeEventListener('keydown',key)})
</script>

<template>
 <main :class="{ 'has-detail': selected }">
  <section class="stage" aria-label="唐卡数字展馆">
   <div ref="host" class="canvas-host" :aria-busy="!ready"></div>

   <header class="masthead">
    <div class="brand glass">
     <span class="brand-mark" aria-hidden="true">❖</span>
     <h1>唐卡数字展馆</h1>
    </div>
    <nav class="stage-actions glass" aria-label="展厅工具">
     <button type="button" :aria-expanded="catalog" aria-controls="museum-catalog" @click="catalog=!catalog;mapOpen=false" :disabled="!ready">
      <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><circle cx="9" cy="9" r="1.3"/><path d="m4 17 5-4 3 2 3-4 5 6"/></svg>
      馆藏
     </button>
     <button type="button" :aria-expanded="mapOpen" aria-controls="museum-plan" @click="mapOpen=!mapOpen;catalog=false" :disabled="!ready">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/></svg>
      导览
     </button>
     <span class="tool-separator"></span>
     <button type="button" class="icon-button" title="初始视角" aria-label="初始视角" @click="reset" :disabled="!ready">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11a8 8 0 1 1 2 7M4 5v6h6"/></svg>
     </button>
     <button type="button" class="icon-button" title="全屏" aria-label="全屏" @click="fullscreen">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/></svg>
     </button>
    </nav>
   </header>

   <button v-if="ready && !mapOpen" class="location glass" @click="mapOpen=true;catalog=false" aria-label="打开平面导览">
    <span class="location-dot"></span>{{ views[zone].name }}
   </button>

   <aside v-if="mapOpen" id="museum-plan" class="plan glass" aria-label="平面导览">
    <div class="panel-bar"><h2>展厅导览</h2><button class="icon-button" aria-label="收起导览" @click="mapOpen=false">×</button></div>
    <svg class="floor-plan" viewBox="-23 -17 46 38" aria-label="展厅平面图">
     <g fill="none" stroke="#877760" stroke-width=".25">
      <path d="M-2.35 14 H-20 V-14 H20 V14 H2.35 M-20 14V16.7H-3.95V14 M20 14V16.7H3.95V14"/>
      <path d="M10.85 9.45h6.3v3h-6.3z" stroke-dasharray=".5 .35"/>
      <polyline v-for="(line,i) of wallLines" :key="i" :points="line.join(' ')"/>
      <circle :r="ring" stroke="#b48b54" stroke-width=".55"/>
      <polyline v-for="(line,i) of branches" :key="'p'+i" :points="line.join(' ')" stroke="#b48b54" stroke-dasharray=".6 .4"/>
      <path v-for="p of placements.filter(p=>p.suspended)" :key="p.x+'-'+p.z" :d="'M'+(p.x-1.2)+' '+p.z+'h2.4'"/>
      <circle v-for="p of [...desks,...seats,...tables]" :key="p.join()" :cx="p[0]" :cy="p[1]" r=".62"/>
     </g>
     <g v-for="i of [1,2,3,4,5,6,7,8,10,11,12]" :key="i" class="plan-pin" :class="{active:zone===i}" :transform="'translate('+views[i].marker.join(' ')+')'" role="button" tabindex="0" :aria-label="views[i].name" @click="go(i)" @keydown.enter.prevent="go(i)" @keydown.space.prevent="go(i)">
      <circle r="2.08"/>
      <text y=".66" text-anchor="middle" font-size="2.1">{{ i }}</text>
     </g>
    </svg>
    <div class="zones" aria-label="展区快速导航">
     <button v-for="i in [0,...order,2]" :key="i" :data-zone="i" :aria-current="zone===i?'location':undefined" @click="go(i)">{{ views[i].name }}</button>
    </div>
   </aside>

   <aside v-if="catalog" id="museum-catalog" class="navigation glass" aria-label="馆藏">
    <div class="panel-bar"><h2>馆藏</h2><button class="icon-button" aria-label="收起馆藏" @click="catalog=false">×</button></div>
    <select id="category-filter" v-model="category" @change="changeCategory" aria-label="按题材浏览">
     <option value="all">全部作品</option>
     <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.label }}</option>
    </select>
    <div class="collection-index">
     <button v-for="a in filtered" :key="a.id" :class="{chosen:selected?.id===a.id}" @click="museum?.select(a.id);catalog=false">
      <img :src="assetUrl(a.image)" alt="" loading="lazy" decoding="async">
      <span>{{ a.title }}</span>
     </button>
    </div>
    <details class="craft-explainer"><summary>工艺台</summary>
     <button v-for="craft in crafts" :key="craft.id" class="craft-entry" @click="focusCraft(craft.id);catalog=false">{{ craft.title }} ↗</button>
    </details>
   </aside>

   <div v-if="error" class="status error glass" role="alert"><h2>展厅暂时无法打开</h2><p>{{ error }}</p><button @click="reload">重新加载</button></div>
   <div v-else-if="!ready" class="status glass" role="status"><span class="loading-mark"></span>正在开启展厅</div>
   <p v-if="notices.length" class="notice glass" role="status">{{ notices.at(-1) }}</p>
   <button v-if="ready&&zone===textileStudyZone&&!mapOpen&&!catalog&&!selected" class="mounting-action glass" :aria-pressed="mountingExpanded" @click="museum?.toggleMounting()">{{ mountingExpanded?'收拢挂轴':'展开挂轴' }}</button>
   <div v-if="ready" class="zoom-controls glass" aria-label="视角控制">
    <button @click="museum?.zoom(.85)" title="放大" aria-label="放大">＋</button>
    <button @click="museum?.zoom(1.18)" title="缩小" aria-label="缩小">−</button>
   </div>
   <ArtworkDetail v-if="selected" :artwork="selected" @close="close" @inspect="inspectArtwork(selected)"/>
   <CraftExperience v-if="activeCraft" :id="activeCraft" @close="closeCraft"/>
   <ObjectViewer v-if="inspectedArtwork || inspectedOrnament!==undefined" :key="inspectedArtwork?.id ?? inspectedOrnament" :artwork="inspectedArtwork" :preview-texture="inspectedTexture" :region="inspectedRegion" :ornament="inspectedOrnament" @select-ornament="inspectOrnament" @close="closeViewer"/>
  </section>
 </main>
</template>
