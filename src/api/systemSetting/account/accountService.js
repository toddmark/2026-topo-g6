'use strict';
import { ssoRequest } from '@/api/restful-api'

//修改状态
const accountStatus = (id, status) => {
  return ssoRequest({
    url: 'api/v1/sso/account/' + id + '/' + status,
    method: 'put'
  })
}

//分页
const queryAccount = (pgeSelectModel) => {
  return ssoRequest({
    url: 'api/v1/sso/account/list',
    method: 'post',
    data: pgeSelectModel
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
//通过ID查询账户
const queryAccountById = (id) => {
  return ssoRequest({
    url: 'api/v1/sso/account/' + id,
    method: 'get',
    id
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
export default {
  queryAccount,
  deleteAccount,
  addAccount,
  editAccount,
  getRolesByAccountId,
  queryAccountById,
  accountStatus
}
