'use strict';
import { ssoRequest } from '@/api/restful-api'

const page = (model) => {
  return ssoRequest({
    url: 'api/v1/sso/app/account/page',
    method: 'post',
    data: model
  })
}

const get = (id) => {
  return ssoRequest({
    url: 'api/v1/sso/app/account/' + id,
    method: 'get'
  })
}

//新增
const create = (accountAddModel) => {
  return ssoRequest({
    url: 'api/v1/sso/app/account',
    method: 'post',
    data: accountAddModel
  })
}
//编辑
const update = (data) => {
  return ssoRequest({
    url: 'api/v1/sso/app/account',
    method: 'put',
    data: data
  })
}

const deletes = (idList) => {
  return ssoRequest({
    url: 'api/v1/sso/app/account',
    method: 'delete',
    data: idList
  })
}

export default {
  page,
  get,
  create,
  update,
  deletes,
}
