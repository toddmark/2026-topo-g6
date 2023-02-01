'use strict';
import {ssoRequest} from '@/api/restful-api'

const queryPersonList = (params) => {
  return ssoRequest({
    url: 'api/system/personList',
    method: 'get',
    params
  })
}
const deletePersons = (ids) => {
  return ssoRequest({
    url: 'api/system/batchDeletePerson',
    method: 'get',
    params: {
      ids
    }
  })
}

const deletePerson = (id) => {
  return ssoRequest({
    url: 'api/system/deletePerson',
    method: 'get',
    params: {
      id
    }
  })
}

const savePerson = (params) => {
  return ssoRequest({
    url: 'api/system/savePerson',
    method: 'post',
    data: params
  })
}

const getPersonInfo = (uuid) => {
  return ssoRequest({
    url: 'api/system/getPersonInfo',
    method: 'get',
    params: {
      uuid
    }
  })
}

export default {
  queryPersonList,
  deletePersons,
  deletePerson,
  savePerson,
  getPersonInfo,
}
