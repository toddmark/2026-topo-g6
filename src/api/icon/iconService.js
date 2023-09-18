'use strict';
import {opsRequest} from '@/api/restful-api'
import server from '@/api/server.js'

const upload = (data, category) => {
  return opsRequest({
    url: '/api/v1/icon/upload',
    method: 'post',
    data: data,
    params: {
      category
    }
  })
}

const confirmUpload = (code) => {
  return opsRequest({
    url: '/api/v1/icon/confirm/' + code,
    method: 'get'
  })
}

const batchConfirmUpload = (codeList) => {
  return opsRequest({
    url: '/api/v1/icon/batchConfirm',
    method: 'post',
    data: codeList
  })
}

const queryIconList = (category) => {
  const config = { category: category, filters: [] , pageNum:1, pageSize: 9999 }
  return opsRequest({
    url: '/api/v1/icon/list',
    method: 'post',
    data: config
  })
}

export default {
  upload,
  confirmUpload,
  batchConfirmUpload,
  queryIconList,
}