import { monitorRequest } from '@/api/restful-api'

const queryRingChangeList = (params) => {
  return monitorRequest({
    url: '/api/v1/tsdb/queryResourceStatusRecords',
    method: 'post',
    data: params
  })
}

export default {
  queryRingChangeList
}
