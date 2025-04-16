'use strict';
import { ssoRequest } from '@/api/restful-api'
import server from '@/api/server.js'
import { getToken } from '@/utils/auth'

//分页
const queryAccountGroup = (model) => {
  return ssoRequest({
    url: 'api/v1/sso/group/list',
    method: 'post',
    data: model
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
    url: 'api/v1/sso/group/' + id,
    method: 'get',
    id
  })
}

//通过账户组Id查询账户信息
const getAccountsByGroupId = (id) => {
  return ssoRequest({
    url: 'api/v1/sso/group/getAccountsByGroupId/' + id,
    method: 'get',
    id
  })
}
//通过账户组Id查询角色信息
const getRolesByGroupId = (id) => {
  return ssoRequest({
    url: 'api/v1/sso/group/getRolesByGroupId/' + id,
    method: 'get',
    id
  })
}
// 导出
const exportGroups = (params) => {
  return new Promise((resolve, reject) => {
    const href = server.getServer().cmdb + '/api/v1/sso/group/export'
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
const importGroups = (data) => {
  return ssoRequest({
    url: 'api/v1/sso/group/import',
    method: 'post',
    data,
  })
}

export default {
  queryAccountGroup,
  deleteAccountGroup,
  addAccountGroup,
  editAccountGroup,
  queryAccountGroupById,
  getAccountsByGroupId,
  getRolesByGroupId,
  exportGroups,
  importGroups
}
