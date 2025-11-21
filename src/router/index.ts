import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'Home',
      component: () => import('@/views/HomeView.vue')
    },
    {
      path: '/movies',
      name: 'Movies',
      component: () => import('@/views/MoviesView.vue')
    },
    {
      path: '/movie/:id',
      name: 'MovieDetail',
      component: () => import('@/views/MovieDetailView.vue')
    },
    {
      path: '/forum',
      name: 'Forum',
      component: () => import('@/views/ForumView.vue')
    },
    {
      path: '/forum/create',
      name: 'CreatePost',
      component: () => import('@/views/CreatePostView.vue'),
      meta: { requiresAuth: true } // 需要登录才能发布帖子
    },
    {
      path: '/profile',
      name: 'Profile',
      component: () => import('@/views/ProfileView.vue'),
      meta: { requiresAuth: true } // 需要登录才能访问
    },
    {
      path: '/login',
      name: 'Login',
      component: () => import('@/views/LoginView.vue'),
      meta: { requiresGuest: true } // 已登录用户不能访问
    },
    {
      path: '/register',
      name: 'Register',
      component: () => import('@/views/RegisterView.vue'),
      meta: { requiresGuest: true } // 已登录用户不能访问
    }
  ]
})

/**
 * 路由守卫：检查用户认证状态
 */
router.beforeEach(async (to, from, next) => {
  try {
    const authStore = useAuthStore()

    // 如果store还未初始化，先初始化（使用锁机制防止重复初始化）
    if (!authStore.initialized && !authStore.loading) {
      try {
        await authStore.init()
      } catch (initError) {
        // 初始化失败不影响路由跳转，记录错误即可
        console.error('认证初始化失败，但允许继续导航:', initError)
        // 即使初始化失败，也标记为已初始化，避免无限重试
        if (authStore.initialized === false) {
          // 如果store有initialized属性，尝试设置（但这是只读的，所以只能记录）
          console.warn('认证初始化失败，将使用默认状态')
        }
      }
    }

    // 等待初始化完成（最多等待2秒）
    let waitCount = 0
    while (!authStore.initialized && authStore.loading && waitCount < 40) {
      await new Promise(resolve => setTimeout(resolve, 50))
      waitCount++
    }

    // 检查是否需要登录
    if (to.meta.requiresAuth && !authStore.isAuthenticated) {
      // 需要登录但未登录，跳转到登录页，并保存目标路由
      next({
        name: 'Login',
        query: { redirect: to.fullPath }
      })
      return
    }

    // 检查是否需要游客状态（已登录用户不能访问登录/注册页）
    if (to.meta.requiresGuest && authStore.isAuthenticated) {
      // 已登录用户访问登录/注册页，跳转到首页
      next({ name: 'Home' })
      return
    }

    // 允许访问
    next()
  } catch (error) {
    // 如果路由守卫出现任何错误，记录并允许访问（避免完全阻塞应用）
    console.error('路由守卫错误:', error)
    // 对于登录/注册页面，即使出错也允许访问
    if (to.name === 'Login' || to.name === 'Register') {
      next()
    } else {
      // 其他页面也允许访问，但记录错误
      next()
    }
  }
})

export default router