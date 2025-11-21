<template>
  <div class="home-page">

    <!-- Hero Section -->
    <section class="hero-section">
      <div class="hero-background">
        <img
          src="@/premium_photo-1690571200236-0f9098fc6ca9.avif"
          alt="Cinema Background"
          class="hero-bg-image"
        />
        <div class="hero-overlay"></div>
      </div>
      <div class="container hero-container">
        <div class="hero-content">
          <h1 class="hero-title">发现精彩 影视世界</h1>
          <p class="hero-description">加入我们的社区，探索最新最热的影视作品，与千万影迷一起交流心得。</p>
          <div class="hero-buttons">
            <router-link to="/movies" class="btn-primary">
              开始探索
            </router-link>
            <router-link to="/movies" class="btn-outline">
              查看热门
            </router-link>
          </div>
        </div>
        </div>
      </section>

    <!-- Popular Movies Section -->
    <section class="movies-section">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">热门推荐</h2>
          <router-link to="/movies" class="section-link">查看更多 ></router-link>
        </div>
        <div v-if="loadingMovies" class="loading-state">
          <p>加载中...</p>
          <p class="loading-hint">如果长时间未响应，请检查控制台错误信息</p>
        </div>
        <div v-else-if="errorMessage" class="error-state">
          <div class="error-icon">⚠️</div>
          <h3 class="error-title">加载失败</h3>
          <p class="error-message">{{ errorMessage }}</p>
          <div class="error-actions">
            <button @click="retryLoadMovies" class="retry-button" :disabled="loadingMovies">
              <i class="fas fa-redo" :class="{ 'fa-spin': loadingMovies }"></i>
              {{ loadingMovies ? '重试中...' : '重新加载' }}
            </button>
          </div>
          <div class="error-suggestions">
            <p class="suggestion-title">💡 解决建议：</p>
            <ul class="suggestion-list">
              <li v-if="errorMessage.includes('环境变量') || errorMessage.includes('API Key')">
                检查项目根目录的 <code>.env</code> 文件是否存在
              </li>
              <li v-if="errorMessage.includes('环境变量') || errorMessage.includes('API Key')">
                确保 <code>.env</code> 文件包含：
                <code>VITE_SUPABASE_URL</code> 和 <code>VITE_SUPABASE_ANON_KEY</code>
              </li>
              <li v-if="errorMessage.includes('环境变量') || errorMessage.includes('API Key')">
                <strong>重要：</strong>修改 <code>.env</code> 文件后，必须重启开发服务器（停止后重新运行 <code>npm run dev</code>）
              </li>
              <li v-if="errorMessage.includes('网络') || errorMessage.includes('超时')">
                检查网络连接或 Supabase 服务状态
              </li>
              <li>打开浏览器控制台（F12）查看详细错误信息</li>
            </ul>
          </div>
        </div>
        <div v-else-if="popularMovies.length === 0" class="empty-state">
          <p>暂无热门电影</p>
          <p class="empty-hint">请检查数据库连接或添加电影数据</p>
        </div>
        <div v-else class="movies-grid">
          <div v-for="movie in popularMovies" :key="movie.id" class="movie-card">
            <img 
              :src="getPosterUrl(movie.poster_url)" 
                :alt="movie.title"
              class="movie-image"
              @error="handleImageError"
            />
            <div class="movie-content">
              <h3 class="movie-title">{{ movie.title }}</h3>
              <div class="movie-rating" v-if="movie.rating">
                <div class="stars">
                  <i v-for="star in 5" :key="star" class="fas fa-star" :class="{ 'star-inactive': star > Math.floor(movie.rating!) }"></i>
                </div>
                <span class="rating-text">{{ movie.rating }}分</span>
              </div>
              <p class="movie-description" v-if="movie.description">{{ movie.description }}</p>
              <router-link :to="`/movie/${movie.id}`" class="movie-link">
                查看详情
              </router-link>
            </div>
          </div>
        </div>
            </div>
    </section>

    <!-- Categories Section -->
    <section class="categories-section">
      <div class="container">
        <h2 class="section-title section-title-center">影视分类</h2>
        <div class="categories-grid">
          <div v-for="(category, index) in categories" :key="index" class="category-card">
            <div class="category-icon-wrapper">
              <i :class="category.icon" class="category-icon"></i>
              </div>
            <h3 class="category-name">{{ category.name }}</h3>
            </div>
          </div>
        </div>
      </section>

    <!-- User Reviews Section -->
    <section class="reviews-section">
      <div class="container">
        <h2 class="section-title">用户评价精选</h2>
        <div v-if="loadingReviews" class="loading-state">
          <p>加载中...</p>
        </div>
        <div v-else class="reviews-list">
          <div v-for="(review, index) in userReviews" :key="index" class="review-item">
            <div class="review-content">
              <img :src="review.avatar || 'https://via.placeholder.com/48'" :alt="review.user" class="review-avatar" />
              <div class="review-details">
                <div class="review-header">
                  <h4 class="review-user">{{ review.user }}</h4>
                  <span class="review-date">{{ review.date }}</span>
                </div>
                <div class="review-rating">
                  <div class="stars">
                    <i v-for="star in 5" :key="star" class="fas fa-star" :class="{ 'star-inactive': star > review.rating }"></i>
                  </div>
                  <span class="rating-text">{{ review.rating }}分</span>
                </div>
                <p class="review-text">{{ review.content }}</p>
                <div class="review-actions">
                  <button class="action-btn">
                    <i class="far fa-thumbs-up"></i>
                    <span>{{ review.likes }}</span>
                  </button>
                  <button class="action-btn">
                    <i class="far fa-comment"></i>
                    <span>{{ review.comments }}</span>
                  </button>
                  <button class="action-btn">
                    <i class="far fa-share-square"></i>
                    <span>分享</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div v-if="userReviews.length === 0 && !loadingReviews" class="empty-state">
            <p>暂无用户评价</p>
          </div>
    </div>
      </div>
    </section>

  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useMovieStore } from '@/stores/movieStore'
import { usePostStore } from '@/stores/postStore'
import { databaseService, type Movie, type Post } from '@/services/supabase'
import { diagnose, printDiagnosis } from '@/utils/diagnose'

const router = useRouter()
const movieStore = useMovieStore()
const postStore = usePostStore()

// Popular movies data - 从数据库获取前4部电影
const popularMovies = ref<Movie[]>([])
const loadingMovies = ref(false)
const errorMessage = ref<string | null>(null)

// Categories data - 静态分类数据
const categories = ref([
  { name: '动作片', icon: 'fas fa-fist-raised' },
  { name: '喜剧片', icon: 'fas fa-laugh' },
  { name: '爱情片', icon: 'fas fa-heart' },
  { name: '科幻片', icon: 'fas fa-rocket' },
  { name: '恐怖片', icon: 'fas fa-ghost' },
  { name: '剧情片', icon: 'fas fa-theater-masks' },
  { name: '纪录片', icon: 'fas fa-video' },
  { name: '动画片', icon: 'fas fa-palette' }
])

// User reviews data - 从数据库获取热门影评（类型为review的帖子）
const userReviews = ref<Array<{
  user: string
  avatar?: string
  date: string
  rating: number
  content: string
  likes: number
  comments: number
}>>([])
const loadingReviews = ref(false)

// 格式化日期
const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN')
}

// 占位符图片URL
const PLACEHOLDER_IMAGE = 'https://via.placeholder.com/300x450/cccccc/666666?text=暂无封面'

// 获取封面URL，如果为空则返回占位符
const getPosterUrl = (posterUrl: string | null | undefined): string => {
  if (posterUrl && posterUrl.startsWith('http') && !posterUrl.includes('placeholder')) {
    return posterUrl
  }
  return PLACEHOLDER_IMAGE
}

// 处理图片加载失败
const handleImageError = (event: Event) => {
  const img = event.target as HTMLImageElement
  if (img.src !== PLACEHOLDER_IMAGE) {
    img.src = PLACEHOLDER_IMAGE
  }
}

// 加载热门电影（只加载前4部，提高性能）
const loadPopularMovies = async (forceRefresh = false) => {
  loadingMovies.value = true
  errorMessage.value = null // 重置错误消息
  
  try {
    console.log('开始加载热门电影...', forceRefresh ? '(强制刷新)' : '')
    
    // 如果强制刷新，先清除缓存
    if (forceRefresh) {
      movieStore.clearCache()
    }
    
    // 直接获取前4部电影，不需要加载全部
    // fetchMovies 内部已经有重试机制，不需要额外的超时处理
    const movies = await movieStore.fetchMovies(forceRefresh, 4)
    
    console.log('✅ 热门电影加载完成:', movies?.length || 0, '部')
    popularMovies.value = movies || []
    
    // 如果没有数据，显示提示
    if (!movies || movies.length === 0) {
      console.warn('⚠️ 未获取到电影数据，可能原因：1. 数据库中没有电影数据 2. 数据库连接配置错误')
    }
  } catch (error) {
    console.error('❌ 加载热门电影失败:', error)
    const errMsg = error instanceof Error ? error.message : '未知错误'
    console.error('错误详情:', errMsg)
    
    // 设置用户友好的错误消息
    if (errMsg.includes('缺少必需的环境变量') || errMsg.includes('环境变量')) {
      errorMessage.value = '环境变量未配置或配置不正确'
    } else if (errMsg.includes('API Key') || errMsg.includes('JWT') || errMsg.includes('Invalid API key')) {
      errorMessage.value = 'API Key 无效，请检查 .env 文件配置'
    } else if (errMsg.includes('超时') || errMsg.includes('Network')) {
      errorMessage.value = '网络连接失败或请求超时（已自动重试3次）'
    } else if (errMsg.includes('表不存在')) {
      errorMessage.value = '数据库表不存在，请检查数据库配置'
    } else {
      errorMessage.value = errMsg
    }
    
    // 自动运行诊断
    console.log('🔍 正在运行系统诊断...')
    try {
      const diagnosis = await diagnose()
      printDiagnosis(diagnosis)
    } catch (diagnoseError) {
      console.error('诊断工具运行失败:', diagnoseError)
    }
    
    // 显示用户友好的错误提示
    if (errMsg.includes('超时')) {
      console.error('💡 建议：检查网络连接或Supabase配置')
    } else if (errMsg.includes('API Key') || errMsg.includes('JWT')) {
      console.error('💡 建议：检查 .env 文件中的 VITE_SUPABASE_ANON_KEY 配置')
    } else if (errMsg.includes('表不存在')) {
      console.error('💡 建议：检查数据库表是否已创建')
    } else if (errMsg.includes('缺少必需的环境变量')) {
      console.error('💡 建议：')
      console.error('   1. 检查项目根目录是否有 .env 文件')
      console.error('   2. 确保 .env 文件包含 VITE_SUPABASE_URL 和 VITE_SUPABASE_ANON_KEY')
      console.error('   3. 修改 .env 文件后，必须重启开发服务器（npm run dev）')
    }
    
    popularMovies.value = []
  } finally {
    loadingMovies.value = false
    console.log('热门电影加载状态已更新')
  }
}

// 重试加载电影
const retryLoadMovies = () => {
  console.log('🔄 用户点击重试按钮，重新加载电影...')
  loadPopularMovies(true) // 强制刷新
}

// 加载用户评价（从影评帖子中获取）
const loadUserReviews = async () => {
  loadingReviews.value = true
  try {
    await postStore.fetchPosts()
    // 筛选出类型为review的帖子，并按点赞数排序，取前3条
    const reviewPosts = postStore.posts
      .filter(post => post.post_type === 'review')
      .sort((a, b) => (b.like_count || 0) - (a.like_count || 0))
      .slice(0, 3)
    
    // 获取每个帖子的评论数
    const reviewsWithComments = await Promise.all(
      reviewPosts.map(async (post) => {
        const { data: comments } = await databaseService.getCommentsByPost(post.id)
        const commentCount = comments?.length || 0
        
        return {
          user: (post as any).users?.username || '匿名用户',
          avatar: (post as any).users?.avatar_url,
          date: formatDate(post.created_at),
          rating: 4.5, // 默认评分，后续可以从电影评分表获取
          content: post.content.substring(0, 150),
          likes: post.like_count || 0,
          comments: commentCount
        }
      })
    )
    
    userReviews.value = reviewsWithComments
  } catch (error) {
    console.error('加载用户评价失败:', error)
  } finally {
    loadingReviews.value = false
  }
}

// 页面可见性变化时自动重试
const handleVisibilityChange = () => {
  if (document.visibilityState === 'visible' && errorMessage.value) {
    console.log('📄 页面重新可见，自动重试加载...')
    loadPopularMovies(true) // 强制刷新
  }
}

// 网络状态变化时自动重试
const handleOnline = () => {
  if (errorMessage.value) {
    console.log('🌐 网络已恢复，自动重试加载...')
    loadPopularMovies(true) // 强制刷新
  }
}

onMounted(async () => {
  // 立即清除缓存，确保获取最新数据
  console.log('🗑️ 正在清除缓存...')
  movieStore.clearCache()
  
  // 添加页面可见性监听
  document.addEventListener('visibilitychange', handleVisibilityChange)
  // 添加网络状态监听
  window.addEventListener('online', handleOnline)
  
  await Promise.all([
    loadPopularMovies(true), // 强制刷新，获取最新数据
    loadUserReviews()
  ])
})

// 组件卸载时移除监听器
onUnmounted(() => {
  document.removeEventListener('visibilitychange', handleVisibilityChange)
  window.removeEventListener('online', handleOnline)
})
</script>

<style scoped>
/* 页面容器 */
.home-page {
  min-height: calc(100vh - 70px);
  background-color: #f5f5f5;
  color: #2c3e50;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
}

/* Hero Section */
.hero-section {
  padding: 80px 0;
  position: relative;
  min-height: 500px;
  display: flex;
  align-items: center;
  overflow: hidden;
}

.hero-background {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 0;
}

.hero-bg-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

.hero-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(to bottom, rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.6));
  z-index: 1;
}

.hero-container {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px 0 20px;
}

.hero-content {
  width: 100%;
  max-width: 600px;
  margin-left: -20px;
  padding-left: 0;
}

.hero-title {
  font-size: 3rem;
  font-weight: 700;
  line-height: 1.2;
  margin-bottom: 20px;
  color: #ffffff;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  white-space: nowrap;
  margin-left: 0;
}

.hero-description {
  font-size: 1.25rem;
  color: rgba(255, 255, 255, 0.95);
  margin-bottom: 32px;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.3);
  line-height: 1.6;
}

.hero-buttons {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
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
  font-size: 15px;
}

.btn-primary:hover {
  background-color: #2c3e50;
}

.btn-outline {
  border-radius: 4px;
  white-space: nowrap;
  border: 2px solid rgba(255, 255, 255, 0.9);
  color: #ffffff;
  padding: 10px 20px;
  transition: all 0.2s;
  display: inline-block;
  text-align: center;
  text-decoration: none;
  background-color: rgba(255, 255, 255, 0.1);
  font-size: 15px;
  backdrop-filter: blur(4px);
}

.btn-outline:hover {
  background-color: rgba(255, 255, 255, 0.2);
  border-color: #ffffff;
  color: #ffffff;
}


/* Movies Section */
.movies-section {
  padding: 60px 0;
  background-color: #ffffff;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 40px;
}

.section-title {
  font-size: 1.875rem;
  font-weight: 700;
}

.section-title-center {
  text-align: center;
  margin-bottom: 40px;
}

.section-link {
  color: #34495e;
  text-decoration: none;
  transition: color 0.2s;
  font-size: 14px;
}

.section-link:hover {
  color: #2c3e50;
  text-decoration: underline;
}

.movies-grid {
  display: grid;
  grid-template-columns: repeat(1, 1fr);
  gap: 32px;
}

.movie-card {
  background-color: white;
  border-radius: 4px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
  transition: box-shadow 0.2s;
  border: 1px solid #e0e0e0;
}

.movie-card:hover {
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.18);
}

.movie-image {
  width: 100%;
  height: 256px;
  object-fit: cover;
}

.movie-content {
  padding: 20px;
}

.movie-title {
  font-weight: 700;
  font-size: 1.125rem;
  margin-bottom: 8px;
}

.movie-rating {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.stars {
  display: flex;
  color: #fbbf24;
  margin-right: 8px;
}

.star-inactive {
  color: #d1d5db;
}

.rating-text {
  color: #4b5563;
  font-size: 0.875rem;
}

.movie-description {
  color: #4b5563;
  font-size: 0.875rem;
  margin-bottom: 16px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.movie-link {
  border-radius: 4px;
  white-space: nowrap;
  width: 100%;
  padding: 8px 0;
  background-color: #ecf0f1;
  color: #34495e;
  transition: background-color 0.2s;
  display: inline-block;
  text-align: center;
  text-decoration: none;
  border: 1px solid #bdc3c7;
  font-size: 14px;
}

.movie-link:hover {
  background-color: #d5dbdb;
  color: #2c3e50;
}

/* Categories Section */
.categories-section {
  padding: 60px 0;
  background-color: #f5f5f5;
}

.categories-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
}

.category-card {
  background-color: white;
  border-radius: 4px;
  padding: 20px;
  text-align: center;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
  transition: box-shadow 0.2s;
  cursor: pointer;
  border: 1px solid #e0e0e0;
}

.category-card:hover {
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
}

.category-icon-wrapper {
  width: 56px;
  height: 56px;
  margin: 0 auto 14px;
  border-radius: 4px;
  background-color: #ecf0f1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.category-icon {
  color: #7f8c8d;
  font-size: 1.4rem;
}

.category-name {
  font-weight: 600;
  font-size: 1.125rem;
}

/* Reviews Section */
.reviews-section {
  padding: 60px 0;
  background-color: #ffffff;
}

.reviews-list {
  display: flex;
    flex-direction: column;
  gap: 24px;
}

.review-item {
  border-bottom: 1px solid #e5e7eb;
  padding-bottom: 24px;
}

.review-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.review-content {
  display: flex;
  align-items: flex-start;
}

.review-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  margin-right: 16px;
  object-fit: cover;
}

.review-details {
  flex: 1;
}

.review-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.review-user {
  font-weight: 600;
}

.review-date {
  color: #6b7280;
  font-size: 0.875rem;
}

.review-rating {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}

.review-text {
  color: #374151;
  margin-bottom: 12px;
}

.review-actions {
  display: flex;
  gap: 16px;
  color: #6b7280;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  transition: color 0.3s;
  padding: 0;
  font-size: 0.875rem;
}

.action-btn:hover {
  color: #34495e;
}

.empty-state,
.loading-state {
  text-align: center;
  padding: 64px 0;
  color: #6b7280;
}

.loading-hint {
  font-size: 0.875rem;
  color: #9ca3af;
  margin-top: 8px;
}

.empty-hint {
  font-size: 0.875rem;
  color: #9ca3af;
  margin-top: 8px;
}

.error-state {
  text-align: center;
  padding: 64px 24px;
  background-color: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 8px;
  margin: 24px 0;
}

.error-icon {
  font-size: 3rem;
  margin-bottom: 16px;
}

.error-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #dc2626;
  margin-bottom: 12px;
}

.error-message {
  font-size: 1rem;
  color: #991b1b;
  margin-bottom: 24px;
  font-weight: 500;
}

.error-actions {
  margin: 24px 0;
  display: flex;
  justify-content: center;
  gap: 12px;
}

.retry-button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background-color: #34495e;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.retry-button:hover:not(:disabled) {
  background-color: #2c3e50;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.retry-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.retry-button i {
  font-size: 0.9rem;
}

.error-suggestions {
  text-align: left;
  max-width: 600px;
  margin: 0 auto;
  background-color: white;
  padding: 20px;
  border-radius: 6px;
  border: 1px solid #fecaca;
}

.suggestion-title {
  font-weight: 600;
  color: #7f1d1d;
  margin-bottom: 12px;
}

.suggestion-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.suggestion-list li {
  padding: 8px 0;
  color: #4b5563;
  line-height: 1.6;
}

.suggestion-list li code {
  background-color: #f3f4f6;
  padding: 2px 6px;
  border-radius: 3px;
  font-family: 'Courier New', monospace;
  font-size: 0.9em;
  color: #1f2937;
}

.suggestion-list li strong {
  color: #dc2626;
}

/* 响应式设计 */
@media (min-width: 640px) {
  .movies-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 768px) {
  .hero-container {
    flex-direction: row;
    align-items: center;
  }
  
  .hero-content {
    width: 50%;
    margin-bottom: 0;
  }

  .hero-image {
    width: 50%;
  }

  .hero-title {
    font-size: 3rem;
  }

  .categories-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}

@media (min-width: 1024px) {
  .movies-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}
</style>

