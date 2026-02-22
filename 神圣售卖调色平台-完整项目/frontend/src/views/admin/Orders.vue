<template>
  <div class="admin-orders">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>充值审核</span>
          <el-radio-group v-model="filterStatus" size="small">
            <el-radio-button label="pending">待审核</el-radio-button>
            <el-radio-button label="completed">已通过</el-radio-button>
            <el-radio-button label="cancelled">已拒绝</el-radio-button>
          </el-radio-group>
        </div>
      </template>

      <el-table :data="orders" v-loading="loading">
        <el-table-column prop="orderNo" label="订单号" width="180"></el-table-column>
        <el-table-column label="用户" width="150">
          <template #default="{ row }">
            <div class="user-cell">
              <img :src="row.user?.avatar" class="user-avatar" />
              <span>{{ row.user?.nickname }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="amount" label="充值金额" width="120">
          <template #default="{ row }">
            <span class="amount">¥{{ row.amount }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="coins" label="金币数量" width="120">
          <template #default="{ row }">
            <span class="coins">{{ row.coins }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="提交时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="支付凭证" width="120">
          <template #default="{ row }">
            <el-image 
              v-if="row.payment?.proofImage"
              :src="row.payment.proofImage" 
              :preview-src-list="[row.payment.proofImage]"
              style="width: 60px; height: 60px; cursor: pointer;"
              fit="cover"
            />
            <span v-else class="no-proof">未上传</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <template v-if="row.status === 'pending' || row.status === 'paid'">
              <el-button type="success" size="small" @click="handleApprove(row)">
                通过
              </el-button>
              <el-button type="danger" size="small" @click="handleReject(row)">
                拒绝
              </el-button>
            </template>
            <el-tag v-else :type="row.status === 'completed' ? 'success' : 'danger'">
              {{ row.status === 'completed' ? '已通过' : '已拒绝' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="page"
        :page-size="20"
        :total="total"
        layout="prev, pager, next"
        @current-change="fetchOrders"
        class="pagination"
      />
    </el-card>

    <!-- 审核弹窗 -->
    <el-dialog v-model="dialogVisible" title="审核确认" width="400px">
      <p>确定要{{ actionType === 'approve' ? '通过' : '拒绝' }}此订单吗？</p>
      <el-input
        v-model="remark"
        type="textarea"
        placeholder="请输入审核备注(可选)"
        rows="3"
        style="margin-top: 16px;"
      />
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button :type="actionType === 'approve' ? 'success' : 'danger'" @click="confirmAction">
          确认
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import axios from 'axios'
import { ElMessage } from 'element-plus'
import dayjs from 'dayjs'

const loading = ref(false)
const orders = ref([])
const page = ref(1)
const total = ref(0)
const filterStatus = ref('pending')

const dialogVisible = ref(false)
const actionType = ref('approve')
const currentOrder = ref<any>({})
const remark = ref('')

const formatDate = (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm')

const fetchOrders = async () => {
  loading.value = true
  try {
    const res = await axios.get('/api/payment/admin/orders', {
      params: {
        type: 'recharge',
        status: filterStatus.value,
        page: page.value
      }
    })
    if (res.data.success) {
      orders.value = res.data.data.list
      total.value = res.data.data.pagination.total
    }
  } catch (error) {
    console.error(error)
    ElMessage.error('获取订单失败')
  } finally {
    loading.value = false
  }
}

const handleApprove = (row: any) => {
  actionType.value = 'approve'
  currentOrder.value = row
  remark.value = ''
  dialogVisible.value = true
}

const handleReject = (row: any) => {
  actionType.value = 'reject'
  currentOrder.value = row
  remark.value = ''
  dialogVisible.value = true
}

const confirmAction = async () => {
  try {
    const res = await axios.post(`/api/payment/${currentOrder.value.orderNo}/verify`, {
      approved: actionType.value === 'approve',
      remark: remark.value
    })

    if (res.data.success) {
      ElMessage.success(actionType.value === 'approve' ? '已通过' : '已拒绝')
      dialogVisible.value = false
      fetchOrders()
    }
  } catch (error) {
    console.error(error)
    ElMessage.error('操作失败')
  }
}

watch(filterStatus, () => {
  page.value = 1
  fetchOrders()
})

onMounted(fetchOrders)
</script>

<style lang="scss" scoped>
.admin-orders {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .user-cell {
    display: flex;
    align-items: center;
    gap: 8px;

    .user-avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
    }
  }

  .amount {
    color: var(--success-color);
    font-weight: 600;
  }

  .coins {
    color: var(--gold-color);
    font-weight: 600;
  }

  .no-proof {
    color: var(--text-muted);
  }

  .pagination {
    margin-top: 20px;
    justify-content: flex-end;
  }
}
</style>
