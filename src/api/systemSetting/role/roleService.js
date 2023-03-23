'use strict';
import { ssoRequest } from '@/api/restful-api'

//分页
const queryRole = (pgeSelectModel) => {
  return ssoRequest({
    url: 'api/v1/sso/role/list',
    method: 'post',
    data: pgeSelectModel
  })
}
//删除
const deleteRole = (idList) => {
  return ssoRequest({
    url: 'api/v1/sso/role',
    method: 'delete',
    data: idList
  })
}
//新增
const addRole = (roleAddModel) => {
  return ssoRequest({
    url: 'api/v1/sso/role',
    method: 'post',
    data: roleAddModel
  })
}
//编辑
const editRole = (roleEditModel) => {
  return ssoRequest({
    url: 'api/v1/sso/role',
    method: 'put',
    data: roleEditModel
  })
}
//通过ID查询角色
const queryRoleById = (id) => {
  return ssoRequest({
    url: 'api/v1/sso/role/' + id,
    method: 'get',
    id
  })
}
//通过角色id查询账户信息
const getAccountsByRoleId = (id) => {
  return ssoRequest({
    url: 'api/v1/sso/role/getAccountsByRoleId/' + id,
    method: 'get',
    id
  })
}
const refreshCache = (id) => {
  return ssoRequest({
    url: 'api/v1/sso/role/refresh/cache/' + id,
    method: 'get',
  })
}
export default {
  queryRole,
  deleteRole,
  addRole,
  editRole,
  queryRoleById,
  getAccountsByRoleId,
  refreshCache,
}
