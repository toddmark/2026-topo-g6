import { opsRequest } from '@/api/restful-api'

const mockHideSubMenus = require('./hideSubMenus.json');



//保存全部
const saveMenu = (params) => {
  return opsRequest({
    url: '/api/v1/system/menu',
    method: 'put',
    data: params
  })
}
//查询全部
const queryMenu = () => {
  return opsRequest({
    url: '/api/v1/system/menu',
    method: 'get',
    params: {}
  })
}

const getChildren = (name) => {
  return mockHideSubMenus[name] ? mockHideSubMenus[name] : null
}

export default {
  queryMenu,
  getChildren,
  saveMenu,
}
