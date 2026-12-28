<template>
  <footer class="site-footer">
    <div class="page-frame footer-inner">
      <span>© 2026 耕读农学</span>
      <span class="dim">华中农业大学农学类课程复习站 · 非官方学生项目</span>
      <RouterLink to="/community">学习社区</RouterLink>
      <a href="#/knowledge">知识库</a>
      <span class="dim">内容仅供复习参考</span>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  margin-top: 64px;
  padding: 26px 0 34px;
  border-top: 1px solid var(--line);
  background: rgba(251, 251, 250, 0.6);
}
.footer-inner {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px 22px;
  font-size: 13px;
  color: #5d6676;
}
.dim {
  color: var(--muted);
}
a:hover {
  color: var(--ink);
}
@media (max-width: 760px) {
  .site-footer {
    padding-bottom: 76px;
  }
}
</style>