import { opsRequest } from '@/api/restful-api'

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

export default {
  queryMenu,
  saveMenu,
}
