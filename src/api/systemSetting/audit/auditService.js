'use strict';
import {ssoRequest} from '@/api/restful-api'


const queryAudit = (pgeSelectModel) => {
  return ssoRequest({
    url: 'api/v1/sso/log/list',
    method: 'post',
    data: pgeSelectModel
  })
}
export default {
  queryAudit
}
