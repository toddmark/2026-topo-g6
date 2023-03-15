'use strict';
import {ssoRequest} from '@/api/restful-api'


const deleteSession = (idList) => {
  return ssoRequest({
    url: 'api/v1/sso/session/',
    method: 'delete',
    data: idList
  })
}

const querySession = () => {
  return ssoRequest({
    url: 'api/v1/sso/session/list',
    method: 'post'
  })
}
export default {
  querySession,
  deleteSession
}
