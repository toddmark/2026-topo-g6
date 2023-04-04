import {monitorRequest} from '@/api/restful-api'

const queryDispatchList = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/dispatch/page',
    method: 'post',
    data: params
  })
}
const deleteDispatch = (ids) => {
  return monitorRequest({
    url: '/api/v1/monitor/dispatch/'+ids,
    method: 'delete',
  })
}

const getDispatch = (id) => {
  return monitorRequest({
    url: '/api/v1/monitor/dispatch/'+id,
    method: 'get',
  })
}

export default {
  queryDispatchList,
  deleteDispatch,
  getDispatch,
}
