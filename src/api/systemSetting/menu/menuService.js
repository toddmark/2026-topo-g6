import { opsRequest } from '@/api/restful-api'
import server from '../../server.js'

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
  const mockHideSubMenus = server.getHideMenu()
  return mockHideSubMenus[name]? mockHideSubMenus[name]: null
}

export default {
  queryMenu,
  getChildren,
  saveMenu,
}
