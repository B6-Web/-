import request from '@/utils/request'

export const getResources = (params: any) => {
  return request({
    url: '/resources',
    method: 'get',
    params
  })
}

export const getResourceById = (id: string) => {
  return request({
    url: `/resources/${id}`,
    method: 'get'
  })
}

export const unlockResource = (id: string) => {
  return request({
    url: `/resources/${id}/unlock`,
    method: 'post'
  })
}

export const getDownloadUrl = (id: string, type: 'online' | 'pan') => {
  return request({
    url: `/resources/${id}/download`,
    method: 'post',
    data: { type }
  })
}

export const createResource = (data: any) => {
  return request({
    url: '/resources',
    method: 'post',
    data
  })
}

export const updateResource = (id: string, data: any) => {
  return request({
    url: `/resources/${id}`,
    method: 'put',
    data
  })
}

export const deleteResource = (id: string) => {
  return request({
    url: `/resources/${id}`,
    method: 'delete'
  })
}
