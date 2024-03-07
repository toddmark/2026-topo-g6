'use strict';
import { monitorRequest } from '@/api/restful-api'

//根据id查询
const get = (name) => {
  return monitorRequest({
    url: 'api/v1/monitor/credential/' + name,
    method: 'get'
  })
}
//分页
const page = (model) => {
  return monitorRequest({
    url: 'api/v1/monitor/credential/page',
    method: 'post',
    data: model
  })
}
//删除
const del = (names) => {
  return monitorRequest({
    url: 'api/v1/monitor/credential/' + names,
    method: 'delete'
  })
}
//新增
const create = (model) => {
  return monitorRequest({
    url: 'api/v1/monitor/credential',
    method: 'post',
    data: model
  })
}
//编辑
const update = (name, model) => {
  return monitorRequest({
    url: 'api/v1/monitor/credential/' + name,
    method: 'put',
    data: model
  })
}

const importData = (name, json, overwrite) => {
  let data = { name: name, json: json, overwrite: overwrite };
  return monitorRequest({
    url: 'api/v1/monitor/credential/import',
    method: 'post',
    data: data
  })
}

const listResourcesById = (id) => {
  return monitorRequest({
    url: 'api/v1/monitor/credential/resource/list/' + id,
    method: 'get'
  })
}

const listResources = (resourceIds) => {
  let data = [];
  if (Array.isArray(resourceIds)) {
    data = resourceIds;
  } else {
    data = [resourceIds];
  }
  return monitorRequest({
    url: 'api/v1/monitor/credential/resource',
    method: 'post',
    data: data
  })
}

const getResourceCredential = (resourceId) => {
  return monitorRequest({
    url: 'api/v1/monitor/credential/resource/' + resourceId,
    method: 'get'
  })
}

const setCredential = (id, protocol, resourceIds) => {
  let data = [];
  if (Array.isArray(resourceIds)) {
    data = resourceIds;
  } else {
    data = [resourceIds];
  }
  return monitorRequest({
    url: 'api/v1/monitor/credential/resource/' + protocol + "/" + id + "?status=1",
    method: 'post',
    data: data
  })
}

const setResourceCredential = (resourceId, credentials) => {
  let data = {};
  for (let credential in credentials) {
    if (credentials[credential].id) {
      data[credential] = {
        credentialId: credentials[credential].id,
        credential: credentials[credential].name,
        protocol: credentials[credential].protocol,
        resourceId: Number(resourceId)
      };
    }
  }
  return monitorRequest({
    url: 'api/v1/monitor/credential/resource/' + resourceId,
    method: 'put',
    data: data
  })
}


export default {
  get,
  page,
  del,
  create,
  update,
  importData,
  listResourcesById,
  listResources,
  getResourceCredential,
  setCredential,
  setResourceCredential,
}
