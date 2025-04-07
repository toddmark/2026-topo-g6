'use strict';
import {monitorRequest} from '@/api/restful-api'

const queryMetricsList = (params, withItem) => {
  withItem = withItem || false
  return monitorRequest({
    url: '/api/v1/monitor/indicator/page?withItem=' + withItem,
    method: 'post',
    data: params
  })
}
const deleteMetrics = (ids) => {
  return monitorRequest({
    url: '/api/v1/monitor/indicator/'+ids,
    method: 'delete',
  })
}


const saveMetrics = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/indicator',
    method: 'post',
    data: params
  })
}

const editMetrics = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/indicator/'+params.id,
    method: 'put',
    data: params
  })
}

const getMetricsByProgramId = (id) => {
  return monitorRequest({
    url: '/api/v1/monitor/indicator/program/'+id,
    method: 'get',
  })
}

const getMetrics = (id) => {
  return monitorRequest({
    url: '/api/v1/monitor/indicator/'+id,
    method: 'get',
  })
}

const getMetricsByResourceClassAndName = (resourceClass, name) => {
  return monitorRequest({
    url: '/api/v1/monitor/indicator/clazz/' + resourceClass + '/' + name,
    method: 'get',
  })
}


const inheritMetrics = (id, resourceClass) => {
  return monitorRequest({
    url: '/api/v1/monitor/indicator/inherit/' + id + '/' + resourceClass,
    method: 'post',
  })
}

const getIndicatorTree = () => {
  return monitorRequest({
    url: '/api/v1/monitor/indicator/tree',
    method: 'get',
  })
}

const getLatestSamplingValue = (resourceId, name) => {
  return monitorRequest({
    url: '/api/v1/monitor/indicator/cache/data/' + resourceId + '/' + name,
    method: 'get',
  })
}

export default {
  queryMetricsList,
  deleteMetrics,
  saveMetrics,
  editMetrics,
  getMetrics,
  getMetricsByProgramId,
  inheritMetrics,
  getMetricsByResourceClassAndName,
  getIndicatorTree,
  getLatestSamplingValue,
}
