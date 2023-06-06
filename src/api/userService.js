'use strict';
import {ssoRequest} from '@/api/restful-api'

const login = (params) => {
  return ssoRequest({
    url: '/api/v1/sso/login',
    method: 'post',
    data: params
  })
}

const getInfo = () => {
  return ssoRequest({
    url: '/api/v1/sso/userDetail',
    method: 'get',
  })
}

const logout = () => {
  return ssoRequest({
    url: '/api/v1/sso/logout',
    method: 'get',
  })
}

const ping = () => {
  return ssoRequest({
    url: '/api/v1/sso/ping',
    method: 'get',
  })
}

const editPassword = (params) => {
  return ssoRequest({
    url: '/api/v1/sso/account/editPassword',
    method: 'put',
    data: params
  })
}

export default {
  login,
  getInfo,
  logout,
  ping,
  editPassword,
}