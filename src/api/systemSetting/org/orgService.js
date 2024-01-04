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

const getSystemInfo = () => {
  return ssoRequest({
    url: 'api/v1/sso/department/system/info',
    method: 'get',
  })
}

export default {
  queryOrgTree,
  queryOrgInfo,
  saveOrgTree,
  getSystemInfo,
}
