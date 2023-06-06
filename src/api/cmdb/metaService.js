'use strict';
import { cmdbRequest } from '@/api/restful-api'

const page = (template, params) => {
  return cmdbRequest({
    url: '/api/v1/' + template + '/class/page',
    method: 'post',
    data: params
  })
}

const get = (template, name) => {
  return cmdbRequest({
    url: '/api/v1/' + template + '/class/' + name,
    method: 'get'
  })
}


export default {
  page,
  get
}
