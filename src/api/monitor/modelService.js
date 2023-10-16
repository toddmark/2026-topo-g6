import { monitorRequest } from '@/api/restful-api'

const list = (type,manufacturer) => {
  return monitorRequest({
    url: '/api/v1/model/list/' + type + "/" + manufacturer,
    method: 'get',
  })
}

const tree = (type) => {
  return monitorRequest({
    url: '/api/v1/model/tree/' + type,
    method: 'get',
  })
}

const create = (data, parent) => {
  let url = "/api/v1/model"
  if(parent != null){
    url = url + "?parent=" + parent;
  }
  return monitorRequest({
    url: url,
    method: 'post',
    data: data
  })
}

const update = (name, data) => {
  return monitorRequest({
    url: '/api/v1/model/' + name,
    method: 'put',
    data: data
  })
}

const get = (name) =>{
  return monitorRequest({
    url: '/api/v1/model/' + name,
    method: 'get',
  })
}

const deletes = (names) => {
  return monitorRequest({
    url: '/api/v1/model/' + names,
    method: 'delete',
  })
}


export default {
  list,
  tree,
  get,
  create,
  update,
  deletes,
}
