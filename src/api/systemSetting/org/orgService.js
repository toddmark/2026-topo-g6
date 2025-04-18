'use strict';
import {ssoRequest} from '@/api/restful-api'
import server from '@/api/server.js'
import { getToken } from '@/utils/auth'


const queryOrgTree = () => {
  return ssoRequest({
    url: 'api/v1/sso/department/getTree',
    method: 'get',
    params: {}
  })
}
const queryOrgInfo = (id) => {
  return ssoRequest({
    url: '/api/v1/sso/department/'+id,
    method: 'get',
  })
}

const saveOrgTree = (params) => {
  return ssoRequest({
    url: 'api/v1/sso/department',
    method: 'put',
    data: params
  })
}

const getSystemInfo = () => {
  return ssoRequest({
    url: 'api/v1/sso/department/system/info',
    method: 'get',
  })
}

// 导出
const exportDepartment = (params) => {
  return new Promise((resolve, reject) => {
    const href = server.getServer().cmdb + '/api/v1/sso/department/export'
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
const importDepartment = (data) => {
  return ssoRequest({
    url: 'api/v1/sso/department/import',
    method: 'post',
    data,
  })
}

export default {
  queryOrgTree,
  queryOrgInfo,
  saveOrgTree,
  getSystemInfo,
  exportDepartment,
  importDepartment,
}
