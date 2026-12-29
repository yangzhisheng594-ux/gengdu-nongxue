<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const links = [
  { to: '/', label: '介绍', key: 'home' },
  { to: '/knowledge', label: '知识库', key: 'knowledge' },
  { to: '/ai', label: 'AI 伴学', key: 'ai' },
  { to: '/community', label: '社区', key: 'community' },
  { to: '/profile', label: '我的', key: 'profile' }
]

const activeKey = computed(() => {
  const p = route.path
  if (['/knowledge', '/exercises', '/cramming'].includes(p)) return 'knowledge'
  if (p === '/ai') return 'ai'
  if (p === '/exam') return ''
  if (p === '/community') return 'community'
  if (p === '/profile') return 'profile'
  return 'home'
})

const mobileTabs = [
  { to: '/knowledge', key: 'knowledge', label: '知识库', icon: 'book' },
  { to: '/ai', key: 'ai', label: 'AI', icon: 'spark' },
  { to: '/profile', key: 'profile', label: '我的', icon: 'user' }
]
</script>

<template>
  <header class="site-header">
    <div class="page-frame header-inner">
      <RouterLink to="/" class="brand" aria-label="耕读农学 首页">
        <svg class="brand-mark" viewBox="0 0 32 32" aria-hidden="true">
          <path d="M16 4c-6 0-10 4.2-10 9.4 0 5 3.8 9.2 8.6 9.8V28h2.8v-4.8C22.2 22.6 26 18.4 26 13.4 26 8.2 22 4 16 4Z" fill="#16233f" />
          <path d="M16 8.2c-3 1.6-5 4.4-5 7.6 0 2.4 1 4.6 2.6 6.1M16 8.2c3 1.6 5 4.4 5 7.6 0 1.3-.3 2.5-.8 3.6" fill="none" stroke="#f3efe4" stroke-width="1.5" stroke-linecap="round" />
          <path d="M16 9.5V21" stroke="#e0a04a" stroke-width="1.6" stroke-linecap="round" />
        </svg>
        <span class="brand-word"><span>耕读</span><em>农学</em></span>
      </RouterLink>

      <nav class="site-nav" aria-label="主导航">
        <RouterLink
          v-for="l in links"
          :key="l.key"
          :to="l.to"
          class="nav-link"
          :class="{ active: activeKey === l.key }"
        >{{ l.label }}</RouterLink>
      </nav>

      <div class="header-auth">
        <RouterLink to="/profile" class="login-link">登录</RouterLink>
        <RouterLink to="/profile" class="btn-dark reg-btn">注册</RouterLink>
      </div>
    </div>
  </header>

  <nav class="mobile-tabbar" aria-label="底部导航">
    <RouterLink v-for="t in mobileTabs" :key="t.to" :to="t.to" class="tab-item" :class="{ active: activeKey === t.key }">
      <svg v-if="t.icon === 'book'" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15.5H6.5A2.5 2.5 0 0 0 4 21V5.5Z" /><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20" /></svg>
      <svg v-else-if="t.icon === 'spark'" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" /><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z" /></svg>
      <svg v-else viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="8.5" r="3.6" /><path d="M5 20c.8-3.6 3.6-5.6 7-5.6s6.2 2 7 5.6" /></svg>
      <span>{{ t.label }}</span>
    </RouterLink>
  </nav>
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 40;
  background: rgba(247, 243, 234, 0.88);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(18, 32, 58, 0.08);
}
.header-inner {
  height: 64px;
  display: flex;
  align-items: center;
  gap: 34px;
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}
.brand-mark {
  width: 30px;
  height: 30px;
}
.brand-word {
  font-family: var(--serif);
  font-size: 22px;
  font-weight: 700;
  letter-spacing: 0.02em;
  color: var(--ink);
  line-height: 1;
}
.brand-word em {
  font-style: normal;
  color: var(--accent);
}
.site-nav {
  display: flex;
  align-items: stretch;
  gap: 26px;
  height: 100%;
}
.nav-link {
  position: relative;
  display: inline-flex;
  align-items: center;
  font-size: 15px;
  color: #3a4356;
  padding: 0 2px;
}
.nav-link:hover {
  color: var(--ink);
}
.nav-link.active {
  color: var(--ink);
  font-weight: 600;
}
.nav-link.active::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 1.5px;
  background: var(--accent);
}
.header-auth {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 16px;
}
.login-link {
  font-size: 14px;
  color: #3a4356;
}
.login-link:hover {
  color: var(--ink);
}
.reg-btn {
  padding: 6px 16px;
  font-size: 14px;
}
.mobile-tabbar {
  display: none;
}
@media (max-width: 760px) {
  .header-inner {
    height: 54px;
    gap: 12px;
  }
  .site-nav,
  .header-auth {
    display: none;
  }
  .mobile-tabbar {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 50;
    display: flex;
    background: rgba(247, 243, 234, 0.96);
    border-top: 1px solid var(--line);
    backdrop-filter: blur(8px);
  }
  .tab-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    padding: 7px 0 6px;
    font-size: 11px;
    color: var(--muted);
  }
  .tab-item.active {
    color: var(--ink);
    font-weight: 600;
  }
}
</style>