'use strict';
import {ssoRequest} from '@/api/restful-api'


const querySession = () => {
  return ssoRequest({
    url: 'api/session',
    method: 'get',
    params: {}
  })
}

export default {
  querySession,
}
