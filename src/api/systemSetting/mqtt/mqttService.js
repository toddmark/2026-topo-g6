
import { ssoRequest } from '@/api/restful-api'

//查询配置
const getConfig = (params) => {
  return ssoRequest({
    url: '/api/v1/mqtt/config',
    method: 'get',
  })
}
//更新配置
const setConfig = (params) => {
  return ssoRequest({
    url: '/api/v1/mqtt/config',
    method: 'put',
    data: params,
  })
}

//查询记录
const getLog = (params) => {
  return ssoRequest({
    url: '/api/v1/mqtt/log',
    method: 'put',
    data: params,
  })
}

export default {
  getConfig,
  setConfig,
  getLog
}
