'use strict';
import {ssoRequest} from '@/api/restful-api'


const deleteSession = (id) => {
  return ssoRequest({
    url: 'api/system/deleteSession',
    method: 'post',
    data: id
  })
}

const querySession = (params) => {
  return ssoRequest({
    url: 'api/system/session',
    method: 'get',
    params
  })
}
export default {
  querySession,
  deleteSession
}
