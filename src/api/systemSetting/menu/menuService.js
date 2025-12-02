import { ssoRequest } from '@/api/restful-api'

//保存全部
const saveMenu = (params) => {
  return ssoRequest({
    url: '/api/v1/system/menu',
    method: 'put',
    data: params
  })
}
//查询全部
const queryMenu = () => {
  return ssoRequest({
    url: '/api/v1/system/menu',
    method: 'get',
    params: {}
  })
}
const queryAllMenu = () => {
  return ssoRequest({
    url: '/api/v1/system/menu/getAll',
    method: 'get',
    params: {}
  })
}

export default {
  queryMenu,
  queryAllMenu,
  saveMenu,
}
