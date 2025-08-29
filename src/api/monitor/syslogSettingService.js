
'use strict';
import { monitorRequest } from '@/api/restful-api'

const syslogConfig = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/syslog/config',
    method: 'put',
    data: params
  })
}

const syslogConfigDetail = () => {
  return monitorRequest({
    url: '/api/v1/monitor/syslog/config/detail',
    method: 'get',
  })
}


const syslogAlarmConfig = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/syslog/alarm/config',
    method: 'post',
    data: params
  })
}

const syslogAlarmConfigId = (id) => {
  return monitorRequest({
    url: `/api/v1/monitor/syslog/alarm/config/${id}`,
    method: 'get',
  })
}

const editSyslogAlarmConfig = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/syslog/alarm/config',
    method: 'put',
    data: params
  })
}

const updateAlarmLevel = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/syslog/alarm/config/updateAlarmLevel',
    method: 'put',
    data: params
  })
}

const syslogAlarmConfiglist = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/syslog/alarm/config/list',
    method: 'post',
    data: params
  })
}


const syslogAlarmConfigEnable = (id) => {
  return monitorRequest({
    url: `/api/v1/monitor/syslog/alarm/config/enable/${id}`,
    method: 'put',
  })
}

const deleteSyslogAlarmConfig = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/syslog/alarm/config',
    method: 'delete',
    data: params
  })
}

// 清空
const clearSyslog = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/syslog/clear',
    method: 'delete',
  })
}

const syslogList = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/syslog/list',
    method: 'post',
    data: params
  })
}

const syslogId = (id) => {
  return monitorRequest({
    url: `/api/v1/monitor/syslog/${id}`,
    method: 'get',
  })
}

const deleteSyslog = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/syslog',
    method: 'delete',
    data: params
  })
}

const getSyslogTree = (id) => {
  return monitorRequest({
    url: '/api/v1/monitor/syslog/tree',
    method: 'get',
  })
}


export default {
  syslogConfig,
  syslogConfigDetail,
  syslogAlarmConfig,
  syslogAlarmConfigId,
  editSyslogAlarmConfig,
  updateAlarmLevel,
  syslogAlarmConfiglist,
  syslogAlarmConfigEnable,
  deleteSyslogAlarmConfig,
  clearSyslog,
  syslogList,
  syslogId,
  deleteSyslog,
  getSyslogTree,
}
