'use strict';
import {monitorRequest} from '@/api/restful-api'

const baseUrl = 'api/v1/monitor/trap/translate';

//分页
const queryTrapTranslateList = (params) => {
  return monitorRequest({
    url: baseUrl + '/page',
    method: 'post',
    data: params
  })
}

//删除
const deleteTrapTranslate = (idList) => {
  return monitorRequest({
    url: baseUrl,
    method: 'delete',
    data: idList
  })
}

//新增
const createTrapTranslate = (params) => {
  return monitorRequest({
    url: baseUrl,
    method: 'post',
    data: params
  })
}
//编辑
const updateTrapTranslate = (params) => {
  return monitorRequest({
    url: baseUrl,
    method: 'put',
    data: params
  })
}

const getTrapTranslate = (id) => {
  return monitorRequest({
    url: baseUrl + '/' + id,
    method: 'get'
  })
}

export default {
  queryTrapTranslateList,
  deleteTrapTranslate,
  createTrapTranslate,
  updateTrapTranslate,
  getTrapTranslate,
}
