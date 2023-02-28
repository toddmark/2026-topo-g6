'use strict';
import {ssoRequest} from '@/api/restful-api'


const queryOrgTree = () => {
  return ssoRequest({
    url: 'api/v1/sso/department/getTree',
    method: 'get',
    params: {}
  })
}
const queryOrgInfo = (id) => {
  return ssoRequest({
    url: '/api/v1/sso/department/'+id,
    method: 'get',
  })
}

const saveOrgTree = (params) => {
  return ssoRequest({
    url: 'api/v1/sso/department',
    method: 'put',
    data: params
  })
}

export default {
  queryOrgTree,
  queryOrgInfo,
  saveOrgTree,
}
