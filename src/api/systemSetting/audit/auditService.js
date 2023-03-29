'use strict';
import {ssoRequest} from '@/api/restful-api'


const queryAudit = (model) => {
  return ssoRequest({
    url: 'api/v1/sso/log/list',
    method: 'post',
    data: model
  })
}
export default {
  queryAudit
}
