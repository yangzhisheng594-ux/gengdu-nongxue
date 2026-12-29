import { createRouter, createWebHashHistory } from 'vue-router'

import HomePage from './pages/HomePage.vue'
import LibraryPage from './pages/LibraryPage.vue'
import AiPage from './pages/AiPage.vue'
import ExamPage from './pages/ExamPage.vue'
import ProfilePage from './pages/ProfilePage.vue'
import CommunityPage from './pages/CommunityPage.vue'

const routes = [
  { path: '/', name: 'home', component: HomePage, meta: { title: '介绍' } },
  { path: '/knowledge', name: 'knowledge', component: LibraryPage, meta: { library: 'knowledge', title: '知识库' } },
  { path: '/exercises', name: 'exercises', component: LibraryPage, meta: { library: 'exercise', title: '习题库' } },
  { path: '/cramming', name: 'cramming', component: LibraryPage, meta: { library: 'cramming', title: '速览' } },
  { path: '/ai', name: 'ai', component: AiPage, meta: { title: 'AI 伴学' } },
  { path: '/exam', name: 'exam', component: ExamPage, meta: { title: '智能组卷' } },
  { path: '/profile', name: 'profile', component: ProfilePage, meta: { title: '我的' } },
  { path: '/community', name: 'community', component: CommunityPage, meta: { title: '社区' } },
  { path: '/:pathMatch(.*)*', redirect: '/' }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    return { top: 0, left: 0, behavior: 'instant' }
  }
})

router.afterEach((to) => {
  const t = to.meta.title
  document.title = t ? `${t} · 耕读农学` : '耕读农学 · 华农农学复习与题库'
})

export default router