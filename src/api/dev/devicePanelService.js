'use strict';
import { opsRequest } from '@/api/restful-api'
import server from '@/api/server.js'
import { getToken } from '@/utils/auth'

//分页
const page = (params) => {
  return opsRequest({
    url: 'api/v1/panel/info/page',
    method: 'post',
    data: params
  })
}

//删除
const deletePanel = (ids) => {
  return opsRequest({
    url: 'api/v1/panel/info/' + ids,
    method: 'delete'
  })
}
//复制
const copyPanel = (params) => {
  return opsRequest({
    url: 'api/v1/panel/info/copy',
    method: 'post',
    data: params
  })
}
//新增
const createPanel = (params) => {
  return opsRequest({
    url: 'api/v1/panel/info/create',
    method: 'post',
    data: params
  })
}
//编辑
const updatePanel = (params) => {
  return opsRequest({
    url: 'api/v1/panel/info/update',
    method: 'put',
    data: params
  })
}

const getPanel = (id) => {
  return opsRequest({
    url: 'api/v1/panel/info/' + id,
    method: 'get'
  })
}

const getPortData = (resourceId, ifIndex) => {
  return opsRequest({
    url: 'api/v1/panel/info/port/data/' + resourceId + '/' + ifIndex,
    method: 'get'
  })
}

const download = (params) => {
  return new Promise((resolve, reject) => {
    const href = server.getServer().cmdb + '/api/v1/panel/info/exportZip/' + params.id
    let xhr = new XMLHttpRequest()
    xhr.open('GET', href, true)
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

const upload = (params) => {
  return opsRequest({
    url: '/api/v1/panel/info/importZip',
    method: 'post',
    data: params
  })
}

export default {
  page,
  deletePanel,
  copyPanel,
  createPanel,
  updatePanel,
  getPanel,
  getPortData,
  download,
  upload,
}
