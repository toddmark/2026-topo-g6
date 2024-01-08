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

const updateMember = (data) => {
  return ssoRequest({
    url: 'api/v1/sso/app/account/member',
    method: 'put',
    data,
  });
}

const getSyslogInfo = (appId) => {
  return ssoRequest({
    url: `api/v1/sso/app/account/config/syslog/${appId}`,
    method: 'get',
  });
}

const updateSyslogInfo = (data) => {
  return ssoRequest({
    url: `api/v1/sso/app/account/config/syslog`,
    method: 'put',
    data,
  });
}

const getTrapInfo = (appId) => {
  return ssoRequest({
    url: `api/v1/sso/app/account/config/trap/${appId}`,
    method: 'get',
  });
}

const updateTrapInfo = (data) => {
  return ssoRequest({
    url: `api/v1/sso/app/account/config/trap`,
    method: 'put',
    data,
  });
}

const getSamplingInfo = (appId) => {
  return ssoRequest({
    url: `api/v1/sso/app/account/config/sampling/${appId}`,
    method: 'get',
  });
}

const updateSamplingInfo = (data) => {
  return ssoRequest({
    url: `api/v1/sso/app/account/config/sampling`,
    method: 'put',
    data,
  });
}

export default {
  page,
  get,
  create,
  update,
  deletes,
  updateMember,
  getSyslogInfo,
  updateSyslogInfo,
  getTrapInfo,
  updateTrapInfo,
  getSamplingInfo,
  updateSamplingInfo,
}
