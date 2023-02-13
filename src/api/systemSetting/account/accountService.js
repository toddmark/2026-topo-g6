'use strict';
import {ssoRequest} from '@/api/restful-api'






//分页
const queryAccount = (pgeSelectModel ) => {
  //console.log("传过来应该只有两个参数")
  //console.log(params)
  return ssoRequest({
    url: 'api/v1/sso/account/list',
    method: 'get',
    data: pgeSelectModel 
  })
}

//删除
const deleteAccount = (idList) => {
  //console.log("传过来啥")
  //console.log(id)
  return ssoRequest({
    url: 'api/v1/sso/account',
    method: 'delete',
    data: idList
  })
}

//新增
const addAccount = (accountAddModel) => {
  //console.log("传过来啥")
  //console.log(accountObject)
  return ssoRequest({
    url: 'api/v1/sso/account',
    method: 'post',
    data: accountAddModel
  })
}

//编辑
const editAccount = (accountEditModel) => {
  //console.log("传过来啥")
  //console.log(accountObject)
  return ssoRequest({
    url: 'api/v1/sso/account',
    method: 'put',
    data: accountEditModel
  })
}



//通过ID查询账户
const queryAccountById = (id) => {
  //console.log("传过来啥")
  //console.log(id)
  return ssoRequest({
    url: 'api/v1/sso/account/'+id,
    method: 'get',
    id
  })
}

//通过id查询角色信息
const getRolesByAccountId = (id) => {
  //console.log("传过来啥")
  //console.log(id)
  return ssoRequest({
    url: 'api/v1/sso/account/getRolesByAccountId/'+id,
    method: 'post',
    id
  })
}


export default {
  queryAccount,
  deleteAccount,
  addAccount,
  editAccount,
  getRolesByAccountId,
  queryAccountById
}
