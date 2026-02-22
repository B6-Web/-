import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { loginByQQ, getUserInfo, logout as logoutApi } from '@/api/auth'
import { ElMessage } from 'element-plus'

export const useUserStore = defineStore('user', () => {
  // State
  const token = ref<string>(localStorage.getItem('token') || '')
  const userInfo = ref<any>(JSON.parse(localStorage.getItem('userInfo') || '{}'))
  const isLoading = ref(false)

  // Getters
  const isLoggedIn = computed(() => !!token.value)
  const isAdmin = computed(() => userInfo.value?.role === 'admin' || userInfo.value?.role === 'superadmin')
  const isSuperAdmin = computed(() => userInfo.value?.role === 'superadmin')
  const userCoins = computed(() => userInfo.value?.coins || 0)
  const userAvatar = computed(() => userInfo.value?.avatar || '/default-avatar.png')
  const userNickname = computed(() => userInfo.value?.nickname || '未命名用户')

  // Actions
  const setToken = (newToken: string) => {
    token.value = newToken
    localStorage.setItem('token', newToken)
  }

  const setUserInfo = (info: any) => {
    userInfo.value = info
    localStorage.setItem('userInfo', JSON.stringify(info))
  }

  const login = async (code: string) => {
    try {
      isLoading.value = true
      const res = await loginByQQ(code)
      if (res.success) {
        setToken(res.data.token)
        setUserInfo(res.data.user)
        ElMessage.success('登录成功！')
        return true
      }
      return false
    } catch (error: any) {
      ElMessage.error(error.message || '登录失败')
      return false
    } finally {
      isLoading.value = false
    }
  }

  const fetchUserInfo = async () => {
    try {
      const res = await getUserInfo()
      if (res.success) {
        setUserInfo(res.data)
        return true
      }
      return false
    } catch (error) {
      console.error('获取用户信息失败:', error)
      return false
    }
  }

  const logout = async () => {
    try {
      await logoutApi()
    } finally {
      token.value = ''
      userInfo.value = {}
      localStorage.removeItem('token')
      localStorage.removeItem('userInfo')
      ElMessage.success('已退出登录')
      window.location.href = '/'
    }
  }

  const updateCoins = (coins: number) => {
    if (userInfo.value) {
      userInfo.value.coins = coins
      setUserInfo(userInfo.value)
    }
  }

  return {
    token,
    userInfo,
    isLoading,
    isLoggedIn,
    isAdmin,
    isSuperAdmin,
    userCoins,
    userAvatar,
    userNickname,
    login,
    logout,
    fetchUserInfo,
    updateCoins,
    setToken,
    setUserInfo
  }
})
