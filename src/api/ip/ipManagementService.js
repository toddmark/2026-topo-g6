import { cmdbRequest } from '@/api/restful-api'

const queryIpList = (params) => {
  return cmdbRequest({
    url: 'api/v1/ip/object/page',
    method: 'post',
    data: params
  })
}

const getIp = (id) => {
  return cmdbRequest({
    url: 'api/v1/ip/object/'+id,
    method: 'get',
  })
}

const deleteIp = (ids) => {
  return cmdbRequest({
    url: '/api/v1/ip/object/'+ids,
    method: 'delete',
  })
}

export default {
  queryIpList,
  deleteIp,
  getIp
}
