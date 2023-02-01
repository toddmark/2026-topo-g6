'use strict';
import {ssoRequest} from '@/api/restful-api'


const queryAudit = (params) => {
  return ssoRequest({
    url: 'api/system/audit',
    method: 'get',
    params
  })
}
const auditSearch = (search) => {
  return ssoRequest({
    url: 'api/system/searchAudit',
    method: 'get',
    params: {
      search
    }
  })
}
export default {
  queryAudit,
  auditSearch
}
