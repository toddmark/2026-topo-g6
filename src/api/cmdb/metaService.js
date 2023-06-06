'use strict';
import { cmdbRequest } from '@/api/restful-api'

const page = (template) => {
  return cmdbRequest({
    url: '/api/v1/' + template + '/class',
    method: 'get',
    params: {
      root
    }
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
