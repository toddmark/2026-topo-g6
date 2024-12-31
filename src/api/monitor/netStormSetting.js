
'use strict';
import { monitorRequest } from '@/api/restful-api'

const create = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/storm',
    method: 'post',
    data: params
  })
}

const edit = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/storm',
    method: 'put',
    data: params
  })
}

// 编辑风暴告警等级
const updateAlarmLevel = (data) => {
  return monitorRequest({
    url: '/api/v1/monitor/storm/updateAlarmLevel',
    method: 'put',
    data,
  })
}


const deleteItem = (ids) => {
  return monitorRequest({
    url: `/api/v1/monitor/storm/${ids}`,
    method: 'delete',
  })
}

const enable = (id) => {
  return monitorRequest({
    url: `/api/v1/monitor/storm/enable/config/${id}`,
    method: 'put',
  })
}

const getInfo = (id) => {
  return monitorRequest({
    url: `/api/v1/monitor/storm/get/${id}`,
    method: 'get',
  })
}

const getNodeInfo = (params) => {
  return monitorRequest({
    url: `/api/v1/monitor/storm/node/data`,
    method: 'post',
    data: params,
  })
}

const page = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/storm/page',
    method: 'post',
    data: params
  })
}

const test = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/storm/test',
    method: 'post',
    data: params
  })
}

const stormAlarmPage = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/storm/alarm/page',
    method: 'post',
    data: params
  })
}

const stormAlarmById = (id) => {
  return monitorRequest({
    url: `/api/v1/monitor/storm/alarm/get/${id}`,
    method: 'get',
  })
}

//风暴播放 - 资源以及链路数据
const playStormAlarmById = (alarmId) => {
  return monitorRequest({
    url: `/api/v1/monitor/storm/alarm/storm/topology/${alarmId}`,
    method: 'get',
  })
}

// 获取交换机互联端口
const linkData = (data) => {
  return monitorRequest({
    url: '/api/v1/monitor/storm/node/link/data',
    method: 'post',
    data,
  })
};

export default {
  create,
  edit,
  updateAlarmLevel,
  deleteItem,
  enable,
  getInfo,
  getNodeInfo,
  page,
  test,
  stormAlarmPage,
  stormAlarmById,
  playStormAlarmById,
  linkData,
}
