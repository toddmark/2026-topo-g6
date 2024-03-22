'use strict';
import { opsRequest } from '@/api/restful-api'

const list = (meta, type) => {
  if (type == null) {
    type = "0";
  }
  return opsRequest({
    url: '/api/v1/display/indicator/list/' + meta + "?type=" + type,
    method: 'get'
  })
}

const page = (data) => {
  return opsRequest({
    url: '/api/v1/display/indicator/page',
    method: 'post',
    data: data
  })
}

const get = (id) => {
  return opsRequest({
    url: '/api/v1/display/indicator/' + id,
    method: 'get'
  })
}

const create = (data) => {
  return opsRequest({
    url: '/api/v1/display/indicator',
    method: 'post',
    data: data
  })
}

const update = (data) => {
  return opsRequest({
    url: '/api/v1/display/indicator/' + data.id,
    method: 'put',
    data: data
  })
}

const del = (id) => {
  return opsRequest({
    url: '/api/v1/display/indicator/' + id,
    method: 'delete'
  })
}

const getData = (id, params) => {
  let data = [];
  if (typeof params == "string") {
    data = [{ name: params }]
  } else {
    if (Array.isArray(params)) {
      for (let param of params) {
        if (typeof param == "string") {
          data.push({ name: param });
        } else {
          data.push({ name: param.name });
        }
      }
    } else {
      data = [{ name: params.name }];
    }
  }
  return opsRequest({
    url: '/api/v1/display/resource/' + id,
    method: 'post',
    data: data
  })
}


const getConfig = (metaClass, type) => {
  return opsRequest({
    url: `/api/v1/display/config/${metaClass}?type=${type}`,
    method: 'get'
  })
}

const updateConfig = (data, type) => {
  return opsRequest({
    url: `/api/v1/display/config?type=${type}`,
    method: 'put',
    data: data
  })
}

const getIndicatorConfig = (metaClass, type) => {
  return opsRequest({
    url: `/api/v1/display/indicatorConfig/${metaClass}?type=${type}`,
    method: 'get'
  })
}

// 查询资源指标缓存数据
const queryBatchResourceIndicator = (data) => {
  return opsRequest({
    url: `/api/v1/monitor/indicator/cache/batchResourceIndicator`,
    method: 'post',
    data,
  })
}




export default {
  list,
  page,
  get,
  create,
  update,
  del,
  getData,
  getConfig,
  updateConfig,
  getIndicatorConfig,
  queryBatchResourceIndicator,
}
