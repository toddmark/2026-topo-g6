'use strict';
import {opsRequest} from '@/api/restful-api'
import server from '@/api/server.js'
import { getToken } from '@/utils/auth'

const upload = (data, category) => {
  return opsRequest({
    url: '/api/v1/file/upload',
    method: 'post',
    data: data,
    params: {
      category
    }
  })
}

const confirmUpload = (code) => {
  return opsRequest({
    url: '/api/v1/file/confirm/' + code,
    method: 'get'
  })
}

const queryFileList = (params) => {
  return opsRequest({
    url: '/api/v1/file/list',
    method: 'post',
    data: params
  })
}

const download = (code) => {
  const href = server.getServer().ops + '/api/v1/file/download/' + code
  let xhr = new XMLHttpRequest()
  xhr.open('GET', href, true)
  xhr.setRequestHeader("token", getToken())
  xhr.responseType ='blob'
  xhr.onload = function (e){
    if(this.status == 200){
      let fileName = null
      let contentDisposition = xhr.getResponseHeader('Content-disposition')
      if(contentDisposition) {
        fileName = window.decodeURI(contentDisposition.split('=')[1], 'UTF-8')
        if(fileName.indexOf(';')>=0)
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
    }
  }
  //发送请求
  xhr.send()
}

export default {
  upload,
  confirmUpload,
  queryFileList,
  download
}