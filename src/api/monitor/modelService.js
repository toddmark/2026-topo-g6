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


// 获取所有的资源类型
const queryMetaClasses = () =>{
  return monitorRequest({
    url: '/api/v1/model/metaClasses',
    method: 'get',
  })
};

// 分页获取资源型号
const queryModelPage = (data) =>{
  return monitorRequest({
    url: '/api/v1/model/page',
    method: 'post',
    data,
  })
};

// 获取系列
const querySeries = () => {
  return monitorRequest({
    url: '/api/v1/model/series',
    method: 'get',
  })
}

// 创建资源型号
const addModel = (data) => {
  return monitorRequest({
    url: '/api/v1/model',
    method: 'post',
    data,
  })
}

// 修改资源型号
const editModel = (data) => {
  const { id } = data;

  return monitorRequest({
    url: `/api/v1/model/${id}`,
    method: 'put',
    data,
  })
}

// 删除资源型号
const deleteModel = (data) => {
  return monitorRequest({
    url: `/api/v1/model`,
    method: 'delete',
    data,
  })
}

export default {
  list,
  tree,
  get,
  create,
  update,
  deletes,
  queryMetaClasses,
  queryModelPage,
  querySeries,
  addModel,
  editModel,
  deleteModel,
}
