<template>
  <div class="movies-page">
    <div class="container">
      <h1 class="page-title">电影列表</h1>
      
      <div v-if="loading" class="loading-state">
        <p>加载中...</p>
      </div>
      <div v-else-if="error" class="error-state">
        <p>加载失败: {{ error }}</p>
      </div>
      <div v-else>
        <div class="movies-grid">
          <div v-for="movie in movies" :key="movie.id" class="movie-card">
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

        <div v-if="movies.length === 0" class="empty-state">
          <p>暂无电影数据</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useMovieStore } from '@/stores/movieStore'
import type { Movie } from '@/services/supabase'

const movieStore = useMovieStore()

// 使用 store 中的电影数据
const movies = computed(() => movieStore.movies)
const loading = computed(() => movieStore.loading)
const error = computed(() => movieStore.error)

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
  // 如果 store 中没有数据，则从数据库加载
  if (movieStore.movies.length === 0) {
    await movieStore.fetchMovies()
  }
})
</script>

<style scoped>
.movies-page {
  min-height: calc(100vh - 70px);
  background-color: #f5f5f5;
  padding: 40px 0 64px;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
}

.page-title {
  font-size: 2rem;
  font-weight: 600;
  margin-bottom: 40px;
  color: #2c3e50;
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
  height: 400px;
  object-fit: cover;
}

.movie-content {
  padding: 20px;
}

.movie-title {
  font-weight: 700;
  font-size: 1.125rem;
  margin-bottom: 8px;
  color: #1f2937;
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
  -webkit-line-clamp: 3;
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

@media (min-width: 640px) {
  .movies-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .movies-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}
</style>

