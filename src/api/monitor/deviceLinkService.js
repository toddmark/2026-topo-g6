
'use strict';
import { monitorRequest } from '@/api/restful-api'
import server from '@/api/server.js'
import { getToken } from '@/utils/auth'

// 终端链路
const deviceLink = (ids) => {
  return monitorRequest({
    url: `/api/v1/deviceLink/${ids}`,
    method: 'post',
  })
}

// 未监控资源导出
const exportDeviceLink = () => {
  return monitorRequest({
    url: '/api/v1/deviceLink/export',
    method: 'post',
  })
}

// 互联设备
const LLdpInterconnectionDevice = (ids, topologyId) => {
  return monitorRequest({
    url: `/api/v1/deviceLink/realTime/${ids}/${topologyId}`,
    method: 'post',
  })
}

// 拓扑连线
const fastLink = (params) => {
  return monitorRequest({
    url: '/api/v1/deviceLink/realTime/fastLink',
    method: 'post',
    data: params
  })
}

// 邻居发现
const deviceLinkLLdp = (ids, topologyId) => {
  return monitorRequest({
    url: `/api/v1/deviceLink/realTime/lldp/${ids}/${topologyId}`,
    method: 'post',
  })
}

export default {
  deviceLink,
  exportDeviceLink,
  LLdpInterconnectionDevice,
  fastLink,
  deviceLinkLLdp,
}
