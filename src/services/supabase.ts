import { createClient, SupabaseClient } from '@supabase/supabase-js'
import { checkEnvVars, printEnvCheck } from '@/utils/envCheck'

// 执行环境变量检查
const envCheck = checkEnvVars()
if (import.meta.env.DEV) {
  printEnvCheck(envCheck)
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// 创建 Supabase 客户端
let supabase: SupabaseClient

// 验证环境变量
if (!supabaseUrl || !supabaseAnonKey) {
  const missingVars = []
  if (!supabaseUrl) missingVars.push('VITE_SUPABASE_URL')
  if (!supabaseAnonKey) missingVars.push('VITE_SUPABASE_ANON_KEY')
  
  const errorMessage = `❌ 缺少必需的环境变量: ${missingVars.join(', ')}\n\n` +
    `请在项目根目录创建 .env 文件，并添加以下配置：\n\n` +
    `VITE_SUPABASE_URL=your_supabase_project_url\n` +
    `VITE_SUPABASE_ANON_KEY=your_supabase_anon_key\n\n` +
    `获取方式：\n` +
    `1. 登录 https://app.supabase.com\n` +
    `2. 选择你的项目\n` +
    `3. 进入 Settings > API\n` +
    `4. 复制 Project URL 和 anon/public key\n\n` +
    `⚠️ 重要提示：\n` +
    `- 修改 .env 文件后，必须重启开发服务器（npm run dev）\n` +
    `- 确保环境变量名称正确（必须以 VITE_ 开头）\n` +
    `- 确保值没有多余的空格或引号\n` +
    `- 如果 .env 文件已存在，请检查文件内容是否正确`
  
  console.error(errorMessage)
  
  // 在开发环境下，不抛出错误，而是创建一个占位客户端
  // 这样应用不会完全崩溃，用户可以看到错误提示
  if (import.meta.env.DEV) {
    console.warn('⚠️ 开发模式：创建占位 Supabase 客户端，应用将继续运行但功能受限')
    console.warn('⚠️ 请检查上面的环境变量检查结果，修复问题后重启开发服务器')
    // 创建一个占位客户端，避免应用崩溃
    const placeholderUrl = 'https://placeholder.supabase.co'
    const placeholderKey = 'placeholder-key'
    supabase = createClient(placeholderUrl, placeholderKey)
  } else {
    // 生产环境直接抛出错误
    throw new Error(`缺少必需的环境变量: ${missingVars.join(', ')}。请检查 .env 文件配置。`)
  }
} else if (!envCheck.allValid) {
  // 环境变量存在但格式不正确
  console.error('❌ 环境变量格式不正确，请检查 .env 文件')
  console.error('💡 常见问题：')
  console.error('   1. URL 或 Key 值被引号包裹（应该去掉引号）')
  console.error('   2. 值前后有多余的空格')
  console.error('   3. 值不正确（请从 Supabase Dashboard 重新复制）')
  console.error('   4. 修改 .env 后未重启开发服务器')
  
  if (import.meta.env.DEV) {
    console.warn('⚠️ 开发模式：尝试使用当前配置创建客户端，但可能无法正常工作')
    supabase = createClient(supabaseUrl, supabaseAnonKey)
  } else {
    throw new Error('环境变量格式不正确，请检查 .env 文件配置。')
  }
} else {
  // 正常创建客户端
  supabase = createClient(supabaseUrl, supabaseAnonKey)
  
  // 输出环境变量加载状态（仅开发环境）
  if (import.meta.env.DEV) {
    console.log('✅ Supabase 环境变量已加载')
    console.log('📍 Supabase URL:', supabaseUrl ? `${supabaseUrl.substring(0, 30)}...` : '未设置')
    console.log('🔑 Anon Key:', supabaseAnonKey ? `${supabaseAnonKey.substring(0, 20)}...` : '未设置')
  }
}

export { supabase }

// 数据库表接口定义
export interface User {
  id: string
  email: string
  username: string
  avatar_url?: string
  bio?: string
  created_at: string
  updated_at: string
}

export interface Movie {
  id: string
  title: string
  description?: string
  release_year?: number
  director?: string
  genre?: string
  poster_url?: string
  duration?: number
  rating?: number
  created_at: string
  updated_at: string
}

export interface Post {
  id: string
  title: string
  content: string
  user_id: string
  movie_id?: string
  post_type: 'discussion' | 'review' | 'question'
  like_count: number
  view_count: number
  is_pinned: boolean
  created_at: string
  updated_at: string
}

export interface Comment {
  id: string
  content: string
  user_id: string
  post_id: string
  parent_id?: string // 父评论ID，用于嵌套回复
  like_count: number
  created_at: string
  updated_at: string
}

export interface PostLike {
  id: string
  user_id: string
  post_id: string
  created_at: string
}

export interface CommentLike {
  id: string
  user_id: string
  comment_id: string
  created_at: string
}

export interface MovieFavorite {
  id: string
  user_id: string
  movie_id: string
  created_at: string
}

// 数据库操作函数
export const databaseService = {
  // 用户相关
  async getUsers() {
    const { data, error } = await supabase.from('users').select('*')
    return { data, error }
  },

  async getUserById(id: string) {
    const { data, error } = await supabase.from('users').select('*').eq('id', id).single()
    return { data, error }
  },

  async createUser(user: Omit<User, 'id' | 'created_at' | 'updated_at'> | User) {
    const { data, error } = await supabase.from('users').insert([user]).select()
    return { data, error }
  },

  // 电影相关
  async getMovies(limit?: number) {
    try {
      console.log('🔍 开始查询电影数据...', limit ? `限制: ${limit}条` : '全部')
      
      // 构建查询
      let queryBuilder = supabase
        .from('movies')
        .select('*')
        .order('created_at', { ascending: false })
      
      // 如果指定了限制数量，只获取前N条
      if (limit && limit > 0) {
        queryBuilder = queryBuilder.limit(limit)
      }
      
      console.log('🔍 执行数据库查询...')
      const startTime = Date.now()
      
      // 添加超时包装
      const queryWithTimeout = Promise.race([
        queryBuilder,
        new Promise((_, reject) => {
          setTimeout(() => {
            reject(new Error('查询超时：数据库查询超过15秒未响应，可能是网络问题或Supabase服务异常'))
          }, 15000)
        })
      ])
      
      const { data, error } = await queryWithTimeout as any
      const duration = Date.now() - startTime
      console.log(`🔍 查询完成，耗时: ${duration}ms`)
      
      if (error) {
        console.error('❌ 数据库查询错误:', error)
        console.error('错误代码:', error.code)
        console.error('错误详情:', JSON.stringify(error, null, 2))
        
        // 提供更友好的错误信息
        if (error.code === 'PGRST116') {
          error.message = 'movies 表不存在，请检查数据库表是否已创建'
        } else if (error.code === 'PGRST301' || error.message?.includes('permission denied') || error.message?.includes('new row violates row-level security')) {
          error.message = 'RLS策略阻止了查询：请检查Supabase中的Row Level Security策略，确保允许匿名用户读取movies表'
        } else if (error.message?.includes('JWT') || error.message?.includes('Invalid API key')) {
          error.message = 'API Key 无效，请检查 .env 文件中的 VITE_SUPABASE_ANON_KEY'
        } else if (error.message?.includes('Network') || error.message?.includes('fetch')) {
          error.message = '网络连接失败，请检查网络或Supabase服务状态'
        } else if (error.message?.includes('超时')) {
          error.message = error.message // 保持超时错误信息
        }
      } else {
        console.log('✅ 成功获取电影数据:', data?.length || 0, '部')
      }
      
      return { data, error }
    } catch (err) {
      console.error('❌ 获取电影数据异常:', err)
      const errorMessage = err instanceof Error ? err.message : '未知错误'
      console.error('错误堆栈:', err instanceof Error ? err.stack : '无堆栈信息')
      
      // 如果是超时错误，提供更详细的提示
      if (errorMessage.includes('超时')) {
        console.error('💡 超时问题排查建议：')
        console.error('   1. 检查 movies 表是否存在')
        console.error('   2. 检查 RLS (Row Level Security) 策略是否允许匿名用户读取')
        console.error('   3. 在 Supabase Dashboard > Authentication > Policies 中检查 movies 表的策略')
        console.error('   4. 如果表存在但没有策略，需要创建允许 SELECT 的策略')
      }
      
      return { 
        data: null, 
        error: { 
          message: errorMessage,
          code: 'UNKNOWN_ERROR'
        } 
      }
    }
  },

  async getMovieById(id: string) {
    const { data, error } = await supabase.from('movies').select('*').eq('id', id).single()
    return { data, error }
  },

  async createMovie(movie: Omit<Movie, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase.from('movies').insert([movie]).select()
    return { data, error }
  },

  // 帖子相关
  async getPosts() {
    const { data, error } = await supabase
      .from('posts')
      .select(`
        *,
        users(username, avatar_url),
        movies(title)
      `)
      .order('created_at', { ascending: false })
    return { data, error }
  },

  async getPostsByMovie(movieId: string) {
    const { data, error } = await supabase
      .from('posts')
      .select(`
        *,
        users(username, avatar_url)
      `)
      .eq('movie_id', movieId)
      .order('created_at', { ascending: false })
    return { data, error }
  },

  async createPost(post: Omit<Post, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase.from('posts').insert([post]).select()
    return { data, error }
  },

  async updatePost(id: string, updates: Partial<Post>) {
    const { data, error } = await supabase.from('posts').update(updates).eq('id', id).select()
    return { data, error }
  },

  async deletePost(id: string) {
    const { data, error } = await supabase.from('posts').delete().eq('id', id)
    return { data, error }
  },

  // 评论相关
  async getCommentsByPost(postId: string) {
    const { data, error } = await supabase
      .from('comments')
      .select(`
        *,
        users(username, avatar_url)
      `)
      .eq('post_id', postId)
      .order('created_at', { ascending: true })
    return { data, error }
  },

  async getCommentById(id: string) {
    const { data, error } = await supabase
      .from('comments')
      .select(`
        *,
        users(username, avatar_url)
      `)
      .eq('id', id)
      .single()
    return { data, error }
  },

  async createComment(comment: Omit<Comment, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase.from('comments').insert([comment]).select()
    return { data, error }
  },

  async updateComment(id: string, updates: Partial<Comment>) {
    const { data, error } = await supabase.from('comments').update(updates).eq('id', id).select()
    return { data, error }
  },

  async deleteComment(id: string) {
    const { data, error } = await supabase.from('comments').delete().eq('id', id)
    return { data, error }
  },

  // 帖子点赞相关
  async togglePostLike(userId: string, postId: string) {
    // 先检查是否已点赞
    const { data: existingLike } = await supabase
      .from('post_likes')
      .select('id')
      .eq('user_id', userId)
      .eq('post_id', postId)
      .single()

    if (existingLike) {
      // 已点赞，取消点赞
      const { data, error } = await supabase
        .from('post_likes')
        .delete()
        .eq('user_id', userId)
        .eq('post_id', postId)
      return { data, error, isLiked: false }
    } else {
      // 未点赞，添加点赞
      const { data, error } = await supabase
        .from('post_likes')
        .insert([{ user_id: userId, post_id: postId }])
        .select()
      return { data, error, isLiked: true }
    }
  },

  async checkPostLike(userId: string, postId: string) {
    const { data, error } = await supabase
      .from('post_likes')
      .select('id')
      .eq('user_id', userId)
      .eq('post_id', postId)
      .single()
    return { isLiked: !!data, error }
  },

  async getPostLikesCount(postId: string) {
    const { count, error } = await supabase
      .from('post_likes')
      .select('*', { count: 'exact', head: true })
      .eq('post_id', postId)
    return { count: count || 0, error }
  },

  // 评论点赞相关
  async toggleCommentLike(userId: string, commentId: string) {
    // 先检查是否已点赞
    const { data: existingLike } = await supabase
      .from('comment_likes')
      .select('id')
      .eq('user_id', userId)
      .eq('comment_id', commentId)
      .single()

    if (existingLike) {
      // 已点赞，取消点赞
      const { data, error } = await supabase
        .from('comment_likes')
        .delete()
        .eq('user_id', userId)
        .eq('comment_id', commentId)
      return { data, error, isLiked: false }
    } else {
      // 未点赞，添加点赞
      const { data, error } = await supabase
        .from('comment_likes')
        .insert([{ user_id: userId, comment_id: commentId }])
        .select()
      return { data, error, isLiked: true }
    }
  },

  async checkCommentLike(userId: string, commentId: string) {
    const { data, error } = await supabase
      .from('comment_likes')
      .select('id')
      .eq('user_id', userId)
      .eq('comment_id', commentId)
      .single()
    return { isLiked: !!data, error }
  },

  // 电影收藏相关
  async toggleMovieFavorite(userId: string, movieId: string) {
    // 先检查是否已收藏
    const { data: existingFavorite } = await supabase
      .from('movie_favorites')
      .select('id')
      .eq('user_id', userId)
      .eq('movie_id', movieId)
      .single()

    if (existingFavorite) {
      // 已收藏，取消收藏
      const { data, error } = await supabase
        .from('movie_favorites')
        .delete()
        .eq('user_id', userId)
        .eq('movie_id', movieId)
      return { data, error, isFavorited: false }
    } else {
      // 未收藏，添加收藏
      const { data, error } = await supabase
        .from('movie_favorites')
        .insert([{ user_id: userId, movie_id: movieId }])
        .select()
      return { data, error, isFavorited: true }
    }
  },

  async checkMovieFavorite(userId: string, movieId: string) {
    const { data, error } = await supabase
      .from('movie_favorites')
      .select('id')
      .eq('user_id', userId)
      .eq('movie_id', movieId)
      .single()
    return { isFavorited: !!data, error }
  },

  async getUserFavorites(userId: string) {
    const { data, error } = await supabase
      .from('movie_favorites')
      .select(`
        *,
        movies(*)
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    return { data, error }
  },

  async getMovieFavoritesCount(movieId: string) {
    const { count, error } = await supabase
      .from('movie_favorites')
      .select('*', { count: 'exact', head: true })
      .eq('movie_id', movieId)
    return { count: count || 0, error }
  }
}