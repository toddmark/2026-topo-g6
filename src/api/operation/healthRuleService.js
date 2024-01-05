import {monitorRequest} from '@/api/restful-api'

const queryAlarmList = (params) => {
  return monitorRequest({
    url: '/api/v1/alarm/page',
    method: 'post',
    data: params
  })
}


export default {
  queryAlarmList
}
