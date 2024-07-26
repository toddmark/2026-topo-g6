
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

const deletes = (ids) => {
  let data = ids;
  if(!Array.isArray(ids)){
    data = [ids]
  }
  return monitorRequest({
    url: '/api/v1/discovery/record',
    method: 'delete',
    data: data
  })
}

// const pageRecord = (id, meta) => {
//   return monitorRequest({
//     url: 'api/v1/discovery/record/result/'+id + "?metaClass=" + meta,
//     method: 'get',
//   })
// }

const getMessages = (id) => {
  return monitorRequest({
    url: 'api/v1/discovery/record/message/'+id,
    method: 'get',
  })
}

const pageRecord = (recordId, meta, params) => {
  return monitorRequest({
    url: '/api/v1/discovery/record/result/' + recordId + "/" + meta,
    method: 'post',
    data: params
  })
}

const imports = (ids) => {
  let params = ids;
  if(!Array.isArray(params)){
    params = [params];
  }
  return monitorRequest({
    url: '/api/v1/discovery/record/import',
    method: 'post',
    data: params
  })
}

const importProgress = (params = {}) => {
  return monitorRequest({
    url: '/api/v1/discovery/record/getCurrentImportResult',
    method: 'get',
    params,
  })
}



export default {
  page,
  get,
  tree,
  deletes,
  pageRecord,
  getMessages,
  imports,
  importProgress,
}
