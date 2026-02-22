<template>
  <div class="login-page">
    <div class="login-container">
      <div class="login-left">
        <div class="brand">
          <el-icon class="brand-icon"><VideoCamera /></el-icon>
          <h1>神圣售卖调色平台</h1>
          <p>永久后期AE大佬</p>
        </div>
        <div class="features">
          <div class="feature-item">
            <el-icon><Check /></el-icon>
            <span>海量AE工程资源</span>
          </div>
          <div class="feature-item">
            <el-icon><Check /></el-icon>
            <span>专业调色预设分享</span>
          </div>
          <div class="feature-item">
            <el-icon><Check /></el-icon>
            <span>金币免费获取</span>
          </div>
          <div class="feature-item">
            <el-icon><Check /></el-icon>
            <span>QQ一键登录</span>
          </div>
        </div>
      </div>
      <div class="login-right">
        <div class="login-box">
          <h2>欢迎回来</h2>
          <p class="subtitle">使用QQ账号快速登录</p>

          <div class="login-methods">
            <button class="qq-login-btn" @click="handleQQLogin">
              <img src="/qq-logo.svg" alt="QQ" />
              <span>QQ登录</span>
            </button>
          </div>

          <div class="divider">
            <span>或者</span>
          </div>

          <el-form :model="form" :rules="rules" ref="formRef" class="login-form">
            <el-form-item prop="username">
              <el-input 
                v-model="form.username" 
                placeholder="用户名/邮箱"
                size="large"
              >
                <template #prefix>
                  <el-icon><User /></el-icon>
                </template>
              </el-input>
            </el-form-item>
            <el-form-item prop="password">
              <el-input 
                v-model="form.password" 
                type="password" 
                placeholder="密码"
                size="large"
                show-password
                @keyup.enter="handleLogin"
              >
                <template #prefix>
                  <el-icon><Lock /></el-icon>
                </template>
              </el-input>
            </el-form-item>
            <el-form-item>
              <el-button 
                type="primary" 
                size="large" 
                class="submit-btn"
                :loading="loading"
                @click="handleLogin"
              >
                登录
              </el-button>
            </el-form-item>
          </el-form>

          <div class="login-footer">
            <span>还没有账号？</span>
            <router-link to="/register">立即注册</router-link>
          </div>
        </div>
      </div>
    </div>

    <!-- QQ登录回调处理 -->
    <div v-if="isCallback" class="callback-loading">
      <el-icon class="loading-icon"><Loading /></el-icon>
      <p>正在登录...</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const formRef = ref()
const loading = ref(false)
const isCallback = ref(false)

const form = ref({
  username: '',
  password: ''
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

// QQ登录
const handleQQLogin = () => {
  const appId = import.meta.env.VITE_QQ_APP_ID || 'YOUR_QQ_APP_ID'
  const redirectUri = encodeURIComponent(`${window.location.origin}/login`)
  const state = Math.random().toString(36).substring(2, 15)

  localStorage.setItem('oauth_state', state)

  const qqAuthUrl = `https://graph.qq.com/oauth2.0/authorize?` +
    `response_type=code&` +
    `client_id=${appId}&` +
    `redirect_uri=${redirectUri}&` +
    `scope=get_user_info&` +
    `state=${state}`

  window.location.href = qqAuthUrl
}

// 普通登录
const handleLogin = async () => {
  await formRef.value.validate()
  loading.value = true

  try {
    // 这里调用普通登录API
    ElMessage.info('普通登录功能需要后端支持QQ登录回调')
  } finally {
    loading.value = false
  }
}

// 处理QQ登录回调
onMounted(async () => {
  const { code, state } = route.query

  if (code && state) {
    // 验证state防止CSRF攻击
    const savedState = localStorage.getItem('oauth_state')
    if (state !== savedState) {
      ElMessage.error('安全验证失败，请重新登录')
      return
    }

    isCallback.value = true

    // 调用后端API进行登录
    const success = await userStore.login(code as string)

    if (success) {
      router.push('/')
    } else {
      isCallback.value = false
    }
  }
})
</script>

<style lang="scss" scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-dark);
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    width: 600px;
    height: 600px;
    background: var(--primary-color);
    border-radius: 50%;
    filter: blur(150px);
    opacity: 0.3;
    top: -200px;
    left: -200px;
  }

  &::after {
    content: '';
    position: absolute;
    width: 500px;
    height: 500px;
    background: var(--secondary-color);
    border-radius: 50%;
    filter: blur(150px);
    opacity: 0.3;
    bottom: -150px;
    right: -150px;
  }
}

.login-container {
  display: flex;
  width: 1000px;
  height: 600px;
  background: var(--bg-card);
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
  position: relative;
  z-index: 1;
  border: 1px solid var(--border-color);
}

.login-left {
  flex: 1;
  padding: 60px;
  background: var(--gradient-primary);
  display: flex;
  flex-direction: column;
  justify-content: space-between;

  .brand {
    color: white;

    .brand-icon {
      font-size: 48px;
      margin-bottom: 20px;
    }

    h1 {
      font-size: 28px;
      font-weight: 700;
      margin-bottom: 8px;
    }

    p {
      font-size: 16px;
      opacity: 0.9;
    }
  }

  .features {
    .feature-item {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 16px;
      color: white;
      font-size: 14px;

      .el-icon {
        font-size: 20px;
      }
    }
  }
}

.login-right {
  flex: 1;
  padding: 60px;
  display: flex;
  flex-direction: column;
  justify-content: center;

  .login-box {
    max-width: 360px;
    margin: 0 auto;
    width: 100%;

    h2 {
      font-size: 28px;
      font-weight: 700;
      margin-bottom: 8px;
      color: var(--text-primary);
    }

    .subtitle {
      color: var(--text-secondary);
      margin-bottom: 30px;
    }
  }
}

.login-methods {
  margin-bottom: 24px;

  .qq-login-btn {
    width: 100%;
    padding: 14px;
    background: #12B7F5;
    border: none;
    border-radius: 8px;
    color: white;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    transition: all 0.3s ease;

    img {
      width: 24px;
      height: 24px;
    }

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 20px rgba(18, 183, 245, 0.4);
    }
  }
}

.divider {
  position: relative;
  text-align: center;
  margin: 24px 0;

  &::before {
    content: '';
    position: absolute;
    top: 50%;
    left: 0;
    right: 0;
    height: 1px;
    background: var(--border-color);
  }

  span {
    position: relative;
    background: var(--bg-card);
    padding: 0 16px;
    color: var(--text-muted);
    font-size: 14px;
  }
}

.login-form {
  :deep(.el-input__wrapper) {
    background: var(--bg-hover);
    border: 1px solid var(--border-color);
    box-shadow: none;

    &.is-focus {
      border-color: var(--primary-color);
    }
  }

  :deep(.el-input__inner) {
    color: var(--text-primary);
  }

  .submit-btn {
    width: 100%;
    background: var(--gradient-primary);
    border: none;
    font-size: 16px;
    font-weight: 600;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 20px rgba(139, 92, 246, 0.4);
    }
  }
}

.login-footer {
  margin-top: 24px;
  text-align: center;
  font-size: 14px;
  color: var(--text-secondary);

  a {
    color: var(--primary-light);
    text-decoration: none;
    margin-left: 4px;
    font-weight: 600;

    &:hover {
      text-decoration: underline;
    }
  }
}

.callback-loading {
  position: fixed;
  inset: 0;
  background: rgba(15, 15, 26, 0.95);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 1000;

  .loading-icon {
    font-size: 48px;
    color: var(--primary-color);
    animation: rotate 1s linear infinite;
    margin-bottom: 16px;
  }

  p {
    color: var(--text-secondary);
    font-size: 16px;
  }
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@media (max-width: 768px) {
  .login-container {
    flex-direction: column;
    width: 90%;
    height: auto;
  }

  .login-left {
    padding: 40px;

    .features {
      display: none;
    }
  }

  .login-right {
    padding: 40px;
  }
}
</style>
