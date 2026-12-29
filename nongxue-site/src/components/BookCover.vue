<script setup>
import { computed } from 'vue'
const props = defineProps({
  course: { type: Object, required: true }
})
const longTitle = computed(() => String(props.course.title || '').length > 6)
</script>

<template>
  <div class="book" :style="{ background: course.cover.bg, color: course.cover.ink }">
    <span class="book-spine" aria-hidden="true"></span>
    <div class="book-top">
      <h3 class="book-title" :class="{ long: longTitle }">{{ course.title }}</h3>
      <svg class="book-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
        <path d="M3.5 5.5A1.5 1.5 0 0 1 5 4h4.2c1.5 0 2.8 1.3 2.8 2.8V20c0-1.1-.9-2-2-2H5a1.5 1.5 0 0 1-1.5-1.5v-11Z" />
        <path d="M20.5 5.5A1.5 1.5 0 0 0 19 4h-4.2c-1.5 0-2.8 1.3-2.8 2.8V20c0-1.1.9-2 2-2H19a1.5 1.5 0 0 0 1.5-1.5v-11Z" />
      </svg>
    </div>
    <div class="book-en">{{ course.english }}</div>

    <svg class="book-art" viewBox="0 0 240 170" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <!-- 植物生理学：光响应曲线 -->
      <g v-if="course.cover.motif === 'lightCurve'">
        <path d="M24 130 C 60 64, 110 50, 226 44 L226 136 L24 136 Z" :fill="course.cover.accent" fill-opacity="0.2" stroke="none" />
        <path d="M14 146 H226 M24 152 V10" stroke-width="1.4" />
        <path d="M24 130 C 60 64, 110 50, 226 44" stroke-width="2" />
        <line x1="76" y1="136" x2="76" y2="96" stroke-width="1" opacity=".55" />
        <line x1="108" y1="136" x2="108" y2="78" stroke-width="1" opacity=".55" />
        <line x1="148" y1="136" x2="148" y2="62" stroke-width="1" opacity=".55" />
        <line x1="192" y1="136" x2="192" y2="49" stroke-width="1" opacity=".55" />
        <circle cx="108" cy="78" r="4.5" :fill="course.cover.accent" stroke="none" />
        <line x1="108" y1="78" x2="108" y2="136" stroke-dasharray="3 4" :stroke="course.cover.accent" />
      </g>

      <!-- 遗传学：棋盘格 -->
      <g v-else-if="course.cover.motif === 'punnett'">
        <rect x="42" y="22" width="156" height="124" stroke-width="1.4" />
        <line x1="120" y1="22" x2="120" y2="146" stroke-width="1.1" />
        <line x1="42" y1="84" x2="198" y2="84" stroke-width="1.1" />
        <circle cx="81" cy="53" r="9" :fill="course.cover.accent" stroke="none" />
        <circle cx="159" cy="53" r="9" fill="currentColor" stroke="none" />
        <circle cx="81" cy="115" r="9" fill="currentColor" stroke="none" />
        <circle cx="159" cy="115" r="9" :fill="course.cover.accent" stroke="none" opacity=".55" />
      </g>

      <!-- 生物化学：米氏方程曲线 -->
      <g v-else-if="course.cover.motif === 'enzyme'">
        <path d="M14 146 H226 M24 152 V10" stroke-width="1.4" />
        <path d="M28 134 C 42 68, 68 48, 220 42" stroke-width="2" />
        <line x1="28" y1="42" x2="218" y2="42" stroke-dasharray="4 5" opacity=".7" />
        <line x1="66" y1="62" x2="66" y2="136" stroke-dasharray="3 4" :stroke="course.cover.accent" />
        <line x1="28" y1="62" x2="66" y2="62" stroke-dasharray="3 4" :stroke="course.cover.accent" />
        <circle cx="66" cy="62" r="4.5" :fill="course.cover.accent" stroke="none" />
      </g>

      <!-- 植物学：叶片 -->
      <g v-else-if="course.cover.motif === 'leaf'">
        <path d="M120 162 C 120 120, 118 86, 122 40" stroke-width="1.6" />
        <path d="M120 96 C 70 92, 44 66, 40 34 C 90 30, 118 56, 120 96 Z" stroke-width="1.6" />
        <path d="M120 126 C 168 122, 198 98, 202 64 C 154 60, 124 88, 120 126 Z" stroke-width="1.6" />
        <path d="M120 96 C 96 78, 70 56, 48 40 M120 126 C 148 110, 178 86, 196 72" opacity=".7" />
        <path d="M120 40 C 108 30, 104 22, 106 14 C 118 18, 124 28, 122 40" :fill="course.cover.accent" fill-opacity=".35" />
      </g>

      <!-- 土壤肥料学：质地三角图 -->
      <g v-else-if="course.cover.motif === 'triangle'">
        <path d="M120 16 L24 152 H216 Z" stroke-width="1.6" />
        <path d="M120 62 L72 116 H168 Z" opacity=".5" />
        <path d="M96 92 L88 60 M144 92 L152 60 M72 116 L168 116" opacity=".45" />
        <circle cx="126" cy="104" r="5" :fill="course.cover.accent" stroke="none" />
      </g>

      <!-- 作物栽培学：稻穗 -->
      <g v-else-if="course.cover.motif === 'rice'">
        <path d="M116 162 C 114 116, 104 72, 82 24" stroke-width="1.7" />
        <path d="M116 140 C 140 120, 168 110, 196 106" stroke-width="1.4" />
        <ellipse cx="74" cy="28" rx="5.5" ry="10" transform="rotate(-30 74 28)" :fill="course.cover.accent" stroke="none" />
        <ellipse cx="86" cy="40" rx="5.5" ry="10" transform="rotate(-30 86 40)" :fill="course.cover.accent" stroke="none" />
        <ellipse cx="94" cy="56" rx="5.5" ry="10" transform="rotate(-30 94 56)" :fill="course.cover.accent" stroke="none" opacity=".8" />
        <ellipse cx="102" cy="74" rx="5.5" ry="10" transform="rotate(-30 102 74)" :fill="course.cover.accent" stroke="none" opacity=".65" />
        <ellipse cx="90" cy="52" rx="5.5" ry="10" transform="rotate(30 90 52)" fill="currentColor" stroke="none" opacity=".55" />
        <ellipse cx="100" cy="70" rx="5.5" ry="10" transform="rotate(30 100 70)" fill="currentColor" stroke="none" opacity=".45" />
        <path d="M52 92 C 74 96, 92 106, 104 122" stroke-width="1.2" opacity=".6" />
      </g>

      <!-- 植物保护学：带病斑的叶片 -->
      <g v-else-if="course.cover.motif === 'leafSpot'">
        <path d="M120 158 C 120 120, 118 86, 122 32" stroke-width="1.6" />
        <path d="M120 108 C 66 104, 38 74, 32 34 C 88 28, 118 58, 120 108 Z" stroke-width="1.6" />
        <path d="M120 128 C 170 124, 204 96, 212 58 C 160 52, 124 86, 120 128 Z" stroke-width="1.6" />
        <circle cx="70" cy="68" r="7" :fill="course.cover.accent" stroke="none" opacity=".85" />
        <circle cx="92" cy="86" r="4.5" :fill="course.cover.accent" stroke="none" opacity=".7" />
        <circle cx="168" cy="92" r="7" :fill="course.cover.accent" stroke="none" opacity=".85" />
        <circle cx="188" cy="76" r="4" :fill="course.cover.accent" stroke="none" opacity=".7" />
      </g>

      <!-- 农科模型馆：鱼 -->
      <g v-else-if="course.cover.motif === 'fish'">
        <path d="M40 85 C 70 40, 150 34, 196 78 L 226 52 L 216 85 L 226 118 L 196 92 C 150 136, 70 130, 40 85 Z" stroke-width="1.6" />
        <path d="M40 85 C 34 78, 30 72, 28 66 M40 85 C 34 92, 30 98, 28 104" stroke-width="1.3" />
        <path d="M92 62 C 102 76, 102 94, 92 108" stroke-width="1.2" opacity=".75" />
        <path d="M128 46 C 138 58, 140 68, 136 78" stroke-width="1.2" opacity=".6" />
        <path d="M112 112 C 124 124, 136 128, 146 124" stroke-width="1.2" opacity=".6" />
        <circle cx="68" cy="78" r="4.5" :fill="course.cover.accent" stroke="none" />
        <circle cx="150" cy="34" r="6" stroke-width="1.1" opacity=".7" />
        <circle cx="170" cy="20" r="4" stroke-width="1.1" opacity=".55" />
        <circle cx="188" cy="12" r="2.8" stroke-width="1.1" opacity=".45" />
      </g>

      <!-- 田间试验与生物统计：正态曲线 -->
      <g v-else>
        <path d="M14 146 H226 M24 152 V10" stroke-width="1.4" />
        <path d="M24 140 C 70 138, 84 36, 120 36 C 156 36, 170 138, 216 140" stroke-width="2" />
        <path d="M84 140 C 96 100, 108 78, 120 78 C 132 78, 144 100, 156 140 Z" :fill="course.cover.accent" fill-opacity=".22" stroke="none" />
        <line x1="120" y1="36" x2="120" y2="140" stroke-dasharray="3 4" opacity=".8" />
        <line x1="96" y1="140" x2="96" y2="98" :stroke="course.cover.accent" stroke-dasharray="3 4" />
        <line x1="144" y1="140" x2="144" y2="98" :stroke="course.cover.accent" stroke-dasharray="3 4" />
      </g>
    </svg>
  </div>
</template>

<style scoped>
.book {
  position: relative;
  width: 100%;
  aspect-ratio: 3 / 4.2;
  border-radius: 2px 4px 4px 2px;
  padding: 22px 20px 16px 30px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.35) inset,
    0 10px 22px -10px rgba(22, 35, 63, 0.35),
    0 2px 4px rgba(22, 35, 63, 0.12);
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}
.book::after {
  /* 封面右侧的纸页厚度 */
  content: '';
  position: absolute;
  top: 3px;
  bottom: 3px;
  right: 0;
  width: 5px;
  background: repeating-linear-gradient(
    to bottom,
    rgba(255, 255, 255, 0.55) 0 2px,
    rgba(0, 0, 0, 0.08) 2px 3px
  );
  border-radius: 0 3px 3px 0;
}
.book-spine {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 14px;
  background: linear-gradient(to right, rgba(0, 0, 0, 0.22), rgba(0, 0, 0, 0.04) 60%, rgba(255, 255, 255, 0.12));
}
.book-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}
.book-title {
  margin: 0;
  font-family: var(--serif);
  font-size: 25px;
  font-weight: 700;
  letter-spacing: 0.04em;
  line-height: 1.2;
}
.book-title.long {
  font-size: 20px;
  letter-spacing: 0;
  white-space: nowrap;
}
.book-icon {
  flex-shrink: 0;
  opacity: 0.85;
  margin-top: 2px;
}
.book-en {
  margin-top: 6px;
  font-size: 12.5px;
  letter-spacing: 0.02em;
  opacity: 0.78;
  font-family: var(--serif);
}
.book-art {
  margin-top: auto;
  width: 100%;
  height: auto;
}
@media (max-width: 760px) {
  .book {
    padding: 12px 10px 8px 18px;
  }
  .book-title {
    font-size: 17px;
  }
  .book-title.long {
    font-size: 13px;
  }
  .book-en {
    font-size: 10px;
    margin-top: 2px;
  }
  .book-icon {
    width: 15px;
    height: 15px;
  }
  .book-spine {
    width: 9px;
  }
}
</style>