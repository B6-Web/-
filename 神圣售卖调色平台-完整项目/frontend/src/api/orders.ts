import request from '@/utils/request'

export const createOrder = (data: any) => {
  return request({
    url: '/orders',
    method: 'post',
    data
  })
}

export const getOrders = (params?: any) => {
  return request({
    url: '/orders',
    method: 'get',
    params
  })
}

export const getOrderById = (id: string) => {
  return request({
    url: `/orders/${id}`,
    method: 'get'
  })
}

export const submitPaymentProof = (id: string, data: any) => {
  return request({
    url: `/orders/${id}/payment`,
    method: 'post',
    data
  })
}

export const getRechargeQRCode = (amount: number) => {
  return request({
    url: '/payment/recharge',
    method: 'post',
    data: { amount }
  })
}

export const applyWithdrawal = (data: any) => {
  return request({
    url: '/withdrawals',
    method: 'post',
    data
  })
}

export const getWithdrawals = () => {
  return request({
    url: '/withdrawals',
    method: 'get'
  })
}
