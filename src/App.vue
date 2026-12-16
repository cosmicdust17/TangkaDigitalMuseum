<script setup lang="ts">
import { ref,computed,onMounted,onBeforeUnmount,nextTick } from 'vue'
import type { Artwork } from './types'
import { categories, categoryOf } from './categories'
import { assetUrl } from './types'
import { createMuseum } from './museum/Museum'
import ArtworkDetail from './components/ArtworkDetail.vue'
import CraftExperience from './components/CraftExperience.vue'
import ObjectViewer from './components/ObjectViewer.vue'
import { crafts, type CraftId } from './museum/crafts'
import { views,order,ring,branches,wallLines,desks,seats,tables,placements } from './museum/layout'
const zone=ref(0),mapOpen=ref(window.innerWidth>900),catalog=ref(true)
function go(id:number){
 close()
 if(category.value!=='all'){category.value='all';museum?.filter('all')}
 museum?.go(id)
}
const activeCraft=ref<CraftId|null>(null)
const inspectedArtwork=ref<Artwork>()
const inspectedOrnament=ref<number>()
function focusCraft(id:CraftId){close();museum?.focusCraft(id)}
function inspectArtwork(artwork:Artwork){inspectedArtwork.value=artwork;museum?.setPaused(true)}
function inspectOrnament(index:number){inspectedOrnament.value=index;museum?.setPaused(true)}
function closeViewer(){inspectedArtwork.value=undefined;inspectedOrnament.value=undefined;museum?.setPaused(false)}
function openCraft(id:CraftId){selected.value=null;museum?.clear();museum?.setPaused(true);activeCraft.value=id}
function closeCraft(){activeCraft.value=null;museum?.setPaused(false)}
const host=ref<HTMLElement>();const artworks=ref<Artwork[]>([]);const selected=ref<Artwork|null>(null);const loaded=ref(0);const error=ref('');const notices=ref<string[]>([]);const ready=ref(false);const intro=ref(false)
const category=ref('all');const filtered=computed(()=>artworks.value.filter(a=>category.value==='all'||categoryOf(a.category)===category.value))
const currentCategory=computed(()=>categories.find(c=>c.id===category.value)?.label || '唐卡艺术')
function changeCategory(){close();museum?.filter(category.value)}
let museum:ReturnType<typeof createMuseum>|undefined;const abort=new AbortController()
function reload(){window.location.reload()}
function close(){selected.value=null;museum?.clear()}
function reset(){selected.value=null;category.value='all';museum?.filter('all')}
function key(e:KeyboardEvent){if(e.key==='Escape'){if(activeCraft.value)closeCraft();else close()}}
async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notices.value=['浏览器未允许全屏，请使用浏览器全屏功能。']}}
onMounted(async()=>{window.addEventListener('keydown',key);try{const response=await fetch(assetUrl('artworks.json'),{signal:abort.signal});if(!response.ok)throw Error('馆藏数据暂时无法加载');const data=await response.json();if(!Array.isArray(data)||!data.length)throw Error('当前暂无可展示的馆藏');if(!data.every(a=>a.id&&a.title&&/^artworks\/[a-z0-9-]+\.jpg$/.test(a.image)&&/^https:\/\/www\.metmuseum\.org\/art\/collection\/search\/\d+$/.test(a.source_url)&&a.width>0&&a.height>0)||new Set(data.map(a=>a.id)).size!==data.length)throw Error('馆藏数据格式异常');artworks.value=data;await nextTick();if(abort.signal.aborted)return;museum=createMuseum(host.value!,data,a=>selected.value=a,n=>loaded.value=n,title=>notices.value.push(`图片暂未加载：${title}`),openCraft,inspectArtwork,inspectOrnament,id=>zone.value=id);ready.value=true}catch(e){if(!abort.signal.aborted)error.value=e instanceof Error?e.message:'无法初始化3D展厅，请检查浏览器是否支持 WebGL'}})
onBeforeUnmount(()=>{abort.abort();museum?.dispose();window.removeEventListener('keydown',key)})
</script>
<template><main :class="{ 'has-detail':selected,'catalog-open':catalog }"><header><div class="brand-mark" aria-hidden="true">❖</div><div class="brand"><h1>唐卡数字展馆</h1><p>TANGKA DIGITAL MUSEUM</p></div><div class="header-caption">一方画境 · 万象于心 <span>THE ART OF CONTEMPLATION</span></div><nav><button @click="reset" :disabled="!ready">↺ <span>初始视角</span></button><button @click="fullscreen">⛶ <span>全屏</span></button></nav></header><section class="stage"><div ref="host" class="canvas-host" :aria-busy="!ready"></div>
<div class="zones" aria-label="展区快速导航">
 <button v-for="i in [0,...order,2]" :key="i" :data-zone="i" :aria-pressed="zone===i" @click="go(i)">
 <b v-if="i">0{{i}}</b>{{ views[i].name }}</button>
</div>
<div class="plan" :class="{folded:!mapOpen}">
 <button :aria-expanded="mapOpen" @click="mapOpen=!mapOpen">平面导览　{{ views[zone].name }}　{{mapOpen?'−':'＋'}}</button>
 <svg v-if="mapOpen" viewBox="-22 -16 44 34" aria-label="七区平面图">
  <g fill="none" stroke="#a59478" stroke-width=".38">
   <path d="M-2.35 14 H-20 V-14 H20 V14 H2.35"/>
   <polyline v-for="(line,i) of wallLines" :key="i" :points="line.join(' ')"/>
   <circle :r="ring" stroke="#ffd27b"/>
   <polyline v-for="(line,i) of branches" :key="'p'+i" :points="line.join(' ')" stroke="#ffd27b" stroke-dasharray=".6 .4"/>
   <path v-for="p of placements.filter(p=>p.suspended)" :key="p.x+'-'+p.z" :d="'M'+(p.x-1.2)+' '+p.z+'h2.4'"/>
   <circle v-for="p of [...desks,...seats,...tables]" :key="p.join()" :cx="p[0]" :cy="p[1]" r=".62"/>
  </g>
  <g v-for="i of 7" :key="i" :transform="'translate('+views[i].marker.join(' ')+')'" @click="go(i)" style="cursor:pointer">
   <circle r="1.95" :fill="zone===i?'#a64227':'#192733'" stroke="#efc88a" stroke-width=".22"/>
   <text y=".9" text-anchor="middle" font-size="2.65" fill="#fff">{{ i }}</text>
  </g>
 </svg>
</div>
<button class="catalog-toggle" @click="catalog=!catalog" :aria-expanded="catalog">{{catalog?'收起':'展开'}}馆藏　{{catalog?'−':'＋'}}</button>
<aside v-show="catalog" class="navigation"><p class="eyebrow">EXPLORE / 展厅导览</p><button class="hall active" @click="reset"><span>01</span> 唐卡艺术厅 <small>{{ artworks.length }} 件开放馆藏</small></button><button class="intro-toggle" @click="intro=!intro" :aria-expanded="intro">展馆介绍 {{ intro?'−':'+' }}</button><p v-if="intro" class="intro">以三维空间呈现大都会艺术博物馆的开放馆藏。二十件作品涵盖五类题材及不同材质；分类为本展馆策展归类；建筑与纹样为本项目的数字空间设计，并非历史建筑复原。</p><label class="category-label" for="category-filter">按题材浏览</label><select id="category-filter" v-model="category" @change="changeCategory" aria-label="题材分类"><option value="all">全部作品 · {{ artworks.length }}</option><option v-for="c in categories" :key="c.id" :value="c.id">{{ c.label }} · {{ artworks.filter(a=>categoryOf(a.category)===c.id).length }}</option></select><p class="filter-count" aria-live="polite">当前 {{ filtered.length }} / {{ artworks.length }} 件</p><div class="collection-index"><button v-for="a in filtered" :key="a.id" :class="{chosen:selected?.id===a.id}" @click="museum?.select(a.id)" :title="a.title"><span>{{ String(artworks.findIndex(x=>x.id===a.id)+1).padStart(2,'0') }}</span>{{ a.title }}</button></div><details class="craft-explainer"><summary>定位 · 五座工艺台</summary><p>工艺台为教学示意模型，不是真实馆藏。</p><button v-for="craft in crafts" :key="craft.id" class="craft-entry" @click="focusCraft(craft.id)">{{ craft.title }} ↗</button></details><p class="navigation-note">THE MET · OPEN ACCESS<br>真实馆藏 / 数字呈现</p></aside><div v-if="error" class="status error" role="alert"><h2>展厅暂时无法打开</h2><p>{{ error }}</p><button @click="reload">重新加载</button></div><div v-else-if="!ready" class="status" role="status">正在开启展厅…</div><p v-if="ready&&loaded<artworks.length" class="loading" role="status">馆藏图像载入 {{ loaded }} / {{ artworks.length }}</p><p v-if="notices.length" class="notice" role="status">{{ notices.join('；') }}</p><div class="zoom-controls" aria-label="视角控制"><button @click="museum?.zoom(.82)" aria-label="放大" :disabled="!ready">＋</button><span></span><button @click="museum?.zoom(1.22)" aria-label="缩小" :disabled="!ready">−</button><span></span><button @click="reset" aria-label="恢复初始视角" :disabled="!ready">↺</button></div><ArtworkDetail v-if="selected" :artwork="selected" @close="close"/><CraftExperience v-if="activeCraft" :id="activeCraft" @close="closeCraft"/><ObjectViewer v-if="inspectedArtwork || inspectedOrnament!==undefined" :artwork="inspectedArtwork" :ornament="inspectedOrnament" @close="closeViewer"/></section><footer><div class="instructions"><span>WASD · 移动</span><span>左键拖动 · 旋转</span><span>滚轮 · 缩放</span><span>右键拖动 · 横移</span><span>单击画作 · 靠近　双击 · 三维鉴赏</span></div><p class="selected-title">{{ selected?.title || '自由观展，静心入境' }}</p><p class="count"><b>{{ String(artworks.length).padStart(2,'0') }}</b> 件馆藏 <span>·</span> 07 展区</p></footer></main></template>
