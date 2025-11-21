import { defineStore } from 'pinia'
import { ref } from 'vue'
import { databaseService, type Post } from '@/services/supabase'

export const usePostStore = defineStore('posts', () => {
  const posts = ref<Post[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const fetchPosts = async () => {
    loading.value = true
    error.value = null
    
    try {
      const { data, error: dbError } = await databaseService.getPosts()
      if (dbError) throw dbError
      posts.value = data || []
    } catch (err) {
      error.value = err instanceof Error ? err.message : '获取帖子数据失败'
    } finally {
      loading.value = false
    }
  }

  const fetchPostsByMovie = async (movieId: string) => {
    loading.value = true
    error.value = null
    
    try {
      const { data, error: dbError } = await databaseService.getPostsByMovie(movieId)
      if (dbError) throw dbError
      posts.value = data || []
    } catch (err) {
      error.value = err instanceof Error ? err.message : '获取电影相关帖子失败'
    } finally {
      loading.value = false
    }
  }

  const addPost = async (postData: Omit<Post, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error: dbError } = await databaseService.createPost(postData)
      if (dbError) throw dbError
      if (data && data[0]) {
        posts.value.unshift(data[0])
      }
      return data?.[0] || null
    } catch (err) {
      error.value = err instanceof Error ? err.message : '发布帖子失败'
      return null
    }
  }

  return {
    posts,
    loading,
    error,
    fetchPosts,
    fetchPostsByMovie,
    addPost
  }
})