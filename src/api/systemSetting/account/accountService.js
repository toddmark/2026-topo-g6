'use strict';
import { ssoRequest } from '@/api/restful-api'
import store from '@/store/index.js';
import { Message } from 'element-ui'

//修改状态
const accountStatus = (id, status) => {
  return ssoRequest({
    url: 'api/v1/sso/account/' + id + '/' + status,
    method: 'put'
  })
}

//分页
const queryAccount = (model) => {
  return ssoRequest({
    url: 'api/v1/sso/account/list',
    method: 'post',
    data: model
  })
}
//删除
const deleteAccount = (idList) => {
  return ssoRequest({
    url: 'api/v1/sso/account',
    method: 'delete',
    data: idList
  })
}
//新增
const addAccount = (accountAddModel) => {
  return ssoRequest({
    url: 'api/v1/sso/account',
    method: 'post',
    data: accountAddModel
  })
}
//编辑
const editAccount = (accountEditModel) => {
  return ssoRequest({
    url: 'api/v1/sso/account',
    method: 'put',
    data: accountEditModel
  })
}
//
// 编辑联系方式
const updateAccountInfo = (data) => {
  return ssoRequest({
    url: 'api/v1/sso/account/updateAccountInfo',
    method: 'put',
    data,
  })
}

//通过ID查询账户
const queryAccountById = (id) => {
  return ssoRequest({
    url: 'api/v1/sso/account/' + id,
    method: 'get',
    id
  })
}

const getAccountInfo = () => {
  return ssoRequest({
    url: 'api/v1/sso/account/getAccountInfo',
    method: 'get',
  })
}
//通过id查询角色信息
const getRolesByAccountId = (id) => {
  return ssoRequest({
    url: 'api/v1/sso/account/getRolesByAccountId/' + id,
    method: 'get',
    id
  })
}

const queryMap = () => {
  return ssoRequest({
    url: 'api/v1/sso/account/queryMap',
    method: 'get',
  })
}

const cacheAccountMap = async () => {
  let res = await queryMap()
  if (res.status == 200) {
    await store.dispatch('user/setAccountMap', res.data)
  } else {
    Message.error(res.message);
  }
}

const resetAccountPassword = (data) => {
  return ssoRequest({
    url: 'api/v1/sso/account/resetPassword',
    method: 'put',
    data,
  })
}

const resetPassword = (id) => {
  return ssoRequest({
    url: 'api/v1/sso/account/resetPassword/' + id,
    method: 'put',
  })
}

export default {
  queryAccount,
  deleteAccount,
  addAccount,
  editAccount,
  updateAccountInfo,
  getRolesByAccountId,
  queryAccountById,
  getAccountInfo,
  accountStatus,
  cacheAccountMap,
  resetAccountPassword,
  resetPassword,
}
