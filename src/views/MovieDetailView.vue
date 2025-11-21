<template>
  <div class="movie-detail-page">
    <div class="container">
      <div v-if="movie" class="movie-detail">
        <div class="movie-header">
          <img 
            :src="getPosterUrl(movie.poster_url)" 
            :alt="movie.title" 
            class="movie-poster"
            @error="handleImageError"
          />
          <div class="movie-info">
            <h1 class="movie-title">{{ movie.title }}</h1>
            <div class="movie-meta">
              <div class="meta-item" v-if="movie.release_year">
                <span class="meta-label">上映年份：</span>
                <span class="meta-value">{{ movie.release_year }}</span>
              </div>
              <div class="meta-item" v-if="movie.director">
                <span class="meta-label">导演：</span>
                <span class="meta-value">{{ movie.director }}</span>
              </div>
              <div class="meta-item" v-if="movie.genre">
                <span class="meta-label">类型：</span>
                <span class="meta-value">{{ movie.genre }}</span>
              </div>
              <div class="meta-item" v-if="movie.duration">
                <span class="meta-label">时长：</span>
                <span class="meta-value">{{ movie.duration }} 分钟</span>
              </div>
              <div class="meta-item" v-if="movie.rating">
                <span class="meta-label">评分：</span>
                <div class="rating-display">
                  <div class="stars">
                    <i v-for="star in 5" :key="star" class="fas fa-star" :class="{ 'star-inactive': star > Math.floor(movie.rating!) }"></i>
                  </div>
                  <span class="rating-value">{{ movie.rating }}分</span>
                </div>
              </div>
            </div>
            <div class="movie-description" v-if="movie.description">
              <h3>简介</h3>
              <p>{{ movie.description }}</p>
            </div>
          </div>
        </div>

        <div class="movie-posts">
          <h2 class="section-title">相关讨论</h2>
          <div v-if="posts.length > 0" class="posts-list">
            <div v-for="post in posts" :key="post.id" class="post-item">
              <router-link :to="`/forum`" class="post-link">
                <h3 class="post-title">{{ post.title }}</h3>
                <p class="post-excerpt">{{ post.content.substring(0, 150) }}...</p>
                <div class="post-meta">
                  <span class="post-author">{{ (post as any).users?.username || '匿名用户' }}</span>
                  <span class="post-date">{{ formatDate(post.created_at) }}</span>
                </div>
              </router-link>
            </div>
          </div>
          <div v-else class="empty-state">
            <p>暂无相关讨论</p>
          </div>
        </div>
      </div>

      <div v-else-if="loading" class="loading-state">
        <p>加载中...</p>
      </div>
      <div v-else-if="error" class="error-state">
        <p>{{ error }}</p>
      </div>
      <div v-else class="loading-state">
        <p>电影不存在</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useMovieStore } from '@/stores/movieStore'
import { usePostStore } from '@/stores/postStore'
import type { Movie, Post } from '@/services/supabase'

const route = useRoute()
const movieStore = useMovieStore()
const postStore = usePostStore()

const movie = ref<Movie | null>(null)
const posts = ref<Post[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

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

onMounted(async () => {
  const movieId = route.params.id as string
  loading.value = true
  error.value = null
  
  try {
    // 获取电影详情
    const movieData = await movieStore.getMovieById(movieId)
    if (movieData) {
      movie.value = movieData
    } else {
      error.value = '电影不存在'
    }
    
    // 获取相关帖子
    await postStore.fetchPostsByMovie(movieId)
    posts.value = postStore.posts
  } catch (err) {
    error.value = err instanceof Error ? err.message : '加载数据失败'
    console.error('加载电影详情失败:', err)
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.movie-detail-page {
  min-height: calc(100vh - 70px);
  background-color: #f5f5f5;
  padding: 40px 0 64px;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
}

.movie-detail {
  background-color: white;
  border-radius: 4px;
  padding: 28px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
  border: 1px solid #e0e0e0;
}

.movie-header {
  display: flex;
  gap: 32px;
  margin-bottom: 48px;
  flex-direction: column;
}

.movie-poster {
  width: 100%;
  max-width: 300px;
  height: auto;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  border: 1px solid #ddd;
}

.movie-info {
  flex: 1;
}

.movie-title {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 24px;
  color: #1f2937;
}

.movie-meta {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 24px;
}

.meta-item {
  display: flex;
  align-items: center;
}

.meta-label {
  color: #6b7280;
  font-size: 0.875rem;
  margin-right: 8px;
}

.meta-value {
  color: #1f2937;
  font-size: 0.875rem;
}

.rating-display {
  display: flex;
  align-items: center;
  gap: 8px;
}

.stars {
  display: flex;
  color: #fbbf24;
}

.star-inactive {
  color: #d1d5db;
}

.rating-value {
  color: #1f2937;
  font-weight: 600;
}

.movie-description {
  margin-top: 24px;
}

.movie-description h3 {
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 12px;
  color: #1f2937;
}

.movie-description p {
  color: #4b5563;
  line-height: 1.6;
}

.movie-posts {
  margin-top: 48px;
  padding-top: 48px;
  border-top: 1px solid #e5e7eb;
}

.section-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 24px;
  color: #1f2937;
}

.posts-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.post-item {
  background-color: #f5f5f5;
  border-radius: 4px;
  padding: 18px;
  transition: background-color 0.2s;
  border: 1px solid #e0e0e0;
}

.post-item:hover {
  background-color: #ececec;
}

.post-link {
  text-decoration: none;
  color: inherit;
  display: block;
}

.post-title {
  font-size: 1.125rem;
  font-weight: 600;
  margin-bottom: 8px;
  color: #1f2937;
}

.post-excerpt {
  color: #4b5563;
  font-size: 0.875rem;
  margin-bottom: 12px;
  line-height: 1.5;
}

.post-meta {
  display: flex;
  gap: 16px;
  font-size: 0.875rem;
  color: #6b7280;
}

.post-author {
  font-weight: 500;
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

@media (min-width: 768px) {
  .movie-header {
    flex-direction: row;
  }

  .movie-poster {
    width: 300px;
    flex-shrink: 0;
  }
}
</style>

