import {monitorRequest} from '@/api/restful-api'

const queryAlarmRuleList = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/detector/page',
    method: 'post',
    data: params
  })
}
const deleteAlarmRule = (ids) => {
  return monitorRequest({
    url: '/api/v1/monitor/detector/'+ids,
    method: 'delete',
  })
}

const getAlarmRule = (id) => {
  return monitorRequest({
    url: '/api/v1/monitor/detector/'+id,
    method: 'get',
  })
}

const saveAlarmRule = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/detector',
    method: 'post',
    data: params
  })
}

const editAlarmRule = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/detector/'+params.id,
    method: 'put',
    data: params
  })
}

const updateAlarmLevel = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/detector/updateAlarmLevel/'+params.id,
    method: 'put',
    data: params
  })
}

const enDisableAlarmRule = (data) => {
  return monitorRequest({
    url: 'api/v1/monitor/detector/enableBatch',
    method: 'put',
    data,
  })
}

const copyAlarmRule = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/detector/copy',
    method: 'post',
    data: params
  })
}

export default {
  queryAlarmRuleList,
  deleteAlarmRule,
  getAlarmRule,
  saveAlarmRule,
  editAlarmRule,
  updateAlarmLevel,
  enDisableAlarmRule,
  copyAlarmRule
}
