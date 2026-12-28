<script setup>
import { watch } from 'vue'
import { useRoute } from 'vue-router'
import SiteHeader from './components/SiteHeader.vue'
import SiteFooter from './components/SiteFooter.vue'

const route = useRoute()

// 路由切换时关闭可能残留的移动端抽屉状态
watch(() => route.fullPath, () => {
  document.documentElement.classList.remove('mobile-drawer-open')
})
</script>

<template>
  <div class="app-shell">
    <SiteHeader />
    <main class="app-main">
      <RouterView />
    </main>
    <SiteFooter />
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: transparent;
}
.app-main {
  flex: 1;
}
</style>