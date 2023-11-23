'use strict';
import {ssoRequest} from '@/api/restful-api'

const queryPersonList = (params) => {
  return ssoRequest({
    url: '/api/v1/knowledge/content/list',
    method: 'post',
    data: params
  })
}
const deletePersons = (idList) => {
  return ssoRequest({
    url: '/api/v1/sso/user',
    method: 'delete',
    data: idList
  })
}


const savePerson = (params) => {
  return ssoRequest({
    url: '/api/v1/sso/user',
    method: 'post',
    data: params
  })
}

const editPerson = (params) => {
  return ssoRequest({
    url: '/api/v1/sso/user',
    method: 'put',
    data: params
  })
}

const getPersonById = (id) => {
  return ssoRequest({
    url: '/api/v1/sso/user/'+id,
    method: 'get',
  })
}

const getPersonInfo = () => {
  return ssoRequest({
    url: '/api/v1/sso/user/getUserInfo',
    method: 'get',
  })
}

export default {
  queryPersonList,
  deletePersons,
  savePerson,
  editPerson,
  getPersonById,
  getPersonInfo
}
