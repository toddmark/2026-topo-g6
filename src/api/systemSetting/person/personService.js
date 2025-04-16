'use strict';
import {ssoRequest} from '@/api/restful-api'
import server from '@/api/server.js'
import { getToken } from '@/utils/auth'

const queryPersonList = (params) => {
  return ssoRequest({
    url: 'api/v1/sso/user/list',
    method: 'post',
    data: params
  })
}
const deletePersons = (idList) => {
  return ssoRequest({
    url: '/api/v1/sso/user',
    method: 'delete',
    data: idList
  })
}


const savePerson = (params) => {
  return ssoRequest({
    url: '/api/v1/sso/user',
    method: 'post',
    data: params
  })
}

const editPerson = (params) => {
  return ssoRequest({
    url: '/api/v1/sso/user',
    method: 'put',
    data: params
  })
}

const getPersonById = (id) => {
  return ssoRequest({
    url: '/api/v1/sso/user/'+id,
    method: 'get',
  })
}

const getPersonInfo = () => {
  return ssoRequest({
    url: '/api/v1/sso/user/getUserInfo',
    method: 'get',
  })
}

// 导出
const exportPersons = (params) => {
  return new Promise((resolve, reject) => {
    const href = server.getServer().cmdb + '/api/v1/sso/user/export'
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
const importPersons = (data) => {
  return ssoRequest({
    url: 'api/v1/sso/user/import',
    method: 'post',
    data,
  })
}

export default {
  queryPersonList,
  deletePersons,
  savePerson,
  editPerson,
  getPersonById,
  getPersonInfo,
  exportPersons,
  importPersons,
}
