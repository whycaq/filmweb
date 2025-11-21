import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { supabase, databaseService, type User } from '@/services/supabase'
import type { AuthError, Session, User as SupabaseUser } from '@supabase/supabase-js'

/**
 * 用户认证状态管理
 * 负责处理用户登录、注册、登出等认证相关功能
 */
export const useAuthStore = defineStore('auth', () => {
  // 状态
  const user = ref<User | null>(null)
  const session = ref<Session | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const initialized = ref(false) // 标记是否已初始化
  const initializing = ref(false) // 标记是否正在初始化（防止重复初始化）

  // 计算属性
  const isAuthenticated = computed(() => {
    // 如果session存在，即使user还未加载完成，也认为已认证
    return !!(session.value?.user || user.value)
  })
  const currentUserId = computed(() => user.value?.id || session.value?.user?.id || null)

  /**
   * 初始化：检查当前登录状态
   * 使用锁机制防止重复初始化
   */
  const init = async () => {
    // 如果正在初始化，等待完成
    if (initializing.value) {
      // 等待初始化完成
      while (initializing.value) {
        await new Promise(resolve => setTimeout(resolve, 50))
      }
      return
    }

    // 如果已经初始化过，直接返回
    if (initialized.value) {
      return
    }

    try {
      initializing.value = true
      loading.value = true
      error.value = null

      console.log('开始初始化认证状态...')

      // 获取当前会话
      const { data: { session: currentSession }, error: sessionError } = await supabase.auth.getSession()
      
      if (sessionError) {
        console.error('获取会话失败:', sessionError)
        error.value = '获取会话失败'
        return
      }

      session.value = currentSession
      console.log('当前会话:', currentSession ? '已登录' : '未登录')

      if (currentSession?.user) {
        // 从数据库获取用户详细信息
        await fetchUserProfile(currentSession.user.id)
      } else {
        // 确保未登录时清空用户信息
        user.value = null
      }

      initialized.value = true
      console.log('认证状态初始化完成')
    } catch (err) {
      console.error('初始化认证状态失败:', err)
      error.value = '初始化失败'
      initialized.value = true // 即使失败也标记为已初始化，避免无限重试
    } finally {
      loading.value = false
      initializing.value = false
    }
  }

  /**
   * 从数据库获取用户详细信息
   */
  const fetchUserProfile = async (userId: string) => {
    try {
      const { data, error: fetchError } = await databaseService.getUserById(userId)
      if (fetchError) {
        // 如果用户表中没有记录，尝试创建
        if (session.value?.user) {
          console.log('用户表中没有记录，尝试创建用户资料...')
          await createUserProfile(session.value.user)
          return
        }
        throw fetchError
      }
      
      if (data) {
        user.value = data
        console.log('成功获取用户信息:', data.username)
      } else {
        // 如果返回null，尝试创建用户资料
        if (session.value?.user) {
          console.log('用户数据为空，尝试创建用户资料...')
          await createUserProfile(session.value.user)
        }
      }
    } catch (err) {
      console.error('获取用户信息失败:', err)
      // 如果用户表中没有记录，尝试创建
      if (session.value?.user) {
        try {
          await createUserProfile(session.value.user)
        } catch (createErr) {
          console.error('创建用户资料也失败:', createErr)
        }
      }
    }
  }

  /**
   * 创建用户资料（注册时使用）
   */
  const createUserProfile = async (supabaseUser: SupabaseUser) => {
    try {
      const newUser: User = {
        id: supabaseUser.id,
        email: supabaseUser.email || '',
        username: supabaseUser.email?.split('@')[0] || '用户' + Date.now(),
        avatar_url: null,
        bio: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }

      const { data, error: createError } = await databaseService.createUser(newUser)
      if (createError) throw createError
      user.value = data?.[0] || null
    } catch (err) {
      console.error('创建用户资料失败:', err)
      error.value = '创建用户资料失败'
    }
  }

  /**
   * 用户登录
   * @param email 邮箱
   * @param password 密码
   */
  const login = async (email: string, password: string) => {
    try {
      loading.value = true
      error.value = null

      // 验证输入格式
      if (!email || !email.includes('@')) {
        error.value = '请输入有效的邮箱地址'
        return { success: false, error: error.value }
      }

      if (!password || password.length < 6) {
        error.value = '密码长度至少为6位'
        return { success: false, error: error.value }
      }

      console.log('尝试登录:', { email: email.substring(0, 3) + '***' })

      // 设置超时（30秒）
      const loginPromise = supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password
      })

      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('登录超时，请检查网络连接后重试')), 30000)
      })

      const { data, error: authError } = await Promise.race([
        loginPromise,
        timeoutPromise
      ]) as { data: any, error: any }

      if (authError) {
        console.error('登录错误:', authError)
        
        // 提供更友好的中文错误提示
        let friendlyMessage = '登录失败'
        if (authError.message?.includes('Invalid login credentials') || 
            authError.message?.includes('invalid_credentials')) {
          friendlyMessage = '邮箱或密码错误，请检查后重试'
        } else if (authError.message?.includes('Email not confirmed')) {
          friendlyMessage = '请先验证您的邮箱地址'
        } else if (authError.message?.includes('Too many requests')) {
          friendlyMessage = '登录尝试次数过多，请稍后再试'
        } else if (authError.message?.includes('超时')) {
          friendlyMessage = authError.message
        } else {
          friendlyMessage = authError.message || '登录失败，请检查邮箱和密码'
        }
        
        error.value = friendlyMessage
        throw new Error(friendlyMessage)
      }

      console.log('登录成功:', data.user?.id)

      // 更新session和用户信息
      session.value = data.session
      if (data.user) {
        // 等待用户信息加载完成
        await fetchUserProfile(data.user.id)
      }

      // 确保状态已更新
      initialized.value = true

      return { success: true }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : (error.value || '登录失败，请检查邮箱和密码')
      error.value = errorMessage
      return { success: false, error: errorMessage }
    } finally {
      loading.value = false
    }
  }

  /**
   * 用户注册
   * @param email 邮箱
   * @param password 密码
   * @param username 用户名（可选）
   */
  const register = async (email: string, password: string, username?: string) => {
    try {
      loading.value = true
      error.value = null

      // 1. 在 Supabase Auth 中注册
      // 注意：如果需要在注册后立即登录，需要在 Supabase Dashboard 中禁用邮箱验证
      const { data, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          // 禁用邮箱确认（需要在 Supabase Dashboard 中配置支持）
          emailRedirectTo: undefined
        }
      })

      if (authError) throw authError

      // 2. 在数据库中创建用户资料
      if (data.user) {
        const newUser: User = {
          id: data.user.id,
          email: email,
          username: username || email.split('@')[0],
          avatar_url: null,
          bio: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }

        const { error: createError } = await databaseService.createUser(newUser)
        if (createError) {
          console.error('创建用户资料失败:', createError)
          // 即使创建失败，也返回成功（因为Auth已创建）
        }

        // 如果注册后立即有session（邮箱验证已禁用），设置session并获取用户信息
        session.value = data.session
        if (data.session) {
          console.log('注册成功，已自动登录')
          await fetchUserProfile(data.user.id)
        } else {
          console.log('注册成功，但需要验证邮箱后才能登录')
          // 如果启用了邮箱验证，提示用户验证邮箱
          error.value = '注册成功！请检查您的邮箱并点击验证链接以完成注册。'
        }
      }

      return { success: true, needsEmailConfirmation: !data.session }
    } catch (err) {
      const authError = err as AuthError
      error.value = authError.message || '注册失败，请稍后重试'
      return { success: false, error: error.value, needsEmailConfirmation: false }
    } finally {
      loading.value = false
    }
  }

  /**
   * 用户登出
   */
  const logout = async () => {
    try {
      loading.value = true
      error.value = null

      const { error: logoutError } = await supabase.auth.signOut()
      if (logoutError) throw logoutError

      // 清空所有状态
      user.value = null
      session.value = null
      initialized.value = false // 重置初始化状态，下次需要重新初始化

      return { success: true }
    } catch (err) {
      const authError = err as AuthError
      error.value = authError.message || '登出失败'
      return { success: false, error: error.value }
    } finally {
      loading.value = false
    }
  }

  /**
   * 清除错误信息
   */
  const clearError = () => {
    error.value = null
  }

  // 监听认证状态变化
  supabase.auth.onAuthStateChange(async (event, newSession) => {
    console.log('认证状态变化:', event, newSession ? '有会话' : '无会话')
    
    if (event === 'SIGNED_IN' && newSession?.user) {
      session.value = newSession
      // 获取用户详细信息
      await fetchUserProfile(newSession.user.id)
      initialized.value = true
    } else if (event === 'SIGNED_OUT') {
      user.value = null
      session.value = null
      initialized.value = false
    } else if (event === 'TOKEN_REFRESHED' && newSession) {
      // Token刷新时更新session
      session.value = newSession
    } else if (event === 'USER_UPDATED' && newSession?.user) {
      // 用户信息更新时重新获取
      session.value = newSession
      await fetchUserProfile(newSession.user.id)
    }
  })

  return {
    // 状态
    user,
    session,
    loading,
    error,
    initialized,
    // 计算属性
    isAuthenticated,
    currentUserId,
    // 方法
    init,
    login,
    register,
    logout,
    clearError
  }
})

