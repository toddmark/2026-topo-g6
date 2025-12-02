'use strict';
import { ssoRequest } from '@/api/restful-api'
import store from '@/store/index.js';
import { Message } from 'element-ui'
import server from '@/api/server.js'
import { getToken } from '@/utils/auth'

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

// 导出
const exportAccounts = (params) => {
  return new Promise((resolve, reject) => {
    const href = server.getServer().cmdb + '/api/v1/sso/account/export'
    let xhr = new XMLHttpRequest()
    xhr.open('POST', href, true)
    xhr.setRequestHeader("token", getToken())
    xhr.responseType = 'blob'
    xhr.timeout = 30000
    xhr.onload = function (e) {
      if (this.status == 200) {
        let fileName = null
        let contentDisposition = xhr.getResponseHeader('Content-disposition')
        if (contentDisposition) {
          fileName = window.decodeURI(contentDisposition.split('=')[1], 'UTF-8')
          if (fileName.indexOf(';') >= 0)
            fileName = fileName.substring(0, fileName.indexOf(';'))
        }
        let blob = this.response
        let a = document.createElement('a')
        let url = URL.createObjectURL(blob)
        a.href = url
        a.target = "_blank"
        fileName && (a.download = fileName)
        a.click()
        window.URL.revokeObjectURL(url)
        resolve()
      } else {
        reject(this.message)
      }
    }
    //发送请求
    xhr.send(JSON.stringify(params))
  })
}

// 导入
const importAccounts = (data) => {
  return ssoRequest({
    url: 'api/v1/sso/account/import',
    method: 'post',
    data,
  })
}

const setTokenSeconds = (id,seconds) => {
  return ssoRequest({
    url: 'api/v1/sso/account/setTokenSeconds/'+id+'/'+seconds,
    method: 'put'
  })
}

const generateToken = (id) => {
  return ssoRequest({
    url: 'api/v1/sso/account/generateToken/'+id,
    method: 'post'
  })
}

const checkPassword = (data) => {
  return ssoRequest({
    url: 'api/v1/sso/account/checkPassword',
    method: 'post',
    data,
  })
}

//POST /api/v1/sso/account/getRolesByAccountIds 通过账户Id查询角色信息
const getRolesByAccountIds = (accountIds) => {
  let query = accountIds.map(item => `ids=${item}`).join('&');
  return ssoRequest({
    url: 'api/v1/sso/account/getRolesByAccountIds?' + query,
    method: 'post',
    // data: accountIds
  })
}

export default {
  queryAccount,
  deleteAccount,
  addAccount,
  editAccount,
  updateAccountInfo,
  getRolesByAccountId,
  getRolesByAccountIds,
  queryAccountById,
  getAccountInfo,
  accountStatus,
  cacheAccountMap,
  resetAccountPassword,
  resetPassword,
  exportAccounts,
  importAccounts,
  setTokenSeconds,
  generateToken,
  checkPassword,
}
