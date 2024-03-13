'use strict';
import { opsRequest } from '@/api/restful-api'
import server from '@/api/server.js'

const upload = (data, category, autoCommit) => {
  let url = '/api/v1/icon/upload?category=' + category;
  if (autoCommit == true) {
    url = url + "&autoCommit=true";
  }
  return opsRequest({
    url: url,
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

const batchConfirmUpload = (codeList) => {
  return opsRequest({
    url: '/api/v1/icon/batchConfirm',
    method: 'post',
    data: codeList
  })
}

const queryIconList = (category, system) => {
  if(!Array.isArray(category)){
    category = [category];
  }
  const config = { category: category, filters: [], pageNum: 1, pageSize: 9999 }
  if(system == true){
    config.flag = "0";
  }
  return opsRequest({
    url: '/api/v1/icon/list',
    method: 'post',
    data: config
  })
}

// 删除
const deleteIcon = (code) => {
  return opsRequest({
    url: '/api/v1/icon/' + code,
    method: 'delete',
  })
}

export default {
  upload,
  confirmUpload,
  batchConfirmUpload,
  queryIconList,
  deleteIcon,
}
