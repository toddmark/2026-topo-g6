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


export default {
  page,
  deletePanel,
  createPanel,
  updatePanel,
  getPanel,
}
