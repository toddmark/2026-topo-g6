'use strict';
import {ssoRequest} from '@/api/restful-api'


const queryRole = () => {
  return ssoRequest({
    url: 'api/role',
    method: 'get',
    params: {}
  })
}

export default {
  queryRole,
}
