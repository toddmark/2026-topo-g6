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
    url: '/api/v1/index/widget/performance/topn',
    method: 'post',
    data: params
  })
}


export default {
  queryResourceCount,
  queryPerformanceTopN
}
