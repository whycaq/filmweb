<template>
  <div class="register-page">
    <div class="register-container">
      <div class="register-card">
        <div class="register-header">
          <h1 class="register-title">创建账户</h1>
          <p class="register-subtitle">加入我们，探索精彩影视世界</p>
        </div>

        <!-- 错误提示 -->
        <div v-if="error" class="error-message" :class="{ 'info-message': error.includes('注册成功') }">
          <i :class="error.includes('注册成功') ? 'fas fa-info-circle' : 'fas fa-exclamation-circle'"></i>
          <div class="error-content" v-html="error.replace(/\n/g, '<br>')"></div>
        </div>

        <!-- 注册表单 -->
        <form @submit.prevent="handleRegister" class="register-form">
          <div class="form-group">
            <label for="username" class="form-label">
              <i class="fas fa-user"></i>
              用户名
            </label>
            <input
              id="username"
              v-model="username"
              type="text"
              class="form-input"
              placeholder="请输入您的用户名"
              required
              :disabled="loading"
              minlength="2"
              maxlength="20"
            />
            <span class="form-hint">2-20个字符，用于显示在社区中</span>
          </div>

          <div class="form-group">
            <label for="email" class="form-label">
              <i class="fas fa-envelope"></i>
              邮箱地址
            </label>
            <input
              id="email"
              v-model="email"
              type="email"
              class="form-input"
              placeholder="请输入您的邮箱"
              required
              :disabled="loading"
            />
          </div>

          <div class="form-group">
            <label for="password" class="form-label">
              <i class="fas fa-lock"></i>
              密码
            </label>
            <div class="password-input-wrapper">
              <input
                id="password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                class="form-input"
                placeholder="请输入密码（至少6位）"
                required
                :disabled="loading"
                minlength="6"
              />
              <button
                type="button"
                class="password-toggle"
                @click="showPassword = !showPassword"
                :disabled="loading"
              >
                <i :class="showPassword ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
              </button>
            </div>
            <span class="form-hint">至少6个字符，建议包含字母和数字</span>
          </div>

          <div class="form-group">
            <label for="confirmPassword" class="form-label">
              <i class="fas fa-lock"></i>
              确认密码
            </label>
            <div class="password-input-wrapper">
              <input
                id="confirmPassword"
                v-model="confirmPassword"
                :type="showConfirmPassword ? 'text' : 'password'"
                class="form-input"
                :class="{ 'input-error': passwordMismatch }"
                placeholder="请再次输入密码"
                required
                :disabled="loading"
              />
              <button
                type="button"
                class="password-toggle"
                @click="showConfirmPassword = !showConfirmPassword"
                :disabled="loading"
              >
                <i :class="showConfirmPassword ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
              </button>
            </div>
            <span v-if="passwordMismatch" class="form-error">
              <i class="fas fa-exclamation-circle"></i>
              两次输入的密码不一致
            </span>
          </div>

          <div class="form-group">
            <label class="agree-terms">
              <input
                type="checkbox"
                v-model="agreeTerms"
                :disabled="loading"
                required
              />
              <span>
                我已阅读并同意
                <a href="#" class="terms-link" @click.prevent="showTerms">《用户协议》</a>
                和
                <a href="#" class="terms-link" @click.prevent="showPrivacy">《隐私政策》</a>
              </span>
            </label>
          </div>

          <button
            type="submit"
            class="btn-submit"
            :disabled="loading || !isFormValid"
          >
            <span v-if="loading" class="loading-spinner"></span>
            <span v-else>立即注册</span>
          </button>
        </form>

        <!-- 分隔线 -->
        <div class="divider">
          <span>或</span>
        </div>

        <!-- 登录链接 -->
        <div class="login-link">
          <span>已有账户？</span>
          <router-link to="/login" class="link">立即登录</router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'

const router = useRouter()
const authStore = useAuthStore()

// 表单数据
const username = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const showPassword = ref(false)
const showConfirmPassword = ref(false)
const agreeTerms = ref(false)
const loading = ref(false)
const error = ref<string | null>(null)

// 计算属性
const passwordMismatch = computed(() => {
  return confirmPassword.value && password.value !== confirmPassword.value
})

const isFormValid = computed(() => {
  return (
    username.value.length >= 2 &&
    email.value &&
    password.value.length >= 6 &&
    !passwordMismatch.value &&
    agreeTerms.value
  )
})

/**
 * 处理注册
 */
const handleRegister = async () => {
  // 验证表单
  if (!username.value || username.value.length < 2) {
    error.value = '用户名至少需要2个字符'
    return
  }

  if (!email.value) {
    error.value = '请输入邮箱地址'
    return
  }

  if (password.value.length < 6) {
    error.value = '密码至少需要6个字符'
    return
  }

  if (passwordMismatch.value) {
    error.value = '两次输入的密码不一致'
    return
  }

  if (!agreeTerms.value) {
    error.value = '请阅读并同意用户协议和隐私政策'
    return
  }

  loading.value = true
  error.value = null

  const result = await authStore.register(email.value, password.value, username.value)

  if (result.success) {
    // 检查是否需要邮箱验证
    if (result.needsEmailConfirmation) {
      // 需要邮箱验证，显示详细的提示信息
      error.value = '⚠️ 注册成功，但需要验证邮箱后才能登录。\n\n' +
        '📧 请检查您的邮箱（包括垃圾邮件文件夹）并点击验证链接。\n\n' +
        '💡 提示：如果您希望跳过邮箱验证，请在 Supabase Dashboard 中禁用邮箱验证功能。\n' +
        '   路径：Authentication > Providers > Email > 取消勾选 "Confirm email"'
      // 5秒后跳转到登录页
      setTimeout(() => {
        router.push('/login')
      }, 5000)
    } else {
      // 已自动登录，直接跳转到首页
      router.push('/')
    }
  } else {
    error.value = result.error || '注册失败，请稍后重试'
  }

  loading.value = false
}

/**
 * 显示用户协议
 */
const showTerms = () => {
  alert('用户协议功能开发中...')
}

/**
 * 显示隐私政策
 */
const showPrivacy = () => {
  alert('隐私政策功能开发中...')
}

// 如果已登录，直接跳转
onMounted(() => {
  if (authStore.isAuthenticated) {
    router.push('/')
  }
})
</script>

<style scoped>
.register-page {
  min-height: calc(100vh - 140px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  background-color: #f5f5f5;
}

.register-container {
  width: 100%;
  max-width: 500px;
}

.register-card {
  background: #ffffff;
  border-radius: 16px;
  padding: 40px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}

.register-header {
  text-align: center;
  margin-bottom: 32px;
}

.register-title {
  font-size: 28px;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 8px;
}

.register-subtitle {
  font-size: 14px;
  color: #6b7280;
}

.error-message {
  background-color: #fee2e2;
  border: 1px solid #fecaca;
  color: #dc2626;
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 24px;
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 14px;
  line-height: 1.6;
}

.error-message.info-message {
  background-color: #dbeafe;
  border: 1px solid #93c5fd;
  color: #1e40af;
}

.error-content {
  flex: 1;
}

.register-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  font-size: 14px;
  font-weight: 500;
  color: #374151;
  display: flex;
  align-items: center;
  gap: 8px;
}

.form-label i {
  color: #6b7280;
  font-size: 14px;
}

.form-input {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  color: #1f2937;
  transition: all 0.2s ease;
  background-color: #ffffff;
}

.form-input:focus {
  outline: none;
  border-color: #34495e;
  box-shadow: 0 0 0 3px rgba(52, 73, 94, 0.1);
}

.form-input:disabled {
  background-color: #f3f4f6;
  cursor: not-allowed;
}

.form-input.input-error {
  border-color: #dc2626;
}

.form-input.input-error:focus {
  border-color: #dc2626;
  box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.1);
}

.password-input-wrapper {
  position: relative;
}

.password-toggle {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.2s ease;
}

.password-toggle:hover {
  color: #374151;
}

.password-toggle:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.form-hint {
  font-size: 12px;
  color: #9ca3af;
  margin-top: -4px;
}

.form-error {
  font-size: 12px;
  color: #dc2626;
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: -4px;
}

.agree-terms {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 14px;
  color: #6b7280;
  cursor: pointer;
  line-height: 1.5;
}

.agree-terms input[type="checkbox"] {
  width: 16px;
  height: 16px;
  cursor: pointer;
  margin-top: 2px;
  flex-shrink: 0;
}

.terms-link {
  color: #34495e;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.2s ease;
}

.terms-link:hover {
  color: #2c3e50;
  text-decoration: underline;
}

.btn-submit {
  width: 100%;
  padding: 14px;
  background-color: #34495e;
  color: #ffffff;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 8px;
}

.btn-submit:hover:not(:disabled) {
  background-color: #2c3e50;
}

.btn-submit:active:not(:disabled) {
  transform: translateY(0);
}

.btn-submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.loading-spinner {
  width: 18px;
  height: 18px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: #ffffff;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.divider {
  display: flex;
  align-items: center;
  margin: 24px 0;
  color: #9ca3af;
  font-size: 14px;
}

.divider::before,
.divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: #e5e7eb;
}

.divider span {
  padding: 0 16px;
}

.login-link {
  text-align: center;
  font-size: 14px;
  color: #6b7280;
}

.login-link .link {
  color: #34495e;
  font-weight: 600;
  text-decoration: none;
  margin-left: 4px;
  transition: color 0.2s ease;
}

.login-link .link:hover {
  color: #2c3e50;
  text-decoration: underline;
}

/* 响应式设计 */
@media (max-width: 640px) {
  .register-card {
    padding: 32px 24px;
  }

  .register-title {
    font-size: 24px;
  }
}
</style>

