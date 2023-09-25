import {monitorRequest} from '@/api/restful-api'

const page = (params) => {
  return monitorRequest({
    url: '/api/v1/discovery/record/page',
    method: 'post',
    data: params
  })
}

const get = (id) => {
  return monitorRequest({
    url: 'api/v1/discovery/record/'+id,
    method: 'get',
  })
}

export default {
  page,
  get,
}
