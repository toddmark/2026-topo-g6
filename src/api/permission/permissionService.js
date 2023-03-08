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

const cachePermission = (params) => {
  return getPermissionByRoleId(params).then(res => {
    if (res.status == 200) {
      store.dispatch('permission/addPermissions', res.data)
    } else {
      this.$message.error(res.message);
    }
  })
}

export default {
  getPermissionByRoleId,
  getPermissionByType,
  cachePermission,
}
