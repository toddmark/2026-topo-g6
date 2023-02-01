'use strict';
import {ssoRequest} from '@/api/restful-api'


const queryAccount = (params) => {
  //console.log("传过来应该只有两个参数")
  //console.log(params)
  return ssoRequest({
    url: 'api/system/account',
    method: 'get',
    params
  })
}

//传递id是要被删除的json的id，被deleteAccount拦截后被c.query.id读到
const deleteAccount = (id) => {
  //console.log("传过来啥")
  //console.log(id)
  return ssoRequest({
    url: 'api/system/deleteAccount',
    method: 'post',
    data: id
  })
}

const addAccount = (accountObject) => {
  //console.log("传过来啥")
  //console.log(accountObject)
  return ssoRequest({
    url: 'api/system/addAccount',
    method: 'post',
    data: accountObject
  })
}

const editAccount = (accountObject) => {
  //console.log("传过来啥")
  //console.log(accountObject)
  return ssoRequest({
    url: 'api/system/editAccount',
    method: 'post',
    data: accountObject
    // params: {
    //   accountObject
    // }
  })
}

const accountStatus = (accountObject) => {
  console.log("传过来啥")
  console.log(accountObject)
  return ssoRequest({
    url: 'api/system/accountStatus',
    method: 'post',
    data: accountObject
  })
}

const queryAccountById = (id) => {
  //console.log("传过来啥")
  //console.log(id)
  return ssoRequest({
    url: 'api/system/queryAccountById',
    method: 'get',
    params: {
      id
    }
  })
}

const accountSearch = (search) => {
  return ssoRequest({
    url: 'api/system/searchAccount',
    method: 'get',
    params: {
      search
    }
  })
}

const resetPassword = (reset) => {
  //console.log("传过来啥")
  //console.log(reset)
  return ssoRequest({
    url: 'api/system/resetPassword',
    method: 'post',
    data: reset
  })
}
// const queryAccountByMultId = (accountId) => {
//   return ssoRequest({
//     url: 'api/queryAccountByMultId',
//     method: 'get',
//     data: accountId,
//     params: {
//       accountId
//     }
//   })
// }

export default {
  queryAccount,
  deleteAccount,
  addAccount,
  editAccount,
  accountStatus,
  queryAccountById,
  accountSearch,
  resetPassword
  // queryAccountByMultId
}
