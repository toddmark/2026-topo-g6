'use strict';
import {ssoRequest} from '@/api/restful-api'


const queryAccount = () => {
  return ssoRequest({
    url: 'api/account',
    method: 'get',
    params: {}
  })
}

export default {
  queryAccount,
}
