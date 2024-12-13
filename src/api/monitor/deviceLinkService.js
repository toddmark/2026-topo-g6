
'use strict';
import { monitorRequest } from '@/api/restful-api'
import server from '@/api/server.js'
import { getToken } from '@/utils/auth'

const deviceLink = (ids) => {
  return monitorRequest({
    url: `/api/v1/deviceLink/${ids}`,
    method: 'post',
  })
}


export default {
  deviceLink,
}
