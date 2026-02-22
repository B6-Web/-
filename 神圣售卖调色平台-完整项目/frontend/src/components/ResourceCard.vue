<template>
  <div class="resource-card" @click="viewDetail">
    <div class="card-image">
      <img :src="resource.image || '/default-resource.jpg'" :alt="resource.title" />
      <div class="card-overlay">
        <div class="overlay-content">
          <el-button type="primary" size="small" @click.stop="handleUnlock">
            <el-icon><Unlock /></el-icon>
            解锁
          </el-button>
        </div>
      </div>
      <div class="card-tag" v-if="resource.tag">{{ resource.tag }}</div>
    </div>
    <div class="card-content">
      <h3 class="card-title">{{ resource.title }}</h3>
      <div class="card-meta">
        <div class="author">
          <img :src="resource.authorAvatar || '/default-avatar.png'" alt="author" />
          <span>{{ resource.author }}</span>
        </div>
        <div class="stats">
          <span class="coins">
            <el-icon><Coin /></el-icon>
            {{ resource.coins }}
          </span>
          <span class="downloads">
            <el-icon><Download /></el-icon>
            {{ formatNumber(resource.downloads) }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { unlockResource } from '@/api/resources'
import { ElMessage, ElMessageBox } from 'element-plus'

const props = defineProps<{
  resource: any
}>()

const router = useRouter()
const userStore = useUserStore()

const formatNumber = (num: number) => {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + 'w'
  }
  return num.toString()
}

const viewDetail = () => {
  router.push(`/resource/${props.resource.id}`)
}

const handleUnlock = async () => {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }

  try {
    await ElMessageBox.confirm(
      `确定要花费 ${props.resource.coins} 金币解锁此资源吗？`,
      '确认解锁',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    const res = await unlockResource(props.resource.id)
    if (res.success) {
      ElMessage.success('解锁成功！')
      userStore.updateCoins(res.data.remainingCoins)
      router.push(`/resource/${props.resource.id}`)
    }
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '解锁失败')
    }
  }
}
</script>

<style lang="scss" scoped>
.resource-card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-5px);
    border-color: var(--primary-color);
    box-shadow: 0 10px 40px rgba(139, 92, 246, 0.2);

    .card-overlay {
      opacity: 1;
    }

    .card-image img {
      transform: scale(1.05);
    }
  }

  .card-image {
    position: relative;
    height: 160px;
    overflow: hidden;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.3s ease;
    }

    .card-overlay {
      position: absolute;
      inset: 0;
      background: rgba(0, 0, 0, 0.6);
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      transition: opacity 0.3s ease;
    }

    .card-tag {
      position: absolute;
      top: 8px;
      right: 8px;
      background: var(--gradient-primary);
      color: white;
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: 600;
    }
  }

  .card-content {
    padding: 16px;

    .card-title {
      font-size: 14px;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 12px;
      line-height: 1.4;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      height: 40px;
    }

    .card-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .author {
        display: flex;
        align-items: center;
        gap: 6px;

        img {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          border: 1px solid var(--border-color);
        }

        span {
          font-size: 12px;
          color: var(--text-secondary);
        }
      }

      .stats {
        display: flex;
        gap: 12px;
        font-size: 12px;
        color: var(--text-muted);

        span {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .coins {
          color: var(--gold-color);
        }
      }
    }
  }
}
</style>
