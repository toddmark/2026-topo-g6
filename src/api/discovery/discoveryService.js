import {monitorRequest} from '@/api/restful-api'

const start = (id) => {
  let data = {id: id};
  return monitorRequest({
    url: '/api/v1/discovery/start',
    method: 'post',
    data: data
  })
}

const stop = (id) => {
  return monitorRequest({
    url: '/api/v1/discovery/stopPlan/' + id,
    method: 'post',
    data: {}
  })
}

export default {
  start,
  stop
}
