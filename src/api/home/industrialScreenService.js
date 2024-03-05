import { opsRequest } from '@/api/restful-api'


const queryResourceCount = function(params) {
  return opsRequest({
    url: '/api/v1/index/widget/data/resource',
    method: 'post',
    data: params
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


export default {
  queryResourceCount,
  queryPerformanceTopN,
  queryAlarmDayN
}
