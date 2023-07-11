'use strict';
import {monitorRequest} from '@/api/restful-api'

const queryTemplateList = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/template/page',
    method: 'post',
    data: params
  })
}

const getTemplate = (id) => {
  return monitorRequest({
    url: '/api/v1/monitor/template/'+id,
    method: 'get',
  })
}

const editTemplate = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/template/'+params.id,
    method: 'put',
    data: params
  })
}

const deleteTemplate = (ids) => {
  return monitorRequest({
    url: '/api/v1/monitor/template/'+ids,
    method: 'delete',
  })
}


const saveTemplate = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/template',
    method: 'post',
    data: params
  })
}

const copyTemplate = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/template/copy',
    method: 'post',
    data: params
  })
}

const setTemplateToDefault = (id) => {
  return monitorRequest({
    url: '/api/v1/monitor/template/default/'+id,
    method: 'put',
  })
}

const getDefaultTemplate = (resourceClass) => {
  return monitorRequest({
    url: '/api/v1/monitor/template/default/'+resourceClass,
    method: 'get',
  })
}

export default {
  queryTemplateList,
  getTemplate,
  editTemplate,
  deleteTemplate,
  saveTemplate,
  copyTemplate,
  setTemplateToDefault,
  getDefaultTemplate,
}
