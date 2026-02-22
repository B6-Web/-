<template>
  <div class="home-page">
    <!-- Hero Section -->
    <section class="hero">
      <div class="hero-bg">
        <div class="gradient-orb orb-1"></div>
        <div class="gradient-orb orb-2"></div>
        <div class="gradient-orb orb-3"></div>
      </div>
      <div class="hero-content">
        <h1 class="hero-title">
          <span class="gradient-text">神圣售卖调色平台</span>
          <span class="subtitle">永久后期AE大佬</span>
        </h1>
        <p class="hero-desc">
          专业的影视后期资源分享平台，提供高质量AE工程、调色预设、特效素材
          <br />支持金币兑换，免费获取海量优质资源
        </p>
        <div class="hero-stats">
          <div class="stat-item">
            <el-icon><VideoCamera /></el-icon>
            <span class="stat-num">{{ stats.resources }}+</span>
            <span class="stat-label">精品资源</span>
          </div>
          <div class="stat-item">
            <el-icon><User /></el-icon>
            <span class="stat-num">{{ stats.users }}+</span>
            <span class="stat-label">活跃用户</span>
          </div>
          <div class="stat-item">
            <el-icon><Download /></el-icon>
            <span class="stat-num">{{ stats.downloads }}+</span>
            <span class="stat-label">资源下载</span>
          </div>
        </div>
        <div class="hero-actions">
          <el-button type="primary" size="large" class="btn-explore" @click="$router.push('/resources')">
            <el-icon><Compass /></el-icon>
            探索资源
          </el-button>
          <el-button size="large" class="btn-tasks" @click="$router.push('/tasks')">
            <el-icon><List /></el-icon>
            任务大厅
          </el-button>
        </div>
      </div>
      <div class="scroll-indicator">
        <el-icon><ArrowDown /></el-icon>
      </div>
    </section>

    <!-- 公告栏 -->
    <section class="announcement">
      <div class="container">
        <div class="announcement-card">
          <div class="announcement-header">
            <el-icon><Bell /></el-icon>
            <span>平台公告</span>
          </div>
          <div class="announcement-content">
            <p>🎉 新人福利：注册即送100金币！每日签到可领取10-50金币</p>
            <p>💡 通过任务大厅完成任务可获得大量金币奖励</p>
            <p>🔥 邀请好友注册，双方各得50金币</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 资源分类 -->
    <section class="categories">
      <div class="container">
        <h2 class="section-title">
          <el-icon><Grid /></el-icon>
          资源分类
        </h2>
        <div class="category-grid">
          <div 
            v-for="cat in categories" 
            :key="cat.id" 
            class="category-card"
            @click="$router.push(`/resources?category=${cat.id}`)"
          >
            <div class="category-icon" :style="{ background: cat.gradient }">
              <el-icon>
                <component :is="cat.icon" />
              </el-icon>
            </div>
            <h3>{{ cat.name }}</h3>
            <p>{{ cat.count }}个资源</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 热门资源 -->
    <section class="hot-resources">
      <div class="container">
        <h2 class="section-title">
          <el-icon><Fire /></el-icon>
          热门资源
        </h2>
        <div class="resource-grid">
          <ResourceCard 
            v-for="resource in hotResources" 
            :key="resource.id"
            :resource="resource"
          />
        </div>
        <div class="view-more">
          <el-button type="primary" plain @click="$router.push('/resources')">
            查看更多
            <el-icon><ArrowRight /></el-icon>
          </el-button>
        </div>
      </div>
    </section>

    <!-- 最新文章/教程 -->
    <section class="articles">
      <div class="container">
        <h2 class="section-title">
          <el-icon><Document /></el-icon>
          最新教程
        </h2>
        <div class="article-list">
          <div 
            v-for="article in articles" 
            :key="article.id"
            class="article-card"
            @click="viewArticle(article)"
          >
            <div class="article-image">
              <img :src="article.cover" :alt="article.title" />
              <div class="article-tag">{{ article.tag }}</div>
            </div>
            <div class="article-info">
              <h3>{{ article.title }}</h3>
              <p>{{ article.summary }}</p>
              <div class="article-meta">
                <span><el-icon><View /></el-icon>{{ article.views }}</span>
                <span><el-icon><Timer /></el-icon>{{ article.date }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 任务大厅入口 -->
    <section class="tasks-cta">
      <div class="container">
        <div class="tasks-card">
          <div class="tasks-content">
            <h2>任务大厅</h2>
            <p>完成任务赚取金币，兑换海量资源</p>
            <div class="task-types">
              <div class="task-type">
                <el-icon><CircleCheck /></el-icon>
                <span>每日签到</span>
              </div>
              <div class="task-type">
                <el-icon><Share /></el-icon>
                <span>邀请好友</span>
              </div>
              <div class="task-type">
                <el-icon><Upload /></el-icon>
                <span>发布资源</span>
              </div>
              <div class="task-type">
                <el-icon><Star /></el-icon>
                <span>优质评价</span>
              </div>
            </div>
            <el-button type="primary" size="large" @click="$router.push('/tasks')">
              去完成任务
            </el-button>
          </div>
          <div class="tasks-image">
            <div class="floating-coins">
              <div class="coin" v-for="n in 6" :key="n">💰</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import ResourceCard from '@/components/ResourceCard.vue'
import { getResources } from '@/api/resources'
import { ElMessage } from 'element-plus'

const router = useRouter()

const stats = ref({
  resources: 12580,
  users: 5680,
  downloads: 45620
})

const categories = ref([
  { id: 'ae', name: 'AE工程', icon: 'VideoCamera', count: 3250, gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
  { id: 'color', name: '调色预设', icon: 'MagicStick', count: 1860, gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' },
  { id: 'effect', name: '特效素材', icon: 'StarFilled', count: 2100, gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' },
  { id: 'transition', name: '转场效果', icon: 'Switch', count: 980, gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' },
  { id: 'overlay', name: '叠加层', icon: 'Layer', count: 1540, gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)' },
  { id: 'tutorial', name: '学习教程', icon: 'Reading', count: 890, gradient: 'linear-gradient(135deg, #30cfd0 0%, #330867 100%)' }
])

const hotResources = ref([])
const articles = ref([
  {
    id: 1,
    title: '0基础入门影视后期：PR+AE快速入门',
    summary: '助你开启变现新旅程，限时招募99人，学成可参与内部接单',
    cover: '/images/tutorial-1.jpg',
    tag: '置顶',
    views: '4.6w',
    date: '2025-01-14'
  },
  {
    id: 2,
    title: 'SVFI超分补帧软件使用教程',
    summary: '专业版本+社区版本，远程控制教你如何设置参数',
    cover: '/images/tutorial-2.jpg',
    tag: '热门',
    views: '2.0w',
    date: '2025-06-01'
  },
  {
    id: 3,
    title: '调色技巧：如何打造电影级色彩',
    summary: '从色彩理论到实战案例，教你调出大片质感',
    cover: '/images/tutorial-3.jpg',
    tag: '教程',
    views: '1.2w',
    date: '2025-02-10'
  }
])

const fetchHotResources = async () => {
  try {
    const res = await getResources({ hot: true, limit: 8 })
    if (res.success) {
      hotResources.value = res.data
    }
  } catch (error) {
    console.error('获取热门资源失败:', error)
    // 使用模拟数据
    hotResources.value = [
      { id: 1, title: '地缚少年花子君2/oped 1-2/片段素材/超分补帧', image: '/images/resource-1.jpg', coins: 50, downloads: 1156, author: '动漫素材' },
      { id: 2, title: '1月新番《小神八不可怕》/佐藤神八/超分补帧', image: '/images/resource-2.jpg', coins: 80, downloads: 2066, author: 'MULI动漫素材' },
      { id: 3, title: '约会大作战 诱宵美九 超分/120fps 补帧', image: '/images/resource-3.jpg', coins: 60, downloads: 521, author: '萨斯给给' },
      { id: 4, title: 'NV高质量工程/可不可以/第57次发送/碎碎念', image: '/images/resource-4.jpg', coins: 100, downloads: 5236, author: '小白剪辑资源' }
    ]
  }
}

const viewArticle = (article: any) => {
  ElMessage.info('查看文章详情: ' + article.title)
}

onMounted(() => {
  fetchHotResources()
})
</script>

<style lang="scss" scoped>
.home-page {
  overflow-x: hidden;
}

.hero {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;

  .hero-bg {
    position: absolute;
    inset: 0;
    z-index: 0;

    .gradient-orb {
      position: absolute;
      border-radius: 50%;
      filter: blur(80px);
      opacity: 0.6;
      animation: float 20s infinite ease-in-out;

      &.orb-1 {
        width: 600px;
        height: 600px;
        background: var(--primary-color);
        top: -200px;
        left: -200px;
        animation-delay: 0s;
      }

      &.orb-2 {
        width: 500px;
        height: 500px;
        background: var(--secondary-color);
        bottom: -150px;
        right: -150px;
        animation-delay: -5s;
      }

      &.orb-3 {
        width: 400px;
        height: 400px;
        background: var(--gold-color);
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        animation-delay: -10s;
      }
    }
  }

  .hero-content {
    position: relative;
    z-index: 1;
    text-align: center;
    max-width: 900px;
    padding: 0 20px;

    .hero-title {
      font-size: 56px;
      font-weight: 800;
      margin-bottom: 20px;
      line-height: 1.2;

      .gradient-text {
        display: block;
        background: var(--gradient-primary);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }

      .subtitle {
        display: block;
        font-size: 32px;
        color: var(--text-secondary);
        margin-top: 10px;
        font-weight: 600;
      }
    }

    .hero-desc {
      font-size: 18px;
      color: var(--text-secondary);
      margin-bottom: 40px;
      line-height: 1.8;
    }

    .hero-stats {
      display: flex;
      justify-content: center;
      gap: 60px;
      margin-bottom: 40px;

      .stat-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;

        .el-icon {
          font-size: 28px;
          color: var(--primary-light);
        }

        .stat-num {
          font-size: 36px;
          font-weight: 800;
          color: var(--text-primary);
        }

        .stat-label {
          font-size: 14px;
          color: var(--text-muted);
        }
      }
    }

    .hero-actions {
      display: flex;
      justify-content: center;
      gap: 20px;

      .btn-explore {
        background: var(--gradient-primary);
        border: none;
        padding: 16px 40px;
        font-size: 18px;
        border-radius: 30px;

        &:hover {
          transform: translateY(-3px);
          box-shadow: 0 10px 30px rgba(139, 92, 246, 0.4);
        }
      }

      .btn-tasks {
        background: transparent;
        border: 2px solid var(--border-color);
        color: var(--text-primary);
        padding: 16px 40px;
        font-size: 18px;
        border-radius: 30px;

        &:hover {
          border-color: var(--primary-color);
          color: var(--primary-light);
        }
      }
    }
  }

  .scroll-indicator {
    position: absolute;
    bottom: 40px;
    left: 50%;
    transform: translateX(-50%);
    animation: bounce 2s infinite;

    .el-icon {
      font-size: 32px;
      color: var(--text-muted);
    }
  }
}

@keyframes float {
  0%, 100% { transform: translate(0, 0) scale(1); }
  33% { transform: translate(30px, -30px) scale(1.1); }
  66% { transform: translate(-20px, 20px) scale(0.9); }
}

@keyframes bounce {
  0%, 100% { transform: translateX(-50%) translateY(0); }
  50% { transform: translateX(-50%) translateY(-10px); }
}

.announcement {
  padding: 40px 0;

  .announcement-card {
    background: var(--bg-card);
    border: 1px solid var(--border-color);
    border-radius: 12px;
    padding: 24px;
    display: flex;
    gap: 24px;
    align-items: flex-start;

    .announcement-header {
      display: flex;
      align-items: center;
      gap: 8px;
      color: var(--gold-color);
      font-weight: 600;
      white-space: nowrap;

      .el-icon {
        font-size: 20px;
      }
    }

    .announcement-content {
      flex: 1;

      p {
        margin: 8px 0;
        color: var(--text-secondary);
        font-size: 14px;
      }
    }
  }
}

.section-title {
  font-size: 28px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 30px;
  color: var(--text-primary);

  .el-icon {
    color: var(--primary-color);
    font-size: 32px;
  }
}

.categories {
  padding: 60px 0;

  .category-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 24px;

    .category-card {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: 16px;
      padding: 30px;
      text-align: center;
      cursor: pointer;
      transition: all 0.3s ease;

      &:hover {
        transform: translateY(-5px);
        border-color: var(--primary-color);
        box-shadow: 0 10px 40px rgba(139, 92, 246, 0.2);

        .category-icon {
          transform: scale(1.1) rotate(5deg);
        }
      }

      .category-icon {
        width: 70px;
        height: 70px;
        border-radius: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto 16px;
        transition: all 0.3s ease;

        .el-icon {
          font-size: 32px;
          color: white;
        }
      }

      h3 {
        font-size: 18px;
        margin-bottom: 8px;
        color: var(--text-primary);
      }

      p {
        font-size: 14px;
        color: var(--text-muted);
      }
    }
  }
}

.hot-resources {
  padding: 60px 0;
  background: var(--bg-hover);

  .resource-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 24px;
    margin-bottom: 40px;
  }

  .view-more {
    text-align: center;
  }
}

.articles {
  padding: 60px 0;

  .article-list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
    gap: 24px;

    .article-card {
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

        .article-image img {
          transform: scale(1.05);
        }
      }

      .article-image {
        position: relative;
        height: 180px;
        overflow: hidden;

        img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.3s ease;
        }

        .article-tag {
          position: absolute;
          top: 12px;
          left: 12px;
          background: var(--gradient-primary);
          color: white;
          padding: 4px 12px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: 600;
        }
      }

      .article-info {
        padding: 20px;

        h3 {
          font-size: 16px;
          margin-bottom: 10px;
          color: var(--text-primary);
          line-height: 1.4;
        }

        p {
          font-size: 14px;
          color: var(--text-secondary);
          margin-bottom: 16px;
          line-height: 1.6;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .article-meta {
          display: flex;
          gap: 20px;
          font-size: 13px;
          color: var(--text-muted);

          span {
            display: flex;
            align-items: center;
            gap: 4px;
          }
        }
      }
    }
  }
}

.tasks-cta {
  padding: 60px 0;

  .tasks-card {
    background: var(--bg-card);
    border: 1px solid var(--border-color);
    border-radius: 24px;
    padding: 60px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    position: relative;
    overflow: hidden;

    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: var(--gradient-primary);
      opacity: 0.05;
    }

    .tasks-content {
      position: relative;
      z-index: 1;
      max-width: 500px;

      h2 {
        font-size: 36px;
        margin-bottom: 16px;
        background: var(--gradient-primary);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }

      p {
        font-size: 18px;
        color: var(--text-secondary);
        margin-bottom: 30px;
      }

      .task-types {
        display: flex;
        flex-wrap: wrap;
        gap: 16px;
        margin-bottom: 30px;

        .task-type {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 20px;
          background: var(--bg-hover);
          border-radius: 30px;
          color: var(--text-secondary);
          font-size: 14px;

          .el-icon {
            color: var(--primary-light);
          }
        }
      }
    }

    .tasks-image {
      position: relative;
      width: 300px;
      height: 300px;

      .floating-coins {
        position: absolute;
        inset: 0;

        .coin {
          position: absolute;
          font-size: 40px;
          animation: float-coin 3s infinite ease-in-out;

          &:nth-child(1) { top: 10%; left: 20%; animation-delay: 0s; }
          &:nth-child(2) { top: 30%; right: 10%; animation-delay: 0.5s; }
          &:nth-child(3) { top: 50%; left: 10%; animation-delay: 1s; }
          &:nth-child(4) { bottom: 20%; right: 20%; animation-delay: 1.5s; }
          &:nth-child(5) { bottom: 10%; left: 40%; animation-delay: 2s; }
          &:nth-child(6) { top: 20%; right: 30%; animation-delay: 2.5s; }
        }
      }
    }
  }
}

@keyframes float-coin {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  50% { transform: translateY(-20px) rotate(10deg); }
}

@media (max-width: 768px) {
  .hero {
    .hero-content {
      .hero-title {
        font-size: 36px;

        .subtitle {
          font-size: 20px;
        }
      }

      .hero-stats {
        flex-direction: column;
        gap: 20px;
      }

      .hero-actions {
        flex-direction: column;
        align-items: center;
      }
    }
  }

  .tasks-card {
    flex-direction: column;
    text-align: center;
    padding: 30px !important;

    .tasks-image {
      display: none;
    }
  }
}
</style>
