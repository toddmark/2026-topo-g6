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
const saveOrg = (params) => {
  return ssoRequest({
    url: 'api/system/saveOrg',
    method: 'post',
    data: params
  })
}

const saveOrgTree = (params) => {
  return ssoRequest({
    url: 'api/v1/sso/department',
    method: 'put',
    data: params
  })
}

const deleteOrg = (idList) => {
  return ssoRequest({
    url: '/api/v1/sso/department',
    method: 'delete',
    data: idList
  })
}

export default {
  queryOrgTree,
  queryOrgInfo,
  saveOrg,
  saveOrgTree,
  deleteOrg,
}
