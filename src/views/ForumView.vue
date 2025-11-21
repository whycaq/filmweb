<template>
  <div class="forum-page">
    <div class="container">
      <div class="forum-header">
        <h1 class="page-title">论坛讨论</h1>
        <router-link 
          v-if="isAuthenticated"
          to="/forum/create" 
          class="btn-primary"
        >
          <i class="fas fa-plus"></i>
          发布新帖
        </router-link>
        <router-link 
          v-else
          to="/login" 
          class="btn-primary"
        >
          <i class="fas fa-sign-in-alt"></i>
          登录后发布
        </router-link>
      </div>

      <!-- 成功提示 -->
      <div v-if="showSuccessMessage" class="success-message">
        <i class="fas fa-check-circle"></i>
        帖子发布成功！
      </div>

      <div class="forum-filters">
        <button 
          v-for="filter in filters" 
          :key="filter.value"
          @click="activeFilter = filter.value"
          :class="['filter-btn', { 'active': activeFilter === filter.value }]"
        >
          {{ filter.label }}
        </button>
      </div>

      <div v-if="loading" class="loading-state">
        <p>加载中...</p>
      </div>
      <div v-else-if="error" class="error-state">
        <p>加载失败: {{ error }}</p>
      </div>
      <div v-else>
        <div class="posts-list">
          <div v-for="post in filteredPosts" :key="post.id" class="post-card">
            <div class="post-header">
              <div class="post-type" :class="post.post_type">
                {{ getPostTypeLabel(post.post_type) }}
              </div>
              <h3 class="post-title">{{ post.title }}</h3>
            </div>
            <p class="post-content">{{ post.content.substring(0, 200) }}{{ post.content.length > 200 ? '...' : '' }}</p>
            <div class="post-footer">
              <div class="post-author-info">
                <img 
                  :src="(post as any).users?.avatar_url || 'https://via.placeholder.com/32'" 
                  :alt="(post as any).users?.username" 
                  class="author-avatar"
                />
                <span class="author-name">{{ (post as any).users?.username || '匿名用户' }}</span>
              </div>
              <div class="post-stats">
                <span class="stat-item">
                  <i class="fas fa-eye"></i>
                  {{ post.view_count || 0 }}
                </span>
                <span class="stat-item">
                  <i class="fas fa-heart"></i>
                  {{ post.like_count || 0 }}
                </span>
                <span class="post-date">{{ formatDate(post.created_at) }}</span>
              </div>
            </div>
          </div>
        </div>

        <div v-if="filteredPosts.length === 0" class="empty-state">
          <p>暂无帖子</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { usePostStore } from '@/stores/postStore'
import { useAuthStore } from '@/stores/authStore'
import type { Post } from '@/services/supabase'

const route = useRoute()
const postStore = usePostStore()
const authStore = useAuthStore()

// 检查用户是否已登录
const isAuthenticated = computed(() => authStore.isAuthenticated)

// 成功提示
const showSuccessMessage = ref(false)

// 监听路由查询参数，如果发布成功则显示提示并刷新列表
watch(() => route.query.success, (success) => {
  if (success === 'true') {
    showSuccessMessage.value = true
    // 刷新帖子列表
    postStore.fetchPosts()
    // 3秒后隐藏提示
    setTimeout(() => {
      showSuccessMessage.value = false
    }, 3000)
  }
}, { immediate: true })

// 使用 store 中的帖子数据
const posts = computed(() => postStore.posts)
const loading = computed(() => postStore.loading)
const error = computed(() => postStore.error)

const activeFilter = ref<string>('all')

const filters = [
  { label: '全部', value: 'all' },
  { label: '讨论', value: 'discussion' },
  { label: '影评', value: 'review' },
  { label: '提问', value: 'question' }
]

const filteredPosts = computed(() => {
  if (activeFilter.value === 'all') {
    return posts.value
  }
  return posts.value.filter(post => post.post_type === activeFilter.value)
})

const getPostTypeLabel = (type: string) => {
  const labels: Record<string, string> = {
    discussion: '讨论',
    review: '影评',
    question: '提问'
  }
  return labels[type] || type
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN')
}

onMounted(async () => {
  // 如果 store 中没有数据，则从数据库加载
  if (postStore.posts.length === 0) {
    await postStore.fetchPosts()
  }
  
  // 检查是否有成功提示
  if (route.query.success === 'true') {
    showSuccessMessage.value = true
    setTimeout(() => {
      showSuccessMessage.value = false
    }, 3000)
  }
})
</script>

<style scoped>
.forum-page {
  min-height: calc(100vh - 70px);
  background-color: #f5f5f5;
  padding: 40px 0 64px;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
}

.forum-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
}

.page-title {
  font-size: 2rem;
  font-weight: 600;
  color: #2c3e50;
}

.btn-primary {
  border-radius: 4px;
  white-space: nowrap;
  background-color: #34495e;
  color: white;
  padding: 10px 20px;
  transition: background-color 0.2s;
  display: inline-block;
  text-align: center;
  text-decoration: none;
  border: none;
  cursor: pointer;
  font-size: 14px;
}

.btn-primary:hover {
  background-color: #2c3e50;
}

.forum-filters {
  display: flex;
  gap: 12px;
  margin-bottom: 32px;
  flex-wrap: wrap;
}

.filter-btn {
  padding: 6px 14px;
  border-radius: 4px;
  border: 1px solid #bdc3c7;
  background-color: white;
  color: #34495e;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 13px;
}

.filter-btn:hover {
  border-color: #95a5a6;
  color: #2c3e50;
  background-color: #ecf0f1;
}

.filter-btn.active {
  background-color: #34495e;
  color: white;
  border-color: #34495e;
}

.posts-list {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.post-card {
  background-color: white;
  border-radius: 4px;
  padding: 20px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
  transition: box-shadow 0.2s;
  border: 1px solid #e0e0e0;
}

.post-card:hover {
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
}

.post-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.post-type {
  padding: 3px 10px;
  border-radius: 3px;
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
}

.post-type.discussion {
  background-color: #e8f4f8;
  color: #2c3e50;
  border: 1px solid #bdc3c7;
}

.post-type.review {
  background-color: #fef5e7;
  color: #7d6608;
  border: 1px solid #f4d03f;
}

.post-type.question {
  background-color: #ebf5fb;
  color: #2874a6;
  border: 1px solid #85c1e2;
}

.post-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  flex: 1;
}

.post-content {
  color: #4b5563;
  line-height: 1.6;
  margin-bottom: 16px;
}

.post-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16px;
  border-top: 1px solid #e5e7eb;
}

.post-author-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.author-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
}

.author-name {
  color: #1f2937;
  font-weight: 500;
  font-size: 0.875rem;
}

.post-stats {
  display: flex;
  align-items: center;
  gap: 16px;
  color: #6b7280;
  font-size: 0.875rem;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.post-date {
  color: #9ca3af;
}

.empty-state,
.loading-state,
.error-state {
  text-align: center;
  padding: 64px 0;
  color: #6b7280;
}

.error-state {
  color: #ef4444;
}

.success-message {
  padding: 12px 16px;
  background-color: #d4edda;
  border: 1px solid #c3e6cb;
  border-radius: 4px;
  color: #155724;
  margin-bottom: 24px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  animation: slideDown 0.3s ease-out;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 640px) {
  .forum-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .post-footer {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
}
</style>

