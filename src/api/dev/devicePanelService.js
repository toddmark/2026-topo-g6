'use strict';
import { opsRequest } from '@/api/restful-api'

//分页
const page = (params) => {
  return opsRequest({
    url: 'api/v1/panel/info/page',
    method: 'post',
    data: params
  })
}

//删除
const deletePanel = (ids) => {
  return opsRequest({
    url: 'api/v1/panel/info/' + ids,
    method: 'delete'
  })
}
//复制
const copyPanel = (params) => {
  return opsRequest({
    url: 'api/v1/panel/info/copy',
    method: 'post',
    data: params
  })
}
//新增
const createPanel = (params) => {
  return opsRequest({
    url: 'api/v1/panel/info/create',
    method: 'post',
    data: params
  })
}
//编辑
const updatePanel = (params) => {
  return opsRequest({
    url: 'api/v1/panel/info/update',
    method: 'put',
    data: params
  })
}

const getPanel = (id) => {
  return opsRequest({
    url: 'api/v1/panel/info/' + id,
    method: 'get'
  })
}

const getPortData = (resourceId, ifIndex) => {
  return opsRequest({
    url: 'api/v1/panel/info/port/data/' + resourceId + '/' + ifIndex,
    method: 'get'
  })
}

export default {
  page,
  deletePanel,
  copyPanel,
  createPanel,
  updatePanel,
  getPanel,
  getPortData,
}
