'use strict';
import { opsRequest } from '@/api/restful-api'

const list = (meta, type) => {
  if(type == null){
    type = "0";
  }
  return opsRequest({
    url: '/api/v1/display/indicator/list/' + meta + "?type=" + type,
    method: 'get'
  })
}

const page = (data) => {
  return opsRequest({
    url: '/api/v1/display/indicator/page',
    method: 'post',
    data: data
  })
}

const get = (id) => {
  return opsRequest({
    url: '/api/v1/display/indicator/' + id,
    method: 'get'
  })
}

const create = (data) => {
  return opsRequest({
    url: '/api/v1/display/indicator',
    method: 'post',
    data: data
  })
}

const deleteConfig = (id) => {
  return opsRequest({
    url: '/api/v1/display/indicator/' + id,
    method: 'delete'
  })
}

export default {
  list,
  page,
  get,
  create,
  deleteConfig,
}
