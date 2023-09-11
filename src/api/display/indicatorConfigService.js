'use strict';
import { opsRequest } from '@/api/restful-api'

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

const create = (parent, data) => {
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
  page,
  get,
  create,
  deleteConfig,
}
