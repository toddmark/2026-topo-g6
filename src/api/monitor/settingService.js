import { monitorRequest } from '@/api/restful-api'

const get = (name) => {
  return monitorRequest({
    url: '/api/v1/monitor/setting/' + name,
    method: 'get',
  })
}

const set = (name,value) => {
  return monitorRequest({
    url: '/api/v1/monitor/setting/' + name,
    method: 'put',
    data:{value:value}
  })
}

export default {
  get,
  set,
}
