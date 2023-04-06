import {monitorRequest} from '@/api/restful-api'

const queryAlarmRuleList = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/alarmRule/page',
    method: 'post',
    data: params
  })
}
const deleteAlarmRule = (ids) => {
  return monitorRequest({
    url: '/api/v1/monitor/alarmRule/'+ids,
    method: 'delete',
  })
}

const getAlarmRule = (id) => {
  return monitorRequest({
    url: '/api/v1/monitor/alarmRule/'+id,
    method: 'get',
  })
}

const saveAlarmRule = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/alarmRule',
    method: 'post',
    data: params
  })
}

const editAlarmRule = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/alarmRule/'+params.id,
    method: 'put',
    data: params
  })
}

const enDisableAlarmRule = (id) => {
  return monitorRequest({
    url: '/api/v1/monitor/alarmRule/enable' + id,
    method: 'put',
  })
}


export default {
  queryAlarmRuleList,
  deleteAlarmRule,
  getAlarmRule,
  saveAlarmRule,
  editAlarmRule,
  enDisableAlarmRule,
}
