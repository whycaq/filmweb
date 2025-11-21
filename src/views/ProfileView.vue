<template>
  <div class="profile-page">
    <div class="container">
      <div class="profile-container">
        <div class="profile-header">
          <div class="avatar-section">
            <img 
              :src="user?.avatar_url || 'https://via.placeholder.com/120'" 
              :alt="user?.username" 
              class="avatar"
            />
            <button class="edit-avatar-btn">更换头像</button>
          </div>
          <div class="user-info">
            <h1 class="username">{{ user?.username || '未登录' }}</h1>
            <p class="user-email" v-if="user?.email">{{ user.email }}</p>
            <p class="user-bio" v-if="user?.bio">{{ user.bio }}</p>
            <button class="edit-profile-btn">编辑资料</button>
          </div>
        </div>

        <div class="profile-stats">
          <div class="stat-card">
            <div class="stat-value">{{ userStats.postsCount }}</div>
            <div class="stat-label">发布的帖子</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">{{ userStats.likesCount }}</div>
            <div class="stat-label">获得的点赞</div>
          </div>
          <div class="stat-card">
            <div class="stat-value">{{ userStats.viewsCount }}</div>
            <div class="stat-label">帖子浏览量</div>
          </div>
        </div>

        <div class="profile-content">
          <div class="content-tabs">
            <button 
              v-for="tab in tabs" 
              :key="tab.value"
              @click="activeTab = tab.value"
              :class="['tab-btn', { 'active': activeTab === tab.value }]"
            >
              {{ tab.label }}
            </button>
          </div>

          <div class="tab-content">
            <div v-if="activeTab === 'posts'" class="posts-section">
              <div v-for="post in userPosts" :key="post.id" class="post-item">
                <h3 class="post-title">{{ post.title }}</h3>
                <p class="post-excerpt">{{ post.content.substring(0, 150) }}...</p>
                <div class="post-meta">
                  <span class="post-type">{{ getPostTypeLabel(post.post_type) }}</span>
                  <span class="post-date">{{ formatDate(post.created_at) }}</span>
                  <span class="post-stats">
                    <i class="fas fa-eye"></i> {{ post.view_count || 0 }}
                    <i class="fas fa-heart"></i> {{ post.like_count || 0 }}
                  </span>
                </div>
              </div>
              <div v-if="userPosts.length === 0" class="empty-state">
                <p>还没有发布过帖子</p>
              </div>
            </div>

            <div v-if="activeTab === 'reviews'" class="reviews-section">
              <div v-for="review in userReviews" :key="review.id" class="review-item">
                <h3 class="review-title">{{ review.title }}</h3>
                <p class="review-content">{{ review.content.substring(0, 200) }}...</p>
                <div class="review-meta">
                  <span class="review-date">{{ formatDate(review.created_at) }}</span>
                  <span class="review-stats">
                    <i class="fas fa-heart"></i> {{ review.like_count || 0 }}
                  </span>
                </div>
              </div>
              <div v-if="userReviews.length === 0" class="empty-state">
                <p>还没有发布过影评</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { databaseService, type Post } from '@/services/supabase'

const router = useRouter()
const authStore = useAuthStore()

// 使用store中的用户信息
const user = computed(() => authStore.user)
const userPosts = ref<Post[]>([])
const userReviews = ref<Post[]>([])
const activeTab = ref<string>('posts')
const loading = ref(false)

const tabs = [
  { label: '我的帖子', value: 'posts' },
  { label: '我的影评', value: 'reviews' }
]

const userStats = ref({
  postsCount: 0,
  likesCount: 0,
  viewsCount: 0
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

// 加载用户数据
const loadUserData = async () => {
  if (!authStore.isAuthenticated || !authStore.currentUserId) {
    return
  }

  loading.value = true
  try {
    // 确保认证状态已初始化
    if (!authStore.initialized) {
      await authStore.init()
    }

    // 如果还是没有用户信息，跳转到登录页
    if (!authStore.user && !authStore.session) {
      router.push('/login')
      return
    }

    // 获取用户的帖子（通过user_id筛选）
    const { data: allPosts } = await databaseService.getPosts()
    if (allPosts) {
      const myPosts = allPosts.filter(p => (p as any).user_id === authStore.currentUserId)
      userPosts.value = myPosts.filter(p => p.post_type !== 'review')
      userReviews.value = myPosts.filter(p => p.post_type === 'review')
      
      // 计算统计数据
      userStats.value = {
        postsCount: myPosts.length,
        likesCount: myPosts.reduce((sum, p) => sum + (p.like_count || 0), 0),
        viewsCount: myPosts.reduce((sum, p) => sum + (p.view_count || 0), 0)
      }
    }
  } catch (error) {
    console.error('加载用户数据失败:', error)
  } finally {
    loading.value = false
  }
}

// 监听认证状态变化
watch(() => authStore.isAuthenticated, (isAuth) => {
  if (isAuth) {
    loadUserData()
  } else {
    // 未登录，跳转到登录页
    router.push('/login')
  }
}, { immediate: true })

onMounted(async () => {
  // 确保认证状态已初始化
  if (!authStore.initialized) {
    await authStore.init()
  }

  // 如果未登录，跳转到登录页
  if (!authStore.isAuthenticated) {
    router.push('/login')
    return
  }

  // 加载用户数据
  await loadUserData()
})
</script>

<style scoped>
.profile-page {
  min-height: calc(100vh - 70px);
  background-color: #f5f5f5;
  padding: 40px 0 64px;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
}

.profile-container {
  background-color: white;
  border-radius: 4px;
  padding: 28px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
  border: 1px solid #e0e0e0;
}

.profile-header {
  display: flex;
  gap: 32px;
  margin-bottom: 32px;
  padding-bottom: 32px;
  border-bottom: 1px solid #e5e7eb;
  flex-direction: column;
}

.avatar-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.avatar {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  object-fit: cover;
  border: 4px solid #e5e7eb;
}

.edit-avatar-btn {
  padding: 6px 12px;
  border-radius: 4px;
  border: 1px solid #bdc3c7;
  background-color: white;
  color: #34495e;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.2s;
}

.edit-avatar-btn:hover {
  border-color: #95a5a6;
  color: #2c3e50;
  background-color: #ecf0f1;
}

.user-info {
  flex: 1;
  text-align: center;
}

.username {
  font-size: 1.875rem;
  font-weight: 700;
  margin-bottom: 8px;
  color: #1f2937;
}

.user-email {
  color: #6b7280;
  margin-bottom: 12px;
}

.user-bio {
  color: #4b5563;
  margin-bottom: 16px;
  line-height: 1.6;
}

.edit-profile-btn {
  padding: 10px 20px;
  border-radius: 4px;
  border: 1px solid #95a5a6;
  background-color: white;
  color: #34495e;
  cursor: pointer;
  transition: all 0.2s;
  font-weight: 500;
  font-size: 14px;
}

.edit-profile-btn:hover {
  background-color: #ecf0f1;
  border-color: #7f8c8d;
  color: #2c3e50;
}

.profile-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
  margin-bottom: 32px;
}

.stat-card {
  text-align: center;
  padding: 24px;
  background-color: #f9fafb;
  border-radius: 8px;
}

.stat-value {
  font-size: 2rem;
  font-weight: 600;
  color: #34495e;
  margin-bottom: 8px;
}

.stat-label {
  color: #6b7280;
  font-size: 0.875rem;
}

.profile-content {
  margin-top: 32px;
}

.content-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
  border-bottom: 2px solid #e5e7eb;
}

.tab-btn {
  padding: 12px 24px;
  border: none;
  background: none;
  color: #6b7280;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 500;
  border-bottom: 2px solid transparent;
  margin-bottom: -2px;
  transition: all 0.3s;
}

.tab-btn:hover {
  color: #34495e;
}

.tab-btn.active {
  color: #2c3e50;
  border-bottom-color: #34495e;
  font-weight: 600;
}

.post-item,
.review-item {
  padding: 20px;
  border-bottom: 1px solid #e5e7eb;
}

.post-item:last-child,
.review-item:last-child {
  border-bottom: none;
}

.post-title,
.review-title {
  font-size: 1.125rem;
  font-weight: 600;
  margin-bottom: 8px;
  color: #1f2937;
}

.post-excerpt,
.review-content {
  color: #4b5563;
  line-height: 1.6;
  margin-bottom: 12px;
}

.post-meta,
.review-meta {
  display: flex;
  gap: 16px;
  font-size: 0.875rem;
  color: #6b7280;
}

.post-type {
  padding: 2px 8px;
  border-radius: 3px;
  background-color: #ecf0f1;
  color: #34495e;
  font-size: 12px;
  border: 1px solid #bdc3c7;
}

.post-stats,
.review-stats {
  display: flex;
  gap: 8px;
  align-items: center;
}

.empty-state {
  text-align: center;
  padding: 64px 0;
  color: #6b7280;
}

@media (min-width: 768px) {
  .profile-header {
    flex-direction: row;
    text-align: left;
  }

  .user-info {
    text-align: left;
  }

  .avatar-section {
    align-items: flex-start;
  }
}
</style>

