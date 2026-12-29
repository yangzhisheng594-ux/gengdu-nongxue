<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({
  block: { type: Object, required: true }
})

const frameRef = ref(null)
// 各交互页实测高度 [桌面, 移动] 作为初值，避免 load 后尺寸突变（R10）
const EST = {
  'photo-light-response.html': [373, 523],
  'mendel-ratio.html': [373, 523],
  'soil-triangle.html': [373, 523],
  'fish-model.html': [451, 532],
  'fish-atlas.html': [499, 648],
  'crop-growth.html': [451, 499],
  'animal-cell.html': [393, 492],
  'plant-cell.html': [400, 492],
  'chloroplast-model.html': [393, 492],
  'mitochondria-model.html': [393, 492],
  'membrane-model.html': [393, 510],
  'sheep-model.html': [454, 542],
  'cow-model.html': [454, 542],
  'pig-model.html': [476, 542],
  'chicken-model.html': [436, 542],
  'duck-model.html': [393, 523],
  'crop-growth-2.html': [510, 536],
  'plant-organs.html': [455, 499],
  'microbes.html': [491, 536],
  'farm-animals-2.html': [455, 562],
  'aquatic.html': [455, 536]
}
const height = ref(420)

const src = computed(() => {
  const s = String(props.block.src || '').trim()
  if (!s) return ''
  if (/^(https?:)?\//.test(s)) return s
  return './' + s.replace(/^\.?\//, '') + '?v=20261229b'
})

if (typeof window !== 'undefined') {
  const name = String(props.block.src || '').split('/').pop()
  const pair = EST[name]
  if (pair) height.value = window.matchMedia('(max-width: 620px)').matches ? pair[1] : pair[0]
}

function onMessage(e) {
  if (!frameRef.value || e.source !== frameRef.value.contentWindow) return
  const d = e.data
  if (d && d.type === 'agr-embed-height' && Number.isFinite(d.height)) {
    height.value = Math.max(240, Math.min(900, Math.round(d.height)))
  }
}

function onLoad() {
  try {
    frameRef.value.contentWindow.postMessage({ type: 'agr-embed-init' }, '*')
  } catch {}
  try {
    const h = frameRef.value.contentWindow.document && frameRef.value.contentWindow.document.body
    if (h) height.value = Math.max(240, Math.min(900, h.scrollHeight + 8))
  } catch {}
}

onMounted(() => window.addEventListener('message', onMessage))
onBeforeUnmount(() => window.removeEventListener('message', onMessage))
</script>

<template>
  <div class="tpl-interactive">
    <div class="tpl-interactive-head">
      <span class="tpl-interactive-kicker">交互演示</span>
      <span class="tpl-interactive-title">{{ block.title }}</span>
    </div>
    <div class="tpl-interactive-frame">
      <iframe
        v-if="src"
        ref="frameRef"
        :src="src"
        :style="{ height: height + 'px' }"
        loading="lazy"
        :title="block.title"
        @load="onLoad"
      ></iframe>
      <div v-else class="interactive-missing">交互文件缺失：{{ block.kind }}</div>
    </div>
    <p v-if="block.note" class="tpl-interactive-note">{{ block.note }}</p>
  </div>
</template>

<style scoped>
.interactive-missing {
  padding: 28px;
  text-align: center;
  color: var(--muted);
  font-size: 13px;
}
</style>