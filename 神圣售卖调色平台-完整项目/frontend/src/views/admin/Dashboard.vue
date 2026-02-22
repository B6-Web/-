<template>
  <div class="admin-layout">
    <aside class="admin-sidebar">
      <div class="sidebar-header">
        <el-icon class="logo-icon"><Setting /></el-icon>
        <span>管理后台</span>
      </div>

      <el-menu
        :default-active="$route.path"
        router
        class="admin-menu"
        background-color="transparent"
        text-color="#a1a1aa"
        active-text-color="#8b5cf6"
      >
        <el-menu-item index="/admin">
          <el-icon><DataBoard /></el-icon>
          <span>数据概览</span>
        </el-menu-item>

        <el-menu-item index="/admin/users">
          <el-icon><User /></el-icon>
          <span>用户管理</span>
        </el-menu-item>

        <el-menu-item index="/admin/resources">
          <el-icon><Collection /></el-icon>
          <span>资源审核</span>
          <el-tag v-if="pendingResources > 0" type="danger" size="small" class="menu-badge">
            {{ pendingResources }}
          </el-tag>
        </el-menu-item>

        <el-menu-item index="/admin/orders">
          <el-icon><Money /></el-icon>
          <span>充值审核</span>
          <el-tag v-if="pendingOrders > 0" type="danger" size="small" class="menu-badge">
            {{ pendingOrders }}
          </el-tag>
        </el-menu-item>

        <el-menu-item index="/admin/withdrawals">
          <el-icon><Wallet /></el-icon>
          <span>提现审核</span>
          <el-tag v-if="pendingWithdrawals > 0" type="danger" size="small" class="menu-badge">
            {{ pendingWithdrawals }}
          </el-tag>
        </el-menu-item>

        <el-menu-item index="/admin/settings" v-if="userStore.isSuperAdmin">
          <el-icon><Tools /></el-icon>
          <span>系统设置</span>
        </el-menu-item>
      </el-menu>

      <div class="sidebar-footer">
        <el-button @click="$router.push('/')">
          <el-icon><Back /></el-icon>
          返回前台
        </el-button>
      </div>
    </aside>

    <main class="admin-main">
      <header class="admin-header">
        <h2>{{ $route.meta.title || '管理后台' }}</h2>
        <div class="header-actions">
          <el-badge :value="totalPending" class="notification-badge">
            <el-icon><Bell /></el-icon>
          </el-badge>
          <span class="admin-name">{{ userStore.userNickname }}</span>
        </div>
      </header>

      <div class="admin-content">
        <router-view />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

const pendingResources = ref(0)
const pendingOrders = ref(0)
const pendingWithdrawals = ref(0)

const totalPending = computed(() => pendingResources.value + pendingOrders.value + pendingWithdrawals.value)

onMounted(() => {
  // 获取待处理数量
  fetchPendingCounts()
})

const fetchPendingCounts = async () => {
  // 这里调用API获取待处理数量
}
</script>

<style lang="scss" scoped>
.admin-layout {
  display: flex;
  min-height: 100vh;
  background: var(--bg-dark);
}

.admin-sidebar {
  width: 250px;
  background: var(--bg-card);
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  position: fixed;
  height: 100vh;

  .sidebar-header {
    padding: 20px;
    display: flex;
    align-items: center;
    gap: 12px;
    border-bottom: 1px solid var(--border-color);

    .logo-icon {
      font-size: 28px;
      color: var(--primary-color);
    }

    span {
      font-size: 18px;
      font-weight: 700;
      color: var(--text-primary);
    }
  }

  .admin-menu {
    flex: 1;
    border-right: none;
    padding: 12px;

    :deep(.el-menu-item) {
      border-radius: 8px;
      margin-bottom: 4px;
      height: 48px;
      line-height: 48px;

      &:hover,
      &.is-active {
        background: rgba(139, 92, 246, 0.1);
      }

      .menu-badge {
        margin-left: auto;
      }
    }
  }

  .sidebar-footer {
    padding: 20px;
    border-top: 1px solid var(--border-color);

    .el-button {
      width: 100%;
    }
  }
}

.admin-main {
  flex: 1;
  margin-left: 250px;
  display: flex;
  flex-direction: column;
}

.admin-header {
  height: 60px;
  background: var(--bg-card);
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  position: sticky;
  top: 0;
  z-index: 100;

  h2 {
    font-size: 18px;
    font-weight: 600;
  }

  .header-actions {
    display: flex;
    align-items: center;
    gap: 20px;

    .notification-badge {
      font-size: 20px;
      cursor: pointer;
    }

    .admin-name {
      color: var(--text-secondary);
    }
  }
}

.admin-content {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
}

@media (max-width: 768px) {
  .admin-sidebar {
    width: 100%;
    position: fixed;
    bottom: 0;
    top: auto;
    height: auto;
    z-index: 1000;

    .sidebar-header,
    .sidebar-footer {
      display: none;
    }

    .admin-menu {
      display: flex;
      overflow-x: auto;
      padding: 8px;

      :deep(.el-menu-item) {
        flex-shrink: 0;
        margin-bottom: 0;
        margin-right: 8px;
      }
    }
  }

  .admin-main {
    margin-left: 0;
    margin-bottom: 60px;
  }
}
</style>
