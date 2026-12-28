<script setup>
import { computed, reactive } from 'vue'
import { renderBody, splitSolution } from '../lib/tex'
import { parseTemplate } from '../lib/parser'
import { isStarred, toggleStar } from '../lib/progress'
import InteractiveEmbed from './InteractiveEmbed.vue'

const props = defineProps({
  source: { type: String, default: '' },
  uid: { type: String, default: 'doc' }
})

const blocks = computed(() => parseTemplate(props.source))

const BOX_LABEL = {
  def: '定义',
  theorem: '定理',
  lemma: '引理',
  corollary: '推论',
  note: '说明'
}

const starred = reactive({})
blocks.value.forEach((b, i) => {
  if (b.type === 'problem') {
    starred[i] = isStarred(props.uid + '#p' + i)
  }
})

function onStar(i) {
  starred[i] = toggleStar(props.uid + '#p' + i)
}

function boxLabel(t) {
  return BOX_LABEL[t] || t
}
function boxClass(t) {
  if (t === 'theorem' || t === 'lemma' || t === 'corollary') return 'is-theorem'
  if (t === 'note') return 'is-note'
  return 'is-def'
}
function body(text) {
  return renderBody(text)
}
function solutionRows(text) {
  return splitSolution(text)
}
</script>

<template>
  <div class="content-blocks">
    <template v-for="(b, i) in blocks" :key="i">
      <p v-if="b.type === 'chapter'" class="tpl-chapter">第 {{ b.num }} 章 · {{ b.title }}</p>

      <h2 v-else-if="b.type === 'section'" class="tpl-section">
        <span class="tpl-section-num">{{ b.num }}</span>
        <span>{{ b.title }}</span>
      </h2>

      <h3 v-else-if="b.type === 'subsection'" class="tpl-subsection">
        <span>{{ b.num }}</span>{{ b.title }}
      </h3>

      <div v-else-if="b.type === 'text'" class="tpl-text" v-html="body(b.text)"></div>

      <div v-else-if="['def', 'theorem', 'lemma', 'corollary', 'note'].includes(b.type)" class="tpl-box" :class="boxClass(b.type)">
        <div class="tpl-box-head">
          <span class="tpl-box-label">{{ boxLabel(b.type) }}</span>
          <span class="tpl-box-num">{{ b.num }}</span>
          <span class="tpl-box-name">{{ b.name }}</span>
        </div>
        <div class="tpl-box-body" v-html="body(b.text)"></div>
      </div>

      <div v-else-if="b.type === 'problem'" class="tpl-problem">
        <div class="tpl-problem-head">
          <span class="tpl-problem-label">{{ b.label }}</span>
          <span v-if="b.category" class="tpl-chip">{{ b.category }}</span>
          <span v-if="b.level" class="tpl-chip level">{{ b.level }}</span>
          <span v-if="b.tag" class="tpl-chip tag">{{ b.tag }}</span>
          <button class="tpl-star" :class="{ on: starred[i] }" @click="onStar(i)">
            {{ starred[i] ? '★ 已收藏' : '☆ 收藏' }}
          </button>
        </div>
        <div class="tpl-problem-body" v-html="body(b.text)"></div>
      </div>

      <div v-else-if="b.type === 'solution'" class="tpl-solution">
        <div class="tpl-solution-title">{{ b.title }}</div>
        <div v-for="(row, ri) in solutionRows(b.text)" :key="ri" class="tpl-sol-row">
          <span v-if="row.label" class="tpl-sol-label">{{ row.label }}</span>
          <div class="tpl-sol-text" v-html="body(row.text)"></div>
        </div>
      </div>

      <InteractiveEmbed v-else-if="b.type === 'interactive'" :block="b" />
    </template>
  </div>
</template>