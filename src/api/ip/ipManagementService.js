import { cmdbRequest } from '@/api/restful-api'

const queryIpList = (params) => {
  return cmdbRequest({
    url: 'api/v1/ip/object/page',
    method: 'post',
    data: params
  })
}

const getIp = (data) => {
  return cmdbRequest({
    url: 'api/v1/ip/object/detail',
    method: 'post',
    data: data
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
