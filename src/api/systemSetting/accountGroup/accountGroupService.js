'use strict';
import {ssoRequest} from '@/api/restful-api'

//分页
const queryAccountGroup = (pgeSelectModel) => {
  return ssoRequest({
    url: 'api/v1/sso/group/list',
    method: 'post',
    data: pgeSelectModel 
  })
}

//删除
const deleteAccountGroup = (idList) => {
  return ssoRequest({
    url: 'api/v1/sso/group',
    method: 'delete',
    data: idList 
  })
}
//新增
const addAccountGroup = (groupAddModel) => {
  return ssoRequest({
    url: 'api/v1/sso/group',
    method: 'post',
    data: groupAddModel
  })
}
//编辑
const editAccountGroup = (groupEditModel) => {
  return ssoRequest({
    url: 'api/v1/sso/group',
    method: 'put',
    data: groupEditModel
  })
}

//通过ID查询
const queryAccountGroupById = (id) => {
  return ssoRequest({
    url: 'api/v1/sso/group/'+id,
    method: 'get',
    id
  })
}

//通过账户组Id查询账户信息
const getAccountsByGroupId = (id) => {
  return ssoRequest({
    url: 'api/v1/sso/group/getAccountsByGroupId/'+id,
    method: 'get',
    id
  })
}
//通过账户组Id查询角色信息
const getRolesByGroupId = (id) => {
  return ssoRequest({
    url: 'api/v1/sso/group/getRolesByGroupId/'+id,
    method: 'get',
    id
  })
}

export default {
    queryAccountGroup,
    deleteAccountGroup,
    addAccountGroup,
    editAccountGroup,
    queryAccountGroupById,
    getAccountsByGroupId,
    getRolesByGroupId
}
