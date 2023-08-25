import {monitorRequest} from '@/api/restful-api'

const page = (params) => {
  return monitorRequest({
    url: '/api/v1/discovery/script/page',
    method: 'post',
    data: params
  })
}

const get = (name) => {
  return monitorRequest({
    url: 'api/v1/discovery/script/'+name,
    method: 'get',
  })
}

const deleteScript = (names) => {
  return monitorRequest({
    url: 'api/v1/discovery/script/' + names,
    method: 'delete',
  })
}

const save = (script) => {
  if(script.id == null){
    return create(script);
  }else{
    return update(script);
  }
}

const create = (script) => {
  return monitorRequest({
    url: 'api/v1/discovery/script',
    method: 'post',
    data: script
  })
}

const update = (script) => {
  return monitorRequest({
    url: 'api/v1/discovery/script/' + script.name,
    method: 'put',
    data: script
  })
}

export default {
  page,
  get,
  deleteScript,
  save
}
