'use strict';
import {ssoRequest} from '@/api/restful-api'

// 查询知识列表
const queryList = (params) => {
  return ssoRequest({
    url: '/api/v1/knowledge/content/list',
    method: 'post',
    data: params
  })
}

// 搜索
const searchKnowledge = (data = {}) => {
  return ssoRequest({
    url: '/api/v1/knowledge/content/search',
    method: 'post',
    data
  })
}

// 新增知识
const add = (data) => {
  return ssoRequest({
    url: '/api/v1/knowledge/content',
    method: 'post',
    data
  })
}

// 查询知识详情
const detail = (id) => {
  return ssoRequest({
    url: '/api/v1/knowledge/content/' + id,
    method: 'get',
  })
}

// 编辑知识
const edit = (data) => {
  return ssoRequest({
    url: '/api/v1/knowledge/content',
    method: 'put',
    data
  })
}

const deleteItem = (data) => {
  return ssoRequest({
    url: '/api/v1/knowledge/content',
    method: 'delete',
    data
  })
}

export default {
  queryList,
  searchKnowledge,
  add,
  detail,
  edit,
  deleteItem,
}
