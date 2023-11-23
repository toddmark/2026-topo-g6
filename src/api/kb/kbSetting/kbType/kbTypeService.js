'use strict';
import { ssoRequest } from '@/api/restful-api'

// 新增知识分类
const addCategory = (data) => {
  return ssoRequest({
    url: '/api/v1/knowledge/category',
    method: 'post',
    data
  })
}

// 编辑知识分类
const saveCategory = (data) => {
  return ssoRequest({
    url: '/api/v1/knowledge/category',
    method: 'put',
    data
  })
}

// 查询分类树结构
const getCategoryTree = () => {
  return ssoRequest({
    url: '/api/v1/knowledge/category/tree',
    method: 'get',
    params: {}
  })
}

// 查询节点信息
const getCategoryInfo = (id) => {
  return ssoRequest({
    url: '/api/v1/knowledge/category/' + id,
    method: 'get',
  })
}

// 删除节点
const deleteCategory = (data) => {
  return ssoRequest({
    url: '/api/v1/knowledge/category',
    method: 'delete',
    data
  })
}

export default {
  addCategory,
  saveCategory,
  getCategoryTree,
  getCategoryInfo,
  deleteCategory,
}
