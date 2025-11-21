<template>
  <footer class="footer">
    <div class="container">
      <div class="footer-content">
        <div class="footer-section">
          <h3>影视论坛</h3>
          <p>电影爱好者的交流平台</p>
        </div>
        
        <div class="footer-section">
          <h4>快速链接</h4>
          <router-link to="/" class="footer-link">首页</router-link>
          <router-link to="/movies" class="footer-link">电影库</router-link>
          <router-link to="/forum" class="footer-link">论坛</router-link>
        </div>
        
        <div class="footer-section">
          <h4>技术栈</h4>
          <p>Vue 3 + TypeScript</p>
          <p>Supabase + Netlify</p>
        </div>
      </div>
      
      <div class="footer-bottom">
        <p>&copy; 2024 影视论坛. 作业项目演示</p>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
// 暂无需要处理的逻辑
</script>

<style scoped>
.footer {
  background: #ffffff;
  border-top: 1px solid #e5e7eb;
  padding: 48px 0 24px;
  margin-top: 64px;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
}

.footer-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 32px;
  margin-bottom: 32px;
}

.footer-section h3 {
  color: #2c3e50;
  margin-bottom: 12px;
  font-weight: 600;
  font-size: 1.1rem;
}

.footer-section h4 {
  color: #1f2937;
  margin-bottom: 16px;
  font-weight: 600;
  font-size: 0.875rem;
}

.footer-section p {
  color: #6b7280;
  font-size: 0.875rem;
  line-height: 1.6;
  margin-bottom: 8px;
}

.footer-link {
  display: block;
  margin-bottom: 10px;
  font-size: 0.875rem;
  color: #6b7280;
  transition: color 0.3s ease;
  text-decoration: none;
}

.footer-link:hover {
  color: #34495e;
  text-decoration: underline;
}

.footer-bottom {
  text-align: center;
  padding-top: 24px;
  border-top: 1px solid #e5e7eb;
  color: #9ca3af;
  font-size: 0.875rem;
}

@media (max-width: 768px) {
  .footer-content {
    grid-template-columns: 1fr;
    gap: 20px;
  }
}
</style>