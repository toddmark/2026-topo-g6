import {ssoRequest} from '@/api/restful-api'

export function login(params) {
  return ssoRequest({
    url: '/api/v1/sso/login',
    method: 'post',
    data: params
  })
}

export function getInfo(token) {
  return request({
    url: '/vue-element-admin/user/info',
    method: 'get',
    params: { token }
  })
}

export function logout() {
  return ssoRequest({
    url: '/api/v1/sso/logout',
    method: 'get',
  })
}

export function ping() {
  return ssoRequest({
    url: '/api/v1/sso/ping',
    method: 'get',
  })
}