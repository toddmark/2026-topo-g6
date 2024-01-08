'use strict';
import { opsRequest } from '@/api/restful-api'

//分页
const queryTrapRecognizeList = (params) => {
  return opsRequest({
    url: 'api/v1/monitor/trap/event/page',
    method: 'post',
    data: params
  })
}

//删除
const deleteTrapRecognize = (idList) => {
  return opsRequest({
    url: 'api/v1/monitor/trap/event',
    method: 'delete',
    data: idList
  })
}

//新增
const createTrapRecognize = (params) => {
  return opsRequest({
    url: 'api/v1/monitor/trap/event',
    method: 'post',
    data: params
  })
}
//编辑
const updateTrapRecognize  = (params) => {
  return opsRequest({
    url: 'api/v1/monitor/trap/event',
    method: 'put',
    data: params
  })
}

const getTrapRecognize = (id) => {
  return opsRequest({
    url: 'api/v1/monitor/trap/event/' + id,
    method: 'get'
  })
}


export default {
  queryTrapRecognizeList,
  deleteTrapRecognize,
  createTrapRecognize,
  updateTrapRecognize,
  getTrapRecognize,
}
