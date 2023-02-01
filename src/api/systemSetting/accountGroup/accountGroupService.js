'use strict';
import {ssoRequest} from '@/api/restful-api'

const queryAccountGroup = (params) => {
  return ssoRequest({
    url: 'api/system/accountGroup',
    method: 'get',
    params
  })
}

//传递id是要被删除的json的id，被deleteAccount拦截后被c.query.id读到
const deleteAccountGroup = (id) => {
  return ssoRequest({
    url: 'api/system/deleteAccountGroup',
    method: 'post',
    data: id
  })
}

const addAccountGroup = (accountGroupObject) => {
  return ssoRequest({
    url: 'api/system/addAccountGroup',
    method: 'post',
    data: accountGroupObject
  })
}

const editAccountGroup = (accountGroupObject) => {
  return ssoRequest({
    url: 'api/system/editAccountGroup',
    method: 'post',
    data: accountGroupObject
  })
}

//暂时只需要传一个id，不需要传数组id
const queryAccountGroupById = (id) => {
  return ssoRequest({
    url: 'api/system/queryAccountGroupById',
    method: 'get',
    params: {
      id
    }
  })
}

const accountGroupSearch = (search) => {
  return ssoRequest({
    url: 'api/system/searchAccountGroup',
    method: 'get',
    params: {
      search
    }
  })
}

export default {
    queryAccountGroup,
    deleteAccountGroup,
    addAccountGroup,
    editAccountGroup,
    queryAccountGroupById,
    accountGroupSearch
}
