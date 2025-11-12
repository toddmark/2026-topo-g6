'use strict';
import { ssoRequest } from '@/api/restful-api'
import server from '@/api/server.js'
import { getToken } from '@/utils/auth'

//分页
const queryRole = (model) => {
  return ssoRequest({
    url: 'api/v1/sso/role/list',
    method: 'post',
    data: model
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
// 导出
const exportRoles = (params) => {
  return new Promise((resolve, reject) => {
    const href = server.getServer().cmdb + '/api/v1/sso/role/export'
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
const importRoles = (data) => {
  return ssoRequest({
    url: 'api/v1/sso/role/import',
    method: 'post',
    data,
  })
}

const updateResourceById = (roleEditModel) => {
  return ssoRequest({
    url: 'api/v1/sso/role/updateResourceById',
    method: 'put',
    data: roleEditModel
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
  exportRoles,
  importRoles,
  updateResourceById
}
