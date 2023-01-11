'use strict';
import {ssoRequest} from '@/api/restful-api'


const queryAudit = () => {
  return ssoRequest({
    url: 'api/audit',
    method: 'get',
    params: {}
  })
}

export default {
  queryAudit,
}
