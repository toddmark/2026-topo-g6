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

const deletePersons = (idList) => {
  return ssoRequest({
    url: '/api/v1/sso/user',
    method: 'delete',
    data: idList
  })
}

const add = (data) => {
  return ssoRequest({
    url: '/api/v1/knowledge/content',
    method: 'post',
    data
  })
}

const save = (params) => {
  return ssoRequest({
    url: '/api/v1/sso/user',
    method: 'post',
    data: params
  })
}

const editPerson = (params) => {
  return ssoRequest({
    url: '/api/v1/sso/user',
    method: 'put',
    data: params
  })
}

const getPersonById = (id) => {
  return ssoRequest({
    url: '/api/v1/sso/user/'+id,
    method: 'get',
  })
}

const getPersonInfo = () => {
  return ssoRequest({
    url: '/api/v1/sso/user/getUserInfo',
    method: 'get',
  })
}

export default {
  queryList,
  add,
  save,
  deletePersons,
  editPerson,
  getPersonById,
  getPersonInfo
}
