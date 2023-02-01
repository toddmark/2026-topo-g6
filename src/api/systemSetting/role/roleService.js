'use strict';
import {ssoRequest} from '@/api/restful-api'


const queryRole = (params) => {
  return ssoRequest({
    url: 'api/system/role',
    method: 'get',
    params
  })
}

const deleteRole = (id) => {
  return ssoRequest({
    url: 'api/system/deleteRole',
    method: 'post',
    data: id
  })
}

const addRole = (roleObject) => {
  //console.log("传过来啥")
  //console.log(roleObject)
  return ssoRequest({
    url: 'api/system/addRole',
    method: 'post',
    data: roleObject
  })
}

const editRole = (roleObject) => {
  //console.log("传过来啥")
  //console.log(roleObject)
  return ssoRequest({
    url: 'api/system/editRole',
    method: 'post',
    data: roleObject
  })
}

const queryRoleById = (id) => {
  return ssoRequest({
    url: 'api/system/queryRoleById',
    method: 'get',
    params: {
      id
    }
  })
}
// const queryAccountByRoleId = (roleId) => {
//   return ssoRequest({
//     url: 'api/system/queryAccountByRoleId' + roleId,
//     method: 'get',
//     data: {}
//   })
// }
// const queryRoleByMultId = (roleId) => {
//   return ssoRequest({
//     url: 'api/queryRoleByMultId',
//     method: 'get',
//     data: roleId,
//     params: {
//       roleId
//     }
//   })
// }
//假的，只给roleId然后得到roleAccount.json
const roleSearch = (search) => {
  return ssoRequest({
    url: 'api/system/searchRole',
    method: 'get',
    params: {
      search
    }
  })
}
export default {
  queryRole,
  deleteRole,
  addRole,
  editRole,
  queryRoleById,
  roleSearch
  // queryRoleByMultId,
  //queryAccountByRoleId
}
