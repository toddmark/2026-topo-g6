import { cmdbRequest } from '@/api/restful-api'

const queryIpDesignList = (params) => {
  return cmdbRequest({
    url: 'api/v1/ip/partition/list',
    method: 'get',
  })
}

const deleteIpDesign = (id) => {
  return cmdbRequest({
    url: 'api/v1/ip/partition/'+id,
    method: 'delete',
  })
}

const addIpDesign = (params) => {
  return cmdbRequest({
    url: 'api/v1/ip/partition',
    method: 'post',
    data: params
  })
}

const editIpDesign  = (params) => {
  return cmdbRequest({
    url: 'api/v1/ip/partition',
    method: 'put',
    data: params
  })
}

const getIpDesign= (params) => {
  return cmdbRequest({
    url: 'api/v1/ip/partition/page/detail',
    method: 'post',
    data: params
  })
}

export default {
  queryIpDesignList,
  deleteIpDesign,
  addIpDesign,
  editIpDesign,
  getIpDesign,
}
