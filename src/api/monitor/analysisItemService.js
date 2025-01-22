'use strict';
import {monitorRequest} from '@/api/restful-api'

const queryAnalysisItemPage = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/fa_analyzer/page',
    method: 'post',
    data: params
  })
}

const deleteAnalysisItem = (ids) => {
  return monitorRequest({
    url: '/api/v1/monitor/fa_analyzer/' + ids,
    method: 'delete',
  })
}


const saveAnalysisItem = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/fa_analyzer',
    method: 'post',
    data: params
  })
}

const editAnalysisItem = (id, params) => {
  return monitorRequest({
    url: '/api/v1/monitor/fa_analyzer/' + id,
    method: 'put',
    data: params
  })
}

const getAnalysisItem = (id) => {
  return monitorRequest({
    url: '/api/v1/monitor/fa_analyzer/' + id,
    method: 'get',
  })
}

const getAnalysisItemsByMetaClass = (resourceClass) => {
  return monitorRequest({
    url: '/api/v1/monitor/fa_analyzer/resource_class/' + resourceClass,
    method: 'get',
  })
}
const getAnalysisItemConfigItemsByMetaClassAndIndicator = (resourceClass, indicator) => {
  return monitorRequest({
    url: '/api/v1/monitor/fa_analyzer/resource_class/' + resourceClass + '/indicator/' + indicator,
    method: 'get',
  })
}

export default {
  queryAnalysisItemPage,
  deleteAnalysisItem,
  saveAnalysisItem,
  editAnalysisItem,
  getAnalysisItem,
  getAnalysisItemsByMetaClass,
  getAnalysisItemConfigItemsByMetaClassAndIndicator
}
