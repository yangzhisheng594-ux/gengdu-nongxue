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
  'fish-model.html': [455, 572],
  'fish-atlas.html': [557, 647],
  'seed-model.html': [455, 550],
  'animal-cell.html': [455, 550],
  'plant-cell.html': [455, 554],
  'sheep-model.html': [455, 580],
  'pig-model.html': [455, 580]
}
const height = ref(420)

const src = computed(() => {
  const s = String(props.block.src || '').trim()
  if (!s) return ''
  if (/^(https?:)?\//.test(s)) return s
  return './' + s.replace(/^\.?\//, '')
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