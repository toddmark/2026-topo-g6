'use strict';
import {ssoRequest} from '@/api/restful-api'

const getPermissionByRoleId = (params) => {
  return ssoRequest({
    url: '/api/v1/sso/permission/getByRoleId',
    method: 'post',
    data: params
  })
}

const getPermissionByType = (params) => {
  return ssoRequest({
    url: '/api/v1/sso/permission/getByType',
    method: 'post',
    data: params
  })
}

const getPermissionByResourceId = (params) => {
  return ssoRequest({
    url: '/api/v1/sso/permission/getByResourceId',
    method: 'get',
    params,
  })
}

export default {
  getPermissionByRoleId,
  getPermissionByType,
  getPermissionByResourceId,
}
