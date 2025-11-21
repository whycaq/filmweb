import { defineStore } from 'pinia'
import { ref } from 'vue'
import { databaseService, type Movie } from '@/services/supabase'

export const useMovieStore = defineStore('movies', () => {
  const movies = ref<Movie[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const lastFetchTime = ref<number>(0)
  const CACHE_DURATION = 5 * 60 * 1000 // 5分钟缓存

  /**
   * 带重试机制的数据获取（内部方法）
   * @param limit 限制返回数量
   * @param retryCount 当前重试次数
   * @param maxRetries 最大重试次数
   */
  const fetchMoviesWithRetry = async (
    limit?: number,
    retryCount = 0,
    maxRetries = 3
  ): Promise<Movie[]> => {
    try {
      console.log(`开始从数据库获取电影数据... (尝试 ${retryCount + 1}/${maxRetries + 1})`, limit ? `限制: ${limit}部` : '全部')
      const { data, error: dbError } = await databaseService.getMovies(limit)
      
      if (dbError) {
        console.error('❌ 数据库查询失败:', dbError)
        const errorMsg = dbError.message || `数据库错误: ${JSON.stringify(dbError)}`
        
        // 如果是不可重试的错误（如配置错误），直接抛出
        if (dbError.code === 'PGRST116') {
          throw new Error('movies 表不存在，请检查数据库表是否已创建')
        } else if (errorMsg.includes('JWT') || errorMsg.includes('Invalid API key')) {
          throw new Error('API Key 无效，请检查 .env 文件中的 VITE_SUPABASE_ANON_KEY')
        }
        
        // 如果是可重试的错误（网络、超时等），进行重试
        if (retryCount < maxRetries) {
          const delay = Math.min(1000 * Math.pow(2, retryCount), 5000) // 指数退避，最多5秒
          console.log(`⏳ ${delay}ms 后进行第 ${retryCount + 2} 次重试...`)
          await new Promise(resolve => setTimeout(resolve, delay))
          return fetchMoviesWithRetry(limit, retryCount + 1, maxRetries)
        }
        
        // 重试次数用完，抛出错误
        if (errorMsg.includes('Network') || errorMsg.includes('fetch') || errorMsg.includes('超时')) {
          throw new Error('网络连接失败或请求超时，已重试多次仍失败，请检查网络或Supabase服务状态')
        } else {
          throw new Error(errorMsg)
        }
      }
      
      console.log('✅ 数据库查询成功，获取到', data?.length || 0, '部电影')
      return data || []
    } catch (err) {
      // 如果是最后一次重试失败，抛出错误
      if (retryCount >= maxRetries) {
        throw err
      }
      
      // 否则继续重试
      const delay = Math.min(1000 * Math.pow(2, retryCount), 5000)
      console.log(`⏳ ${delay}ms 后进行第 ${retryCount + 2} 次重试...`)
      await new Promise(resolve => setTimeout(resolve, delay))
      return fetchMoviesWithRetry(limit, retryCount + 1, maxRetries)
    }
  }

  /**
   * 获取电影列表
   * @param forceRefresh 是否强制刷新（忽略缓存）
   * @param limit 限制返回数量（用于首页热门推荐）
   */
  const fetchMovies = async (forceRefresh = false, limit?: number) => {
    // 检查缓存：如果数据存在且未过期，且不是强制刷新，则直接返回
    const now = Date.now()
    if (!forceRefresh && movies.value.length > 0 && (now - lastFetchTime.value) < CACHE_DURATION) {
      console.log('✅ 使用缓存数据，跳过数据库查询')
      // 如果指定了limit，返回限制后的数据
      if (limit && limit > 0) {
        return movies.value.slice(0, limit)
      }
      return movies.value
    }

    loading.value = true
    error.value = null
    
    try {
      // 使用带重试机制的获取方法
      const data = await fetchMoviesWithRetry(limit)
      
      console.log('✅ 成功获取电影数据:', data?.length || 0, '部电影')
      
      // 如果指定了limit，只更新部分数据（用于首页）
      if (limit && limit > 0) {
        // 首页只需要前N部，不需要更新全部列表
        return data
      } else {
        // 完整列表，更新store
        movies.value = data
        lastFetchTime.value = now
        console.log('✅ 电影数据已更新到store')
      }
      
      return data
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '获取电影数据失败'
      error.value = errorMessage
      console.error('❌ 获取电影数据异常:', err)
      console.error('错误堆栈:', err instanceof Error ? err.stack : '无堆栈信息')
      
      // 加载失败时清理缓存，确保下次重新加载
      clearCache()
      
      throw err
    } finally {
      loading.value = false
      console.log('电影数据加载状态已更新')
    }
  }

  const getMovieById = async (id: string) => {
    try {
      const { data, error: dbError } = await databaseService.getMovieById(id)
      if (dbError) throw dbError
      return data
    } catch (err) {
      error.value = err instanceof Error ? err.message : '获取电影详情失败'
      return null
    }
  }

  const addMovie = async (movieData: Omit<Movie, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error: dbError } = await databaseService.createMovie(movieData)
      if (dbError) throw dbError
      if (data && data[0]) {
        movies.value.unshift(data[0])
      }
      return data?.[0] || null
    } catch (err) {
      error.value = err instanceof Error ? err.message : '添加电影失败'
      return null
    }
  }

  /**
   * 清除缓存，强制下次重新加载
   */
  const clearCache = () => {
    lastFetchTime.value = 0
    movies.value = [] // 清空数据，确保完全重新加载
    error.value = null // 同时清除错误状态
    console.log('🗑️ 缓存已完全清除（包括数据和时间戳）')
  }

  return {
    movies,
    loading,
    error,
    fetchMovies,
    getMovieById,
    addMovie,
    clearCache
  }
})