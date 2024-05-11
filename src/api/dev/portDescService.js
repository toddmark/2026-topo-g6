'use strict';
import { opsRequest } from '@/api/restful-api'

//分页
const page = (params) => {
  return opsRequest({
    url: 'api/v1/monitor/port/match/page',
    method: 'post',
    data: params
  })
}

//删除
const deletePortDesc = (ids) => {
  return opsRequest({
    url: 'api/v1/monitor/port/match/' + ids,
    method: 'delete'
  })
}

//新增
const createPortDesc = (params) => {
  return opsRequest({
    url: 'api/v1/monitor/port/match',
    method: 'post',
    data: params
  })
}
//编辑
const updatePortDesc = (params) => {
  return opsRequest({
    url: 'api/v1/monitor/port/match',
    method: 'put',
    data: params
  })
}

const getPortDesc = (id) => {
  return opsRequest({
    url: 'api/v1/monitor/port/match/' + id,
    method: 'get'
  })
}

const getResult = (params) => {
  return opsRequest({
    url: 'api/v1/monitor/port/match/abbreviate/port',
    method: 'post',
    data: params
  })
}

const flushPort = (params) => {
  return opsRequest({
    url: 'api/v1/monitor/port/match/abbreviate/flush/port',
    method: 'post',
    data: params
  })
}

export default {
  page,
  deletePortDesc,
  createPortDesc,
  updatePortDesc,
  getPortDesc,
  getResult,
  flushPort,
}
