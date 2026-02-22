import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'Home',
      component: () => import('@/views/Home.vue'),
      meta: { title: '首页 - 神圣售卖调色平台' }
    },
    {
      path: '/login',
      name: 'Login',
      component: () => import('@/views/Login.vue'),
      meta: { title: '登录 - 神圣售卖调色平台', guest: true }
    },
    {
      path: '/register',
      name: 'Register',
      component: () => import('@/views/Register.vue'),
      meta: { title: '注册 - 神圣售卖调色平台', guest: true }
    },
    {
      path: '/resources',
      name: 'Resources',
      component: () => import('@/views/Resources.vue'),
      meta: { title: '资源大厅 - 神圣售卖调色平台' }
    },
    {
      path: '/resource/:id',
      name: 'ResourceDetail',
      component: () => import('@/views/ResourceDetail.vue'),
      meta: { title: '资源详情 - 神圣售卖调色平台' }
    },
    {
      path: '/tasks',
      name: 'Tasks',
      component: () => import('@/views/Tasks.vue'),
      meta: { title: '任务大厅 - 神圣售卖调色平台', requiresAuth: true }
    },
    {
      path: '/ranking',
      name: 'Ranking',
      component: () => import('@/views/Ranking.vue'),
      meta: { title: '排行榜 - 神圣售卖调色平台' }
    },
    {
      path: '/shop',
      name: 'Shop',
      component: () => import('@/views/Shop.vue'),
      meta: { title: '小商铺 - 神圣售卖调色平台' }
    },
    {
      path: '/profile',
      name: 'Profile',
      component: () => import('@/views/Profile.vue'),
      meta: { title: '个人中心 - 神圣售卖调色平台', requiresAuth: true }
    },
    {
      path: '/wallet',
      name: 'Wallet',
      component: () => import('@/views/Wallet.vue'),
      meta: { title: '我的钱包 - 神圣售卖调色平台', requiresAuth: true }
    },
    {
      path: '/admin',
      name: 'Admin',
      component: () => import('@/views/admin/Dashboard.vue'),
      meta: { title: '管理后台 - 神圣售卖调色平台', requiresAuth: true, requiresAdmin: true },
      children: [
        {
          path: 'users',
          name: 'AdminUsers',
          component: () => import('@/views/admin/Users.vue'),
          meta: { title: '用户管理' }
        },
        {
          path: 'resources',
          name: 'AdminResources',
          component: () => import('@/views/admin/Resources.vue'),
          meta: { title: '资源管理' }
        },
        {
          path: 'orders',
          name: 'AdminOrders',
          component: () => import('@/views/admin/Orders.vue'),
          meta: { title: '订单审核' }
        },
        {
          path: 'withdrawals',
          name: 'AdminWithdrawals',
          component: () => import('@/views/admin/Withdrawals.vue'),
          meta: { title: '提现审核' }
        },
        {
          path: 'settings',
          name: 'AdminSettings',
          component: () => import('@/views/admin/Settings.vue'),
          meta: { title: '系统设置' }
        }
      ]
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'NotFound',
      component: () => import('@/views/NotFound.vue')
    }
  ]
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()

  // 设置页面标题
  if (to.meta.title) {
    document.title = to.meta.title as string
  }

  // 检查是否需要登录
  if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    next('/login')
    return
  }

  // 检查是否需要管理员权限
  if (to.meta.requiresAdmin && !userStore.isAdmin) {
    next('/')
    return
  }

  // 已登录用户不能访问游客页面
  if (to.meta.guest && userStore.isLoggedIn) {
    next('/')
    return
  }

  next()
})

export default router
