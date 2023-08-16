'use strict';
import {monitorRequest} from '@/api/restful-api'

const getTools = (meta) => {
  return monitorRequest({
    url: '/api/v1/tool/getByMeta?meta=' + meta,
    method: 'get'
  })
}

export default {
  getTools,
}