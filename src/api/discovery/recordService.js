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

const tree = (id) => {
  return monitorRequest({
    url: 'api/v1/discovery/record/tree/'+id,
    method: 'get',
  })
}

const pageRecord = (id, meta) => {
  return monitorRequest({
    url: 'api/v1/discovery/record/result/'+id + "?metaClass=" + meta,
    method: 'get',
  })
}

const getMessages = (id) => {
  return monitorRequest({
    url: 'api/v1/discovery/record/message/'+id,
    method: 'get',
  })
}

export default {
  page,
  get,
  tree,
  pageRecord,
  getMessages,
}
