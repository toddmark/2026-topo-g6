'use strict';
import { ssoRequest, opsRequest } from '@/api/restful-api'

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

const getMessageCount = ({ type = 0, status = 2 } = {}) => {
  return opsRequest({
    url: `/api/v1/notice/message/count/${type}?status=${status}`,
    method: 'get'
  })
}

// 消息归类总数
const getGroupCount = () => {
  return opsRequest({
    url: `/api/v1/notice/message/groupCount`,
    method: 'get'
  })
};

const pageMessage = (params) => {
  return opsRequest({
    url: '/api/v1/notice/message/list',
    method: 'post',
    data: params
  })
}

const readMessage = (ids) => {
  return opsRequest({
    url: 'api/v1/notice/message/' + ids,
    method: 'put',
    data: {}
  })
}

const readAllMessage = (data = {}) => {
  const { type = "" } = data;

  return opsRequest({
    url: `api/v1/notice/message/updateAllStatus?type=${type}`,
    method: 'put',
    data,
  })
}

const clearAllMessage = (data) => {
  return opsRequest({
    url: 'api/v1/notice/message/clearAllMessage',
    method: 'delete',
    data,
  })
}

const delMessage = (idList) => {
  return opsRequest({
    url: 'api/v1/notice/message',
    method: 'delete',
    data: idList
  })
}


const queryAllUserInfo = (type) => {
  return opsRequest({
    url: '/api/v1/sso/user/queryAllUserInfo',
    method: 'get'
  })
}

const isWin = () => {
  return opsRequest({
    url: "/api/v1/pipeline/outbound/isWin",
    method: "get",
  });
};

const setSkin = (skin) => {
  return ssoRequest({
    url: `/api/v1/sso/account/updateSkin/${skin}`,
    method: 'put',
  })
}

const auth = (token) => {

  return ssoRequest({
    url: `/api/v1/sso/auth?token=${encodeURIComponent(token.replace(/#\/?$/, ''))}`,
    method: 'post'
  })
}

export default {
  login,
  getInfo,
  logout,
  ping,
  editPassword,
  getMessageCount,
  getGroupCount,
  pageMessage,
  readMessage,
  readAllMessage,
  clearAllMessage,
  delMessage,
  queryAllUserInfo,
  isWin,
  setSkin,
  auth
}
