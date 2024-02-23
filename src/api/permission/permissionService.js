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

const getPermissionByResourceId = ({ id }) => {
  return ssoRequest({
    url: `/api/v1/sso/permission/getByResourceId/${id}`,
    method: 'get',
  })
}

export default {
  getPermissionByRoleId,
  getPermissionByType,
  getPermissionByResourceId,
}
