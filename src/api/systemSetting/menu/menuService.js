import { opsRequest } from '@/api/restful-api'

const queryMenuTree = () => {
  return opsRequest({
    url: 'api/system/sysMenutree',
    method: 'get',
    params: {}
  })
}
const queryMenuInfo = (identify) => {
  return opsRequest({
    url: 'api/system/sysMenuinfo',
    method: 'get',
    params: {
      identify
    }
  })
}
const saveMenu = (params) => {
  return opsRequest({
    url: 'api/system/saveSysMenu',
    method: 'post',
    data: params
  })
}

const saveMenuTree = (params) => {
  return opsRequest({
    url: 'api/system/saveSysMenuTree',
    method: 'post',
    data: params
  })
}

const deleteMenu = (id) => {
  return opsRequest({
    url: 'api/system/deleteSysMenu',
    method: 'get',
    params: {
      id
    }
  })
}


export default {
  queryMenuTree,
  queryMenuInfo,
  saveMenu,
  saveMenuTree,
  deleteMenu,

}
