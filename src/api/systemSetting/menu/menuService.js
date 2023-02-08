import { opsRequest } from '@/api/restful-api'

const mockHideSubMenus = require('./hideSubMenus.json');


//查询全部
// const queryMenuTree = () => {
//   //console.log("进入查询全部1")
//   return opsRequest({
//     url: 'api/v1/system/menu',
//     method: 'get',
//     //params: {}
//   })
// }
//保存全部
const saveMenuTree = (params) => {
  return opsRequest({
    url: 'api/v1/system/menu',
    method: 'put',
    params
  })
}

const queryMenu = () => {
  return opsRequest({
    url: '/api/v1/system/menu',
    method: 'get',
    params: {}
  })
}

const getChildren = (name) => {
  return mockHideSubMenus[name]? mockHideSubMenus[name]: null
}

// const queryMenuTree = () => {
//   return opsRequest({
//     url: 'api/system/sysMenutree',
//     method: 'get',
//     params: {}
//   })
// }
// const queryMenuInfo = (identify) => {
//   return opsRequest({
//     url: 'api/system/sysMenuinfo',
//     method: 'get',
//     params: {
//       identify
//     }
//   })
// }
// const saveMenu = (params) => {
//   return opsRequest({
//     url: 'api/system/saveSysMenu',
//     method: 'post',
//     data: params
//   })
// }

// const saveMenuTree = (params) => {
//   return opsRequest({
//     url: 'api/system/saveSysMenuTree',
//     method: 'post',
//     data: params
//   })
// }

// const deleteMenu = (id) => {
//   return opsRequest({
//     url: 'api/system/deleteSysMenu',
//     method: 'get',
//     params: {
//       id
//     }
//   })
// }


export default {
  queryMenu,
  getChildren,
  //queryMenuTree,
  saveMenuTree,
}
