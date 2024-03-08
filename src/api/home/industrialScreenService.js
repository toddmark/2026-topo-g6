import {monitorRequest, opsRequest} from '@/api/restful-api'


const queryResourceCount = function(params) {
  return opsRequest({
    url: '/api/v1/index/widget/data/resource',
    method: 'post',
    data: params
  })
}

const queryIpCount = function() {
  return monitorRequest({
    url: '/api/v1/ip/manager/context',
    method: 'get'
  })
}

const queryPerformanceTopN = function(params) {
  return opsRequest({
    url: '/api/v1/index/widget/data/multiIndicatorTopN',
    method: 'post',
    data: params
  })
}

const queryAlarmDayN = function(params) {
  return opsRequest({
    url: '/api/v1/index/widget/data/alarm_trend',
    method: 'post',
    data: params
  })
}

const queryAlarms = function(params) {
  return opsRequest({
    url: '/api/v1/index/widget/data/alarm',
    method: 'post',
    data: params
  })
}

const queryHealthCount = function(metaClass) {
  return monitorRequest({
    url: '/api/v1/monitor/resource/fitness/byMeta/'+metaClass,
    method: 'get'
  })
}

const getSettings = function() {
  return monitorRequest({
    url: '/api/v1/system/param/industrial-screen-config',
    method: 'get'
  }).then(res=>{
    if (res.status === 200) {
      res.data = JSON.parse(res.data);
    }
    return res;
  })
}

const getTopoTree = function() {
  return monitorRequest({
    url: '/api/v1/monitor/topology/category/tree',
    method: 'get'
  })
}

export default {
  getTopoTree,
  queryResourceCount,
  queryAlarms,
  queryPerformanceTopN,
  queryAlarmDayN,
  queryHealthCount,
  queryIpCount,
  getSettings
}
