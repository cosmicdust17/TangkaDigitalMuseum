<script setup lang="ts">
import { ref, watch } from 'vue'
import { assetUrl, type Artwork } from '../types'
const props=defineProps<{artwork:Artwork}>()
defineEmits<{close:[];inspect:[]}>()
const more=ref(false)
watch(()=>props.artwork.id,()=>{more.value=false})
</script>

<template>
 <aside class="detail glass" aria-label="作品详情">
  <div class="panel-bar">
   <h2>{{ artwork.title }}</h2>
   <button class="icon-button" title="关闭作品详情" aria-label="关闭作品详情" @click="$emit('close')">×</button>
  </div>
  <button class="detail-image" :aria-label="'三维鉴赏 '+artwork.title" @click="$emit('inspect')">
   <img :src="assetUrl(artwork.image)" :alt="artwork.title" decoding="async">
   <span class="image-action">⤢ 三维鉴赏</span>
  </button>
  <div class="detail-content">
   <p>{{ artwork.period }} · {{ artwork.region }}</p>
   <p>{{ artwork.material }}</p>
   <button class="detail-more" :aria-expanded="more" @click="more=!more">{{ more?'收起资料':'作品资料' }} {{ more?'−':'＋' }}</button>
   <div v-if="more" class="detail-archive">
    <p>{{ artwork.title_en }}</p>
    <p>{{ artwork.description }}</p>
    <p>{{ artwork.craft_note }}</p>
    <p>{{ artwork.looking_guide }}</p>
    <p v-if="artwork.cultural_meaning">{{ artwork.cultural_meaning }}</p>
    <p>{{ artwork.museum }} · {{ artwork.accession_number }}</p>
    <p>{{ artwork.credit_line }} · {{ artwork.dimensions }}</p>
    <p>{{ artwork.interpretation_basis }}</p>
    <p>{{ artwork.image_rights }}</p>
   </div>
   <a class="source-link" :href="artwork.source_url" target="_blank" rel="noreferrer">馆藏原档 ↗</a>
  </div>
 </aside>
</template>
