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
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useMovieStore } from '@/stores/movieStore'
import { usePostStore } from '@/stores/postStore'
import { databaseService, type Movie, type Post } from '@/services/supabase'

const router = useRouter()
const movieStore = useMovieStore()
const postStore = usePostStore()

// Popular movies data - 从数据库获取前4部电影
const popularMovies = ref<Movie[]>([])
const loadingMovies = ref(false)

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
const loadPopularMovies = async () => {
  loadingMovies.value = true
  try {
    console.log('开始加载热门电影...')
    
    // 添加超时处理（30秒超时）
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('加载超时：请检查网络连接或数据库配置')), 30000)
    })
    
    // 直接获取前4部电影，不需要加载全部
    const movies = await Promise.race([
      movieStore.fetchMovies(false, 4),
      timeoutPromise
    ]) as Movie[] | undefined
    
    console.log('热门电影加载完成:', movies?.length || 0, '部')
    popularMovies.value = movies || []
    
    // 如果没有数据，显示提示
    if (!movies || movies.length === 0) {
      console.warn('⚠️ 未获取到电影数据，可能原因：1. 数据库中没有电影数据 2. 数据库连接配置错误')
    }
  } catch (error) {
    console.error('❌ 加载热门电影失败:', error)
    const errorMessage = error instanceof Error ? error.message : '未知错误'
    console.error('错误详情:', errorMessage)
    
    // 显示用户友好的错误提示
    if (errorMessage.includes('超时')) {
      console.error('💡 建议：检查网络连接或Supabase配置')
    } else if (errorMessage.includes('API Key') || errorMessage.includes('JWT')) {
      console.error('💡 建议：检查 .env 文件中的 VITE_SUPABASE_ANON_KEY 配置')
    } else if (errorMessage.includes('表不存在')) {
      console.error('💡 建议：检查数据库表是否已创建')
    }
    
    popularMovies.value = []
  } finally {
    loadingMovies.value = false
    console.log('热门电影加载状态已更新')
  }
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

onMounted(async () => {
  await Promise.all([
    loadPopularMovies(),
    loadUserReviews()
  ])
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

