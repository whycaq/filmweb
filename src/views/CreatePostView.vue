<template>
  <div class="create-post-page">
    <div class="container">
      <div class="page-header">
        <h1 class="page-title">发布新帖</h1>
        <router-link to="/forum" class="btn-back">
          <i class="fas fa-arrow-left"></i>
          返回论坛
        </router-link>
      </div>

      <div class="post-form-container">
        <form @submit.prevent="handleSubmit" class="post-form">
          <!-- 帖子类型选择 -->
          <div class="form-group">
            <label for="post-type" class="form-label">
              帖子类型 <span class="required">*</span>
            </label>
            <select
              id="post-type"
              v-model="formData.post_type"
              class="form-select"
              required
            >
              <option value="discussion">讨论</option>
              <option value="review">影评</option>
              <option value="question">提问</option>
            </select>
            <p class="form-hint">
              <span v-if="formData.post_type === 'discussion'">分享你对电影的见解和想法</span>
              <span v-else-if="formData.post_type === 'review'">撰写详细的电影评价</span>
              <span v-else>提出关于电影的问题</span>
            </p>
          </div>

          <!-- 关联电影（可选） -->
          <div class="form-group">
            <label for="movie" class="form-label">
              关联电影 <span class="optional">（可选）</span>
            </label>
            <select
              id="movie"
              v-model="formData.movie_id"
              class="form-select"
            >
              <option value="">不关联电影</option>
              <option
                v-for="movie in movies"
                :key="movie.id"
                :value="movie.id"
              >
                {{ movie.title }}
                <span v-if="movie.release_year">({{ movie.release_year }})</span>
              </option>
            </select>
            <p class="form-hint">选择与帖子相关的电影（可选）</p>
          </div>

          <!-- 帖子标题 -->
          <div class="form-group">
            <label for="title" class="form-label">
              帖子标题 <span class="required">*</span>
            </label>
            <input
              id="title"
              v-model="formData.title"
              type="text"
              class="form-input"
              placeholder="请输入帖子标题"
              maxlength="200"
              required
            />
            <p class="form-hint">
              已输入 {{ formData.title.length }}/200 字符
            </p>
          </div>

          <!-- 帖子内容 -->
          <div class="form-group">
            <label for="content" class="form-label">
              帖子内容 <span class="required">*</span>
            </label>
            <textarea
              id="content"
              v-model="formData.content"
              class="form-textarea"
              rows="12"
              placeholder="请输入帖子内容..."
              required
            ></textarea>
            <p class="form-hint">
              已输入 {{ formData.content.length }} 字符
            </p>
          </div>

          <!-- 错误提示 -->
          <div v-if="error" class="error-message">
            <i class="fas fa-exclamation-circle"></i>
            {{ error }}
          </div>

          <!-- 提交按钮 -->
          <div class="form-actions">
            <button
              type="button"
              @click="handleCancel"
              class="btn-cancel"
              :disabled="submitting"
            >
              取消
            </button>
            <button
              type="submit"
              class="btn-submit"
              :disabled="submitting || !isFormValid"
            >
              <span v-if="submitting">
                <i class="fas fa-spinner fa-spin"></i>
                发布中...
              </span>
              <span v-else>
                <i class="fas fa-paper-plane"></i>
                发布帖子
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { usePostStore } from '@/stores/postStore'
import { useMovieStore } from '@/stores/movieStore'
import type { Post } from '@/services/supabase'

const router = useRouter()
const authStore = useAuthStore()
const postStore = usePostStore()
const movieStore = useMovieStore()

// 表单数据
const formData = ref({
  title: '',
  content: '',
  post_type: 'discussion' as 'discussion' | 'review' | 'question',
  movie_id: ''
})

// 状态
const submitting = ref(false)
const error = ref<string | null>(null)
const movies = ref<Array<{ id: string; title: string; release_year?: number }>>([])
const loadingMovies = ref(false)

// 表单验证
const isFormValid = computed(() => {
  return (
    formData.value.title.trim().length > 0 &&
    formData.value.content.trim().length > 0 &&
    formData.value.title.length <= 200
  )
})

// 加载电影列表
const loadMovies = async () => {
  loadingMovies.value = true
  try {
    await movieStore.fetchMovies(true) // 强制刷新
    movies.value = movieStore.movies.map(movie => ({
      id: movie.id,
      title: movie.title,
      release_year: movie.release_year || undefined
    }))
  } catch (err) {
    console.error('加载电影列表失败:', err)
    // 即使加载失败也继续，因为关联电影是可选的
  } finally {
    loadingMovies.value = false
  }
}

// 提交表单
const handleSubmit = async () => {
  if (!isFormValid.value) {
    error.value = '请填写完整的帖子信息'
    return
  }

  // 检查用户是否登录
  if (!authStore.isAuthenticated || !authStore.currentUserId) {
    error.value = '请先登录后再发布帖子'
    router.push({
      name: 'Login',
      query: { redirect: '/forum/create' }
    })
    return
  }

  submitting.value = true
  error.value = null

  try {
    // 准备帖子数据
    const postData: Omit<Post, 'id' | 'created_at' | 'updated_at'> = {
      title: formData.value.title.trim(),
      content: formData.value.content.trim(),
      post_type: formData.value.post_type,
      user_id: authStore.currentUserId,
      movie_id: formData.value.movie_id || undefined,
      like_count: 0,
      view_count: 0,
      is_pinned: false
    }

    // 发布帖子
    const newPost = await postStore.addPost(postData)

    if (newPost) {
      // 发布成功，跳转到论坛页面
      router.push({
        name: 'Forum',
        query: { success: 'true' }
      })
    } else {
      error.value = postStore.error || '发布帖子失败，请重试'
    }
  } catch (err) {
    console.error('发布帖子失败:', err)
    error.value = err instanceof Error ? err.message : '发布帖子失败，请重试'
  } finally {
    submitting.value = false
  }
}

// 取消发布
const handleCancel = () => {
  if (confirm('确定要取消发布吗？未保存的内容将丢失。')) {
    router.push({ name: 'Forum' })
  }
}

// 页面加载时检查登录状态并加载电影列表
onMounted(async () => {
  // 检查登录状态
  if (!authStore.initialized) {
    await authStore.init()
  }

  if (!authStore.isAuthenticated) {
    router.push({
      name: 'Login',
      query: { redirect: '/forum/create' }
    })
    return
  }

  // 加载电影列表
  await loadMovies()
})
</script>

<style scoped>
.create-post-page {
  min-height: calc(100vh - 70px);
  background-color: #f5f5f5;
  padding: 40px 0 64px;
}

.container {
  max-width: 800px;
  margin: 0 auto;
  padding: 0 24px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
  flex-wrap: wrap;
  gap: 16px;
}

.page-title {
  font-size: 2rem;
  font-weight: 600;
  color: #2c3e50;
  margin: 0;
}

.btn-back {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background-color: white;
  color: #34495e;
  text-decoration: none;
  border-radius: 4px;
  border: 1px solid #bdc3c7;
  transition: all 0.2s;
  font-size: 14px;
}

.btn-back:hover {
  background-color: #ecf0f1;
  border-color: #95a5a6;
}

.post-form-container {
  background-color: white;
  border-radius: 8px;
  padding: 32px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
  border: 1px solid #e0e0e0;
}

.post-form {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  font-weight: 600;
  color: #2c3e50;
  font-size: 14px;
}

.required {
  color: #e74c3c;
}

.optional {
  color: #7f8c8d;
  font-weight: normal;
  font-size: 12px;
}

.form-select,
.form-input,
.form-textarea {
  padding: 10px 12px;
  border: 1px solid #bdc3c7;
  border-radius: 4px;
  font-size: 14px;
  font-family: inherit;
  transition: border-color 0.2s;
  background-color: white;
  color: #2c3e50;
}

.form-select:focus,
.form-input:focus,
.form-textarea:focus {
  outline: none;
  border-color: #34495e;
  box-shadow: 0 0 0 3px rgba(52, 73, 94, 0.1);
}

.form-textarea {
  resize: vertical;
  min-height: 200px;
  line-height: 1.6;
}

.form-hint {
  font-size: 12px;
  color: #7f8c8d;
  margin: 0;
}

.error-message {
  padding: 12px 16px;
  background-color: #fee;
  border: 1px solid #fcc;
  border-radius: 4px;
  color: #c33;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 8px;
}

.btn-cancel,
.btn-submit {
  padding: 10px 24px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.btn-cancel {
  background-color: white;
  color: #34495e;
  border: 1px solid #bdc3c7;
}

.btn-cancel:hover:not(:disabled) {
  background-color: #ecf0f1;
  border-color: #95a5a6;
}

.btn-cancel:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-submit {
  background-color: #34495e;
  color: white;
}

.btn-submit:hover:not(:disabled) {
  background-color: #2c3e50;
}

.btn-submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* 响应式设计 */
@media (max-width: 640px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .post-form-container {
    padding: 20px;
  }

  .form-actions {
    flex-direction: column-reverse;
  }

  .btn-cancel,
  .btn-submit {
    width: 100%;
    justify-content: center;
  }
}
</style>

