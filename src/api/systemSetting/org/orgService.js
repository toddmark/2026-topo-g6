'use strict';
import {ssoRequest} from '@/api/restful-api'


const queryOrgTree = () => {
  return ssoRequest({
    url: 'api/system/orgtree',
    method: 'get',
    params: {}
  })
}
const queryOrgInfo = (id) => {
  return ssoRequest({
    url: 'api/system/orginfo',
    method: 'get',
    params: {
      id
    }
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
    url: 'api/system/saveOrgTree',
    method: 'post',
    data: params
  })
}

const deleteOrg = (id) => {
  return ssoRequest({
    url: 'api/system/deleteOrg',
    method: 'get',
    params: {
      id
    }
  })
}

export default {
  queryOrgTree,
  queryOrgInfo,
  saveOrg,
  saveOrgTree,
  deleteOrg,
}
