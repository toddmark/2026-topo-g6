'use strict';
import {cmdbRequest} from '@/api/restful-api'

const getReourceTree = (params) => {
  return cmdbRequest({
    url: '/api/v1/resource/meta/class',
    method: 'get',
    params: params
  })
}


export default {
  getReourceTree,
}
