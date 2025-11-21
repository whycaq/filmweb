<template>
  <header class="header">
    <div class="container">
      <div class="header-content">
        <router-link to="/" class="logo">
          影视论坛
        </router-link>
        
        <nav class="nav">
          <router-link to="/" class="nav-link">首页</router-link>
          <router-link to="/movies" class="nav-link">电影库</router-link>
          <router-link to="/forum" class="nav-link">论坛</router-link>
        </nav>
        
        <div class="user-section">
          <!-- 已登录状态 -->
          <div v-if="authStore.isAuthenticated && authStore.user" class="user-menu">
            <router-link to="/profile" class="user-info">
              <img 
                :src="authStore.user.avatar_url || defaultAvatar" 
                :alt="authStore.user.username" 
                class="avatar" 
              />
              <span class="username">{{ authStore.user.username }}</span>
            </router-link>
            <div class="dropdown-menu">
              <router-link to="/profile" class="dropdown-item">
                <i class="fas fa-user"></i>
                个人资料
              </router-link>
              <button class="dropdown-item" @click="handleLogout">
                <i class="fas fa-sign-out-alt"></i>
                退出登录
              </button>
            </div>
          </div>
          
          <!-- 未登录状态 -->
          <div v-else class="auth-buttons">
            <router-link to="/login" class="btn btn-secondary">
              登录
            </router-link>
            <router-link to="/register" class="btn btn-primary">
              注册
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'

const router = useRouter()
const authStore = useAuthStore()

// 默认头像
const defaultAvatar = 'https://ui-avatars.com/api/?name=User&background=667eea&color=fff&size=128'

/**
 * 处理登出
 */
const handleLogout = async () => {
  if (confirm('确定要退出登录吗？')) {
    await authStore.logout()
    router.push('/')
  }
}

// 初始化认证状态（如果还未初始化）
onMounted(async () => {
  if (!authStore.initialized) {
    await authStore.init()
  }
})
</script>

<style scoped>
.header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  background: #ffffff;
  border-bottom: 1px solid #d5d5d5;
  z-index: 1000;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 70px;
}

.logo {
  font-size: 22px;
  font-weight: 600;
  color: #2c3e50;
  letter-spacing: 0;
  transition: color 0.2s ease;
}

.logo:hover {
  color: #34495e;
}

.nav {
  display: flex;
  gap: 30px;
}

.nav-link {
  font-size: 16px;
  font-weight: 500;
  color: #374151;
  transition: color 0.3s ease;
}

.nav-link:hover {
  color: #34495e;
}

.nav-link.router-link-active {
  color: #2c3e50;
  font-weight: 600;
}

.user-section {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-menu {
  position: relative;
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 8px;
  transition: background-color 0.2s ease;
  text-decoration: none;
}

.user-info:hover {
  background-color: #f3f4f6;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #e5e7eb;
}

.username {
  font-weight: 500;
  color: #374151;
  font-size: 14px;
}

.dropdown-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  min-width: 160px;
  opacity: 0;
  visibility: hidden;
  transform: translateY(-8px);
  transition: all 0.2s ease;
  z-index: 1000;
}

.user-menu:hover .dropdown-menu {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  color: #374151;
  text-decoration: none;
  font-size: 14px;
  transition: background-color 0.2s ease;
  border: none;
  background: none;
  width: 100%;
  text-align: left;
  cursor: pointer;
}

.dropdown-item:first-child {
  border-radius: 8px 8px 0 0;
}

.dropdown-item:last-child {
  border-radius: 0 0 8px 8px;
}

.dropdown-item:hover {
  background-color: #f3f4f6;
}

.dropdown-item i {
  width: 16px;
  color: #6b7280;
}

.auth-buttons {
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
  text-decoration: none;
  display: inline-block;
}

.btn-primary {
  background-color: #34495e;
  color: white;
}

.btn-primary:hover {
  background-color: #2c3e50;
}

.btn-secondary {
  background-color: #f3f4f6;
  color: #374151;
  border: 1px solid #e5e7eb;
}

.btn-secondary:hover {
  background-color: #e5e7eb;
  color: #1f2937;
}

@media (max-width: 768px) {
  .nav {
    gap: 15px;
  }
  
  .nav-link {
    font-size: 14px;
  }
  
  .logo {
    font-size: 20px;
  }
}
</style>