'use strict';
import { ssoRequest } from '@/api/restful-api'

const page = (model) => {
  return ssoRequest({
    url: 'api/v1/sso/app/account/page',
    method: 'post',
    data: model
  })
}

const deleteApp = (idList) => {
  return ssoRequest({
    url: 'api/v1/sso/app/account',
    method: 'delete',
    data: idList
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
const update = (accountEditModel) => {
  return ssoRequest({
    url: 'api/v1/sso/app/account',
    method: 'put',
    data: accountEditModel
  })
}

export default {
  page,
  deleteApp,
  create,
  update,
}
