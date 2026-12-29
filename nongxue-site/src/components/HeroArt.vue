<script setup>
defineProps({
  motif: { type: String, default: 'leaf' }
})
</script>

<template>
  <svg class="hero-art" viewBox="0 0 240 170" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <!-- 鱼类 -->
    <g v-if="motif === 'fish'">
      <path d="M40 85 C 70 40, 150 34, 196 78 L 226 52 L 216 85 L 226 118 L 196 92 C 150 136, 70 130, 40 85 Z" stroke-width="1.7" />
      <path d="M40 85 C 34 78, 30 72, 28 66 M40 85 C 34 92, 30 98, 28 104" stroke-width="1.3" />
      <path d="M92 62 C 102 76, 102 94, 92 108" stroke-width="1.2" opacity=".7" />
      <path d="M128 46 C 138 58, 140 68, 136 78" stroke-width="1.2" opacity=".55" />
      <path d="M112 112 C 124 124, 136 128, 146 124" stroke-width="1.2" opacity=".55" />
      <circle cx="68" cy="78" r="4.5" fill="#c8751f" stroke="none" />
      <circle cx="150" cy="34" r="6" stroke-width="1.1" opacity=".65" />
      <circle cx="170" cy="20" r="4" stroke-width="1.1" opacity=".5" />
      <circle cx="188" cy="12" r="2.8" stroke-width="1.1" opacity=".4" />
    </g>

    <!-- 植物学：叶片 -->
    <g v-else-if="motif === 'leaf'">
      <path d="M120 162 C 120 120, 118 86, 122 40" stroke-width="1.6" />
      <path d="M120 96 C 70 92, 44 66, 40 34 C 90 30, 118 56, 120 96 Z" stroke-width="1.6" />
      <path d="M120 126 C 168 122, 198 98, 202 64 C 154 60, 124 88, 120 126 Z" stroke-width="1.6" />
      <path d="M120 96 C 96 78, 70 56, 48 40 M120 126 C 148 110, 178 86, 196 72" opacity=".65" />
      <path d="M120 40 C 108 30, 104 22, 106 14 C 118 18, 124 28, 122 40" fill="#c8751f" fill-opacity=".32" />
    </g>

    <!-- 光响应曲线 -->
    <g v-else-if="motif === 'lightCurve'">
      <path d="M24 130 C 60 64, 110 50, 226 44 L226 136 L24 136 Z" fill="#c8751f" fill-opacity="0.16" stroke="none" />
      <path d="M14 146 H226 M24 152 V10" stroke-width="1.4" />
      <path d="M24 130 C 60 64, 110 50, 226 44" stroke-width="2" />
      <line x1="76" y1="136" x2="76" y2="96" stroke-width="1" opacity=".5" />
      <line x1="108" y1="136" x2="108" y2="78" stroke-width="1" opacity=".5" />
      <line x1="148" y1="136" x2="148" y2="62" stroke-width="1" opacity=".5" />
      <line x1="192" y1="136" x2="192" y2="49" stroke-width="1" opacity=".5" />
      <circle cx="108" cy="78" r="4.5" fill="#c8751f" stroke="none" />
      <line x1="108" y1="78" x2="108" y2="136" stroke-dasharray="3 4" stroke="#c8751f" />
    </g>

    <!-- 遗传学：棋盘格 -->
    <g v-else-if="motif === 'punnett'">
      <rect x="42" y="22" width="156" height="124" stroke-width="1.5" />
      <line x1="120" y1="22" x2="120" y2="146" stroke-width="1.1" />
      <line x1="42" y1="84" x2="198" y2="84" stroke-width="1.1" />
      <circle cx="81" cy="53" r="9" fill="#c8751f" stroke="none" />
      <circle cx="159" cy="53" r="9" fill="currentColor" stroke="none" />
      <circle cx="81" cy="115" r="9" fill="currentColor" stroke="none" />
      <circle cx="159" cy="115" r="9" fill="#c8751f" stroke="none" opacity=".5" />
    </g>

    <!-- 土壤肥料学：质地三角图 -->
    <g v-else-if="motif === 'triangle'">
      <path d="M120 16 L24 152 H216 Z" stroke-width="1.6" />
      <path d="M120 62 L72 116 H168 Z" opacity=".45" />
      <path d="M96 92 L88 60 M144 92 L152 60 M72 116 L168 116" opacity=".4" />
      <circle cx="126" cy="104" r="5" fill="#c8751f" stroke="none" />
      <path d="M62 70 L120 16 L178 70" stroke-dasharray="3 4" opacity=".5" />
    </g>

    <!-- 作物栽培学：稻穗 -->
    <g v-else>
      <path d="M116 162 C 114 116, 104 72, 82 24" stroke-width="1.8" />
      <path d="M116 140 C 140 120, 168 110, 196 106" stroke-width="1.4" />
      <ellipse cx="74" cy="28" rx="5.5" ry="10" transform="rotate(-30 74 28)" fill="#c8751f" stroke="none" />
      <ellipse cx="86" cy="40" rx="5.5" ry="10" transform="rotate(-30 86 40)" fill="#c8751f" stroke="none" />
      <ellipse cx="94" cy="56" rx="5.5" ry="10" transform="rotate(-30 94 56)" fill="#c8751f" stroke="none" opacity=".8" />
      <ellipse cx="102" cy="74" rx="5.5" ry="10" transform="rotate(-30 102 74)" fill="#c8751f" stroke="none" opacity=".65" />
      <ellipse cx="90" cy="52" rx="5.5" ry="10" transform="rotate(30 90 52)" fill="currentColor" stroke="none" opacity=".5" />
      <ellipse cx="100" cy="70" rx="5.5" ry="10" transform="rotate(30 100 70)" fill="currentColor" stroke="none" opacity=".4" />
      <path d="M52 92 C 74 96, 92 106, 104 122" stroke-width="1.2" opacity=".55" />
    </g>
  </svg>
</template>

<style scoped>
.hero-art {
  width: 78%;
  max-width: 300px;
  height: auto;
  color: var(--navy);
}
@media (max-width: 760px) {
  .hero-art {
    width: 82%;
  }
}
</style>