'use strict';
import {monitorRequest} from '@/api/restful-api'

const queryTrapAlarmList = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/trap/alarm/config/list',
    method: 'post',
    data: params
  })
}

const deleteTrapAlarm = (idList) => {
  return monitorRequest({
    url: '/api/v1/monitor/trap/alarm/config',
    method: 'delete',
    data: idList
  })
}


const saveTrapAlarm = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/trap/alarm/config',
    method: 'post',
    data: params
  })
}

const editTrapAlarm = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/trap/alarm/config',
    method: 'put',
    data: params
  })
}

// 修改告警等级
const updateAlarmLevel = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/trap/alarm/config/updateAlarmLevel',
    method: 'put',
    data: params
  })
}

const enDisableTrapAlarm = (id) => {
  return monitorRequest({
    url: 'api/v1/monitor/trap/alarm/config/enable/' + id,
    method: 'put',
  })
}

const getTrapAlarm = (id) => {
  return monitorRequest({
    url: '/api/v1/monitor/trap/alarm/config/'+id,
    method: 'get',
  })
}

const editTrapSetting = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/trap/config',
    method: 'put',
    data: params
  })
}

// const getTrapSetting= () => {
//   return monitorRequest({
//     url: '/api/v1/monitor/trap/config/detail',
//     method: 'get',
//   })
// }

const queryTrapList = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/trap/list',
    method: 'post',
    data: params
  })
}

const deleteTrap = (idList) => {
  return monitorRequest({
    url: '/api/v1/monitor/trap',
    method: 'delete',
    data: idList
  })
}

const getTrap = (id) => {
  return monitorRequest({
    url: '/api/v1/monitor/trap/'+id,
    method: 'get',
  })
}

const getTrapTree = (id) => {
  return monitorRequest({
    url: '/api/v1/monitor/trap/tree',
    method: 'get',
  })
}

const getSetting = () => {
  return monitorRequest({
    url: '/api/v1/monitor/trap/setting',
    method: 'get',
  })
}

const updateSetting = (setting) => {
  return monitorRequest({
    url: '/api/v1/monitor/trap/setting',
    method: 'post',
    data: setting
  })
}

export default {
  queryTrapAlarmList,
  deleteTrapAlarm,
  saveTrapAlarm,
  editTrapAlarm,
  updateAlarmLevel,
  enDisableTrapAlarm,
  getTrapAlarm,
  editTrapSetting,
  // getTrapSetting,
  queryTrapList,
  deleteTrap,
  getTrap,
  getTrapTree,
  getSetting,
  updateSetting,
}
