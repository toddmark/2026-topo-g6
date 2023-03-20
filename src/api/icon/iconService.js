'use strict';
import {opsRequest} from '@/api/restful-api'
import server from '@/api/server.js'

const upload = (data) => {
  return opsRequest({
    url: '/api/v1/icon/upload',
    method: 'post',
    data: data
  })
}

const confirmUpload = (code) => {
  return opsRequest({
    url: '/api/v1/icon/confirm/' + code,
    method: 'get'
  })
}

export default {
  upload,
  confirmUpload,
}