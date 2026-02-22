<template>
  <nav class="navbar" :class="{ 'scrolled': isScrolled }">
    <div class="nav-container">
      <!-- Logo -->
      <div class="logo" @click="$router.push('/')">
        <el-icon class="logo-icon"><VideoCamera /></el-icon>
        <span class="logo-text">神圣售卖调色平台</span>
        <span class="logo-sub">永久后期AE大佬</span>
      </div>

      <!-- 导航链接 -->
      <div class="nav-links" :class="{ 'active': mobileMenuOpen }">
        <router-link to="/" class="nav-link" exact>
          <el-icon><HomeFilled /></el-icon>
          <span>首页</span>
        </router-link>
        <router-link to="/resources" class="nav-link">
          <el-icon><Collection /></el-icon>
          <span>资源大厅</span>
        </router-link>
        <router-link to="/tasks" class="nav-link">
          <el-icon><List /></el-icon>
          <span>任务大厅</span>
        </router-link>
        <router-link to="/ranking" class="nav-link">
          <el-icon><Trophy /></el-icon>
          <span>排行榜</span>
        </router-link>
        <router-link to="/shop" class="nav-link">
          <el-icon><Shop /></el-icon>
          <span>小商铺</span>
        </router-link>
      </div>

      <!-- 右侧操作区 -->
      <div class="nav-actions">
        <!-- 搜索框 -->
        <div class="search-box" v-if="!mobileMenuOpen">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索资源..."
            @keyup.enter="handleSearch"
            clearable
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </div>

        <!-- 金币显示 -->
        <div v-if="userStore.isLoggedIn" class="coins-display" @click="$router.push('/wallet')">
          <el-icon><Coin /></el-icon>
          <span>{{ userStore.userCoins }}</span>
        </div>

        <!-- 用户菜单 -->
        <div v-if="userStore.isLoggedIn" class="user-menu">
          <el-dropdown trigger="click">
            <div class="user-avatar">
              <img :src="userStore.userAvatar" alt="avatar" />
              <span class="username">{{ userStore.userNickname }}</span>
              <el-icon><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="$router.push('/profile')">
                  <el-icon><User /></el-icon>个人中心
                </el-dropdown-item>
                <el-dropdown-item @click="$router.push('/wallet')">
                  <el-icon><Wallet /></el-icon>我的钱包
                </el-dropdown-item>
                <el-dropdown-item v-if="userStore.isAdmin" @click="$router.push('/admin')">
                  <el-icon><Setting /></el-icon>管理后台
                </el-dropdown-item>
                <el-dropdown-item divided @click="handleLogout">
                  <el-icon><SwitchButton /></el-icon>退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>

        <!-- 登录按钮 -->
        <el-button v-else type="primary" class="login-btn" @click="handleLogin">
          <el-icon><UserFilled /></el-icon>
          QQ登录
        </el-button>

        <!-- 移动端菜单按钮 -->
        <div class="mobile-menu-btn" @click="mobileMenuOpen = !mobileMenuOpen">
          <el-icon><Menu v-if="!mobileMenuOpen" /><Close v-else /></el-icon>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessage } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()
const searchKeyword = ref('')
const mobileMenuOpen = ref(false)
const isScrolled = ref(false)

// 监听滚动
const handleScroll = () => {
  isScrolled.value = window.scrollY > 50
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})

const handleSearch = () => {
  if (searchKeyword.value.trim()) {
    router.push(`/resources?keyword=${encodeURIComponent(searchKeyword.value)}`)
  }
}

const handleLogin = () => {
  // QQ登录逻辑
  const appId = import.meta.env.VITE_QQ_APP_ID || 'YOUR_QQ_APP_ID'
  const redirectUri = encodeURIComponent(`${window.location.origin}/auth/callback`)
  const state = Math.random().toString(36).substring(2)
  localStorage.setItem('oauth_state', state)

  const qqAuthUrl = `https://graph.qq.com/oauth2.0/authorize?response_type=code&client_id=${appId}&redirect_uri=${redirectUri}&scope=get_user_info&state=${state}`
  window.location.href = qqAuthUrl
}

const handleLogout = () => {
  userStore.logout()
}
</script>

<style lang="scss" scoped>
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 70px;
  background: rgba(15, 15, 26, 0.95);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid var(--border-color);
  z-index: 1000;
  transition: all 0.3s ease;

  &.scrolled {
    background: rgba(15, 15, 26, 0.98);
    box-shadow: 0 4px 30px rgba(0, 0, 0, 0.3);
  }
}

.nav-container {
  max-width: 1400px;
  margin: 0 auto;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  user-select: none;

  .logo-icon {
    font-size: 32px;
    color: var(--primary-color);
  }

  .logo-text {
    font-size: 20px;
    font-weight: 700;
    background: var(--gradient-primary);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .logo-sub {
    font-size: 12px;
    color: var(--text-muted);
    margin-left: 8px;
    padding: 2px 8px;
    background: var(--bg-hover);
    border-radius: 4px;
  }
}

.nav-links {
  display: flex;
  gap: 8px;

  .nav-link {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 16px;
    border-radius: 8px;
    color: var(--text-secondary);
    text-decoration: none;
    transition: all 0.3s ease;
    font-size: 14px;

    &:hover,
    &.router-link-active {
      color: var(--primary-light);
      background: rgba(139, 92, 246, 0.1);
    }

    &.router-link-active {
      font-weight: 600;
    }
  }
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 16px;

  .search-box {
    width: 200px;

    :deep(.el-input__wrapper) {
      background: var(--bg-hover);
      border: 1px solid var(--border-color);
      border-radius: 20px;
      box-shadow: none;

      &.is-focus {
        border-color: var(--primary-color);
      }
    }

    :deep(.el-input__inner) {
      color: var(--text-primary);

      &::placeholder {
        color: var(--text-muted);
      }
    }
  }

  .coins-display {
    cursor: pointer;
    transition: all 0.3s ease;

    &:hover {
      background: rgba(245, 158, 11, 0.2);
      transform: scale(1.05);
    }
  }

  .user-menu {
    .user-avatar {
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      padding: 4px 12px;
      border-radius: 20px;
      transition: all 0.3s ease;

      &:hover {
        background: var(--bg-hover);
      }

      img {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        border: 2px solid var(--primary-color);
      }

      .username {
        font-size: 14px;
        color: var(--text-primary);
        max-width: 100px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }
  }

  .login-btn {
    background: var(--gradient-primary);
    border: none;
    border-radius: 20px;
    padding: 10px 20px;
    font-weight: 600;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 15px rgba(139, 92, 246, 0.4);
    }
  }
}

.mobile-menu-btn {
  display: none;
  font-size: 24px;
  cursor: pointer;
  color: var(--text-primary);
}

@media (max-width: 1024px) {
  .nav-links {
    position: fixed;
    top: 70px;
    left: 0;
    right: 0;
    background: var(--bg-dark);
    flex-direction: column;
    padding: 20px;
    gap: 10px;
    transform: translateY(-100%);
    opacity: 0;
    visibility: hidden;
    transition: all 0.3s ease;
    border-bottom: 1px solid var(--border-color);

    &.active {
      transform: translateY(0);
      opacity: 1;
      visibility: visible;
    }
  }

  .mobile-menu-btn {
    display: block;
  }

  .search-box {
    display: none;
  }
}

@media (max-width: 768px) {
  .logo-text {
    font-size: 16px !important;
  }

  .logo-sub {
    display: none;
  }

  .coins-display span {
    display: none;
  }

  .user-menu .username {
    display: none;
  }
}
</style>
