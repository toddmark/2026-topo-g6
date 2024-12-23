'use strict';
import { ssoRequest } from '@/api/restful-api'


const queryAudit = (model) => {
  return ssoRequest({
    url: 'api/v1/sso/log/list',
    method: 'post',
    data: model
  })
}

const sessionReport = (startTime, endTime) => {
  return ssoRequest({
    url: `api/v1/sso/log/sessionReport?startTime=${startTime}&endTime=${endTime}`,
    method: 'get',
  })
}

export default {
  queryAudit,
  sessionReport
}
