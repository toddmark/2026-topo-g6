'use strict';
import { ssoRequest } from '@/api/restful-api'

// 新增知识分类
const add = (data) => {
  return ssoRequest({
    url: '/api/v1/knowledge/tag',
    method: 'post',
    data
  })
}

// 编辑知识分类
const save = (data) => {
  return ssoRequest({
    url: '/api/v1/knowledge/tag',
    method: 'put',
    data
  })
}

// 查询分类树结构
const getTree = () => {
  return ssoRequest({
    url: '/api/v1/knowledge/tag/queryAll',
    method: 'get',
    params: {}
  })
}

// 查询节点信息
const getInfo = (id) => {
  return ssoRequest({
    url: '/api/v1/knowledge/tag/' + id,
    method: 'get',
  })
}

// 删除节点
const deleteNode = (data) => {
  return ssoRequest({
    url: '/api/v1/knowledge/tag',
    method: 'delete',
    data
  })
}

export default {
  add,
  save,
  getTree,
  getInfo,
  deleteNode,
}
