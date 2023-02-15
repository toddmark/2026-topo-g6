'use strict';
import {ssoRequest} from '@/api/restful-api'

const queryPersonList = (params) => {
  return ssoRequest({
    url: 'api/v1/sso/user/list',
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

const getPersonInfo = (id) => {
  return ssoRequest({
    url: '/api/v1/sso/user/'+id,
    method: 'get',
  })
}

export default {
  queryPersonList,
  deletePersons,
  savePerson,
  editPerson,
  getPersonInfo,
}
