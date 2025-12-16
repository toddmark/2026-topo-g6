'use strict';
import { opsRequest } from '@/api/restful-api'
import server from '@/api/server.js'
import { getToken } from '@/utils/auth'

//分页
const page = (params) => {
  return opsRequest({
    url: 'api/v1/panel/board/card/page',
    method: 'post',
    data: params
  })
}

//删除
const deleteBoardCard = (ids) => {
  return opsRequest({
    url: 'api/v1/panel/board/card/' + ids,
    method: 'delete'
  })
}
//复制
const copyBoardCard = (params) => {
  return opsRequest({
    url: 'api/v1/panel/board/card/copy',
    method: 'post',
    data: params
  })
}
//新增
const createBoardCard = (params) => {
  return opsRequest({
    url: 'api/v1/panel/board/card/create',
    method: 'post',
    data: params
  })
}
//编辑
const updateBoardCard = (params) => {
  return opsRequest({
    url: 'api/v1/panel/board/card/update',
    method: 'put',
    data: params
  })
}

const getBoardCard = (id) => {
  return opsRequest({
    url: 'api/v1/panel/board/card/' + id,
    method: 'get'
  })
}

const download = (params) => {
  return new Promise((resolve, reject) => {
    const href = server.getServer().cmdb + '/api/v1/panel/board/card/exportZip/' + params.id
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
    url: '/api/v1/panel/board/card/importZip',
    method: 'post',
    data: params
  })
}

export default {
  page,
  deleteBoardCard,
  copyBoardCard,
  createBoardCard,
  updateBoardCard,
  getBoardCard,
  download,
  upload,
}
