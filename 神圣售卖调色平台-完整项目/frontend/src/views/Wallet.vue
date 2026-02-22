<template>
  <div class="wallet-page">
    <div class="container">
      <!-- 金币概览 -->
      <div class="wallet-header">
        <div class="balance-card">
          <div class="balance-info">
            <h2>我的金币</h2>
            <div class="balance-amount">
              <el-icon><Coin /></el-icon>
              <span class="amount">{{ userStore.userCoins }}</span>
            </div>
            <p class="balance-hint">1元 = 100金币</p>
          </div>
          <div class="balance-actions">
            <el-button type="primary" size="large" @click="showRecharge = true">
              <el-icon><Plus /></el-icon>
              充值
            </el-button>
            <el-button size="large" @click="showWithdraw = true">
              <el-icon><Minus /></el-icon>
              提现
            </el-button>
          </div>
        </div>

        <div class="stats-cards">
          <div class="stat-card">
            <el-icon><TrendCharts /></el-icon>
            <div class="stat-info">
              <span class="stat-label">累计充值</span>
              <span class="stat-value">¥{{ stats.totalRecharge }}</span>
            </div>
          </div>
          <div class="stat-card">
            <el-icon><Money /></el-icon>
            <div class="stat-info">
              <span class="stat-label">累计提现</span>
              <span class="stat-value">¥{{ stats.totalWithdraw }}</span>
            </div>
          </div>
          <div class="stat-card">
            <el-icon><Download /></el-icon>
            <div class="stat-info">
              <span class="stat-label">解锁资源</span>
              <span class="stat-value">{{ stats.unlockCount }}个</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 充值弹窗 -->
      <el-dialog
        v-model="showRecharge"
        title="充值金币"
        width="500px"
        class="recharge-dialog"
      >
        <div class="recharge-content">
          <p class="recharge-tip">选择充值金额，1元 = 100金币</p>
          <div class="amount-options">
            <div
              v-for="opt in rechargeOptions"
              :key="opt.amount"
              class="amount-option"
              :class="{ active: rechargeAmount === opt.amount }"
              @click="rechargeAmount = opt.amount"
            >
              <span class="amount-yuan">¥{{ opt.amount }}</span>
              <span class="amount-coins">{{ opt.coins }}金币</span>
              <span v-if="opt.bonus" class="amount-bonus">送{{ opt.bonus }}</span>
            </div>
          </div>
          <div class="custom-amount">
            <span>自定义金额：</span>
            <el-input-number v-model="rechargeAmount" :min="1" :max="1000" />
            <span>元</span>
          </div>

          <div v-if="qrCode" class="qr-section">
            <p class="qr-title">请扫码支付 ¥{{ rechargeAmount }}</p>
            <img :src="qrCode" alt="支付二维码" class="qr-image" />
            <p class="qr-hint">支付完成后请上传支付凭证</p>
            <el-upload
              class="upload-proof"
              action="/api/upload"
              :show-file-list="false"
              :on-success="handleProofUploaded"
            >
              <el-button type="primary">上传支付凭证</el-button>
            </el-upload>
          </div>
        </div>
        <template #footer>
          <el-button @click="showRecharge = false">取消</el-button>
          <el-button type="primary" :loading="rechargeLoading" @click="handleRecharge">
            生成支付码
          </el-button>
        </template>
      </el-dialog>

      <!-- 提现弹窗 -->
      <el-dialog
        v-model="showWithdraw"
        title="申请提现"
        width="500px"
      >
        <el-form :model="withdrawForm" :rules="withdrawRules" ref="withdrawFormRef">
          <el-form-item label="提现方式" prop="method">
            <el-radio-group v-model="withdrawForm.method">
              <el-radio label="alipay">支付宝</el-radio>
              <el-radio label="wechat">微信</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="账号" prop="account">
            <el-input v-model="withdrawForm.account" placeholder="请输入账号" />
          </el-form-item>
          <el-form-item label="真实姓名" prop="realName">
            <el-input v-model="withdrawForm.realName" placeholder="请输入真实姓名" />
          </el-form-item>
          <el-form-item label="提现金额" prop="amount">
            <el-input-number v-model="withdrawForm.amount" :min="10" :max="1000" />
            <span class="input-hint">元 (最低10元)</span>
          </el-form-item>
          <el-form-item>
            <div class="withdraw-info">
              <p>预计扣除金币：{{ withdrawCoins }}</p>
              <p>平台手续费：¥{{ platformFee }}</p>
              <p>实际到账：¥{{ actualAmount }}</p>
            </div>
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="showWithdraw = false">取消</el-button>
          <el-button type="primary" :loading="withdrawLoading" @click="handleWithdraw">
            申请提现
          </el-button>
        </template>
      </el-dialog>

      <!-- 交易记录 -->
      <div class="transaction-section">
        <h3>交易记录</h3>
        <el-tabs v-model="activeTab">
          <el-tab-pane label="全部" name="all"></el-tab-pane>
          <el-tab-pane label="充值" name="recharge"></el-tab-pane>
          <el-tab-pane label="消费" name="unlock"></el-tab-pane>
          <el-tab-pane label="提现" name="withdraw"></el-tab-pane>
        </el-tabs>

        <el-table :data="transactions" v-loading="loading">
          <el-table-column prop="createdAt" label="时间" width="180">
            <template #default="{ row }">
              {{ formatDate(row.createdAt) }}
            </template>
          </el-table-column>
          <el-table-column prop="type" label="类型" width="120">
            <template #default="{ row }">
              <el-tag :type="getTypeType(row.type)">
                {{ getTypeLabel(row.type) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="amount" label="金额/金币" width="150">
            <template #default="{ row }">
              <span :class="{ 'text-success': row.type === 'income', 'text-danger': row.type === 'expense' }">
                {{ row.type === 'income' ? '+' : '-' }}{{ row.amount }}
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="balance" label="余额" width="120">
            <template #default="{ row }">
              {{ row.balance }}
            </template>
          </el-table-column>
          <el-table-column prop="reason" label="说明"></el-table-column>
        </el-table>

        <el-pagination
          v-model:current-page="page"
          :page-size="20"
          :total="total"
          layout="prev, pager, next"
          @current-change="fetchTransactions"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useUserStore } from '@/stores/user'
import { getRechargeQRCode, applyWithdrawal, getOrders } from '@/api/orders'
import { ElMessage } from 'element-plus'
import dayjs from 'dayjs'

const userStore = useUserStore()

// 统计数据
const stats = ref({
  totalRecharge: 0,
  totalWithdraw: 0,
  unlockCount: 0
})

// 充值相关
const showRecharge = ref(false)
const rechargeAmount = ref(10)
const rechargeLoading = ref(false)
const qrCode = ref('')
const currentOrderNo = ref('')

const rechargeOptions = [
  { amount: 10, coins: 1000, bonus: 0 },
  { amount: 30, coins: 3000, bonus: 100 },
  { amount: 50, coins: 5000, bonus: 300 },
  { amount: 100, coins: 10000, bonus: 800 },
  { amount: 200, coins: 20000, bonus: 2000 }
]

// 提现相关
const showWithdraw = ref(false)
const withdrawLoading = ref(false)
const withdrawFormRef = ref()
const withdrawForm = ref({
  method: 'alipay',
  account: '',
  realName: '',
  amount: 10
})

const withdrawRules = {
  method: [{ required: true, message: '请选择提现方式' }],
  account: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  realName: [{ required: true, message: '请输入真实姓名', trigger: 'blur' }],
  amount: [{ required: true, message: '请输入提现金额' }]
}

const platformFee = 0.5
const withdrawCoins = computed(() => withdrawForm.value.amount * 100)
const actualAmount = computed(() => withdrawForm.value.amount - platformFee)

// 交易记录
const activeTab = ref('all')
const loading = ref(false)
const transactions = ref([])
const page = ref(1)
const total = ref(0)

const formatDate = (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm')

const getTypeLabel = (type: string) => {
  const map: any = { recharge: '充值', unlock: '解锁', withdraw: '提现', task: '任务', income: '收入', expense: '支出' }
  return map[type] || type
}

const getTypeType = (type: string) => {
  if (type === 'income' || type === 'recharge') return 'success'
  if (type === 'expense' || type === 'unlock') return 'danger'
  if (type === 'withdraw') return 'warning'
  return 'info'
}

const handleRecharge = async () => {
  try {
    rechargeLoading.value = true
    const res = await getRechargeQRCode(rechargeAmount.value)
    if (res.success) {
      qrCode.value = res.data.qrCode
      currentOrderNo.value = res.data.orderNo
      ElMessage.success('请扫码支付')
    }
  } catch (error) {
    console.error(error)
  } finally {
    rechargeLoading.value = false
  }
}

const handleProofUploaded = (response: any) => {
  // 提交支付凭证
  ElMessage.success('凭证上传成功，等待审核')
  showRecharge.value = false
  qrCode.value = ''
}

const handleWithdraw = async () => {
  await withdrawFormRef.value.validate()
  try {
    withdrawLoading.value = true
    const res = await applyWithdrawal(withdrawForm.value)
    if (res.success) {
      ElMessage.success('提现申请已提交')
      showWithdraw.value = false
      userStore.updateCoins(userStore.userCoins - withdrawCoins.value)
    }
  } catch (error) {
    console.error(error)
  } finally {
    withdrawLoading.value = false
  }
}

const fetchTransactions = async () => {
  loading.value = true
  try {
    const res = await getOrders({ 
      type: activeTab.value === 'all' ? undefined : activeTab.value,
      page: page.value 
    })
    if (res.success) {
      transactions.value = res.data.list
      total.value = res.data.pagination.total
    }
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

watch(activeTab, () => {
  page.value = 1
  fetchTransactions()
})

fetchTransactions()
</script>

<style lang="scss" scoped>
.wallet-page {
  padding: 40px 0;
  min-height: calc(100vh - 70px);
}

.wallet-header {
  margin-bottom: 40px;
}

.balance-card {
  background: var(--gradient-primary);
  border-radius: 20px;
  padding: 40px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;

  .balance-info {
    color: white;

    h2 {
      font-size: 18px;
      margin-bottom: 16px;
      opacity: 0.9;
    }

    .balance-amount {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 8px;

      .el-icon {
        font-size: 40px;
      }

      .amount {
        font-size: 48px;
        font-weight: 800;
      }
    }

    .balance-hint {
      opacity: 0.8;
      font-size: 14px;
    }
  }

  .balance-actions {
    display: flex;
    gap: 16px;

    .el-button {
      padding: 16px 32px;
      font-size: 16px;
      border-radius: 12px;

      &:first-child {
        background: white;
        color: var(--primary-color);
        border: none;
      }

      &:last-child {
        background: rgba(255, 255, 255, 0.2);
        color: white;
        border: 1px solid rgba(255, 255, 255, 0.3);
      }
    }
  }
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;

  .stat-card {
    background: var(--bg-card);
    border: 1px solid var(--border-color);
    border-radius: 12px;
    padding: 24px;
    display: flex;
    align-items: center;
    gap: 16px;

    .el-icon {
      font-size: 32px;
      color: var(--primary-color);
      padding: 12px;
      background: rgba(139, 92, 246, 0.1);
      border-radius: 12px;
    }

    .stat-info {
      display: flex;
      flex-direction: column;
      gap: 4px;

      .stat-label {
        font-size: 14px;
        color: var(--text-secondary);
      }

      .stat-value {
        font-size: 20px;
        font-weight: 700;
        color: var(--text-primary);
      }
    }
  }
}

.recharge-content {
  .recharge-tip {
    color: var(--text-secondary);
    margin-bottom: 20px;
  }

  .amount-options {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
    margin-bottom: 20px;

    .amount-option {
      border: 2px solid var(--border-color);
      border-radius: 12px;
      padding: 16px;
      text-align: center;
      cursor: pointer;
      transition: all 0.3s ease;
      position: relative;

      &:hover,
      &.active {
        border-color: var(--primary-color);
        background: rgba(139, 92, 246, 0.1);
      }

      .amount-yuan {
        display: block;
        font-size: 24px;
        font-weight: 700;
        color: var(--text-primary);
        margin-bottom: 4px;
      }

      .amount-coins {
        display: block;
        font-size: 14px;
        color: var(--gold-color);
      }

      .amount-bonus {
        position: absolute;
        top: -8px;
        right: -8px;
        background: var(--secondary-color);
        color: white;
        padding: 2px 8px;
        border-radius: 10px;
        font-size: 12px;
      }
    }
  }

  .custom-amount {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 20px;

    span {
      color: var(--text-secondary);
    }
  }

  .qr-section {
    text-align: center;
    padding: 20px;
    background: var(--bg-hover);
    border-radius: 12px;

    .qr-title {
      font-size: 16px;
      margin-bottom: 16px;
      color: var(--text-primary);
    }

    .qr-image {
      width: 200px;
      height: 200px;
      margin-bottom: 16px;
      border-radius: 8px;
    }

    .qr-hint {
      color: var(--text-secondary);
      margin-bottom: 12px;
    }
  }
}

.withdraw-info {
  background: var(--bg-hover);
  padding: 16px;
  border-radius: 8px;

  p {
    margin: 8px 0;
    color: var(--text-secondary);

    &:last-child {
      color: var(--primary-light);
      font-weight: 600;
      font-size: 16px;
    }
  }
}

.transaction-section {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 24px;

  h3 {
    margin-bottom: 20px;
    font-size: 18px;
  }

  .text-success {
    color: var(--success-color);
  }

  .text-danger {
    color: var(--danger-color);
  }
}

@media (max-width: 768px) {
  .balance-card {
    flex-direction: column;
    text-align: center;
    gap: 24px;
  }

  .stats-cards {
    grid-template-columns: 1fr;
  }

  .amount-options {
    grid-template-columns: repeat(2, 1fr) !important;
  }
}
</style>
