import request from '@/utils/request'

export const loginByQQ = (code: string) => {
  return request({
    url: '/auth/qq/callback',
    method: 'post',
    data: { code }
  })
}

export const getUserInfo = () => {
  return request({
    url: '/auth/userinfo',
    method: 'get'
  })
}

export const logout = () => {
  return request({
    url: '/auth/logout',
    method: 'post'
  })
}

export const refreshToken = () => {
  return request({
    url: '/auth/refresh',
    method: 'post'
  })
}
