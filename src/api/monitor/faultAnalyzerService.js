'use strict';
import {monitorRequest} from '@/api/restful-api'

const queryFaultAnalyzerPage = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/fa_pkg/page',
    method: 'post',
    data: params
  })
}

const queryFaultAnalyzerPageByResourceClass = (resourceClass,params) => {
  return monitorRequest({
    url: '/api/v1/monitor/fa_pkg/resource_class/'+resourceClass,
    method: 'post',
    data: params
  })
}

const deleteFaultAnalyzer = (ids) => {
  return monitorRequest({
    url: '/api/v1/monitor/fa_pkg/' + ids,
    method: 'delete',
  })
}


const saveFaultAnalyzer = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/fa_pkg',
    method: 'post',
    data: params
  })
}

const editFaultAnalyzer = (id, params) => {
  return monitorRequest({
    url: '/api/v1/monitor/fa_pkg/' + id,
    method: 'put',
    data: params
  })
}

const getFaultAnalyzer = (id) => {
  return monitorRequest({
    url: '/api/v1/monitor/fa_pkg/'+id,
    method: 'get',
  })
}

const getFaultAnalyzerConfig = () => {
  return monitorRequest({
    url: '/api/v1/monitor/fa_pkg/config',
    method: 'get',
  })
}

const saveFaultAnalyzerConfig = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/fa_pkg/config',
    method: 'post',
    data: params
  })
}

const testFaultAnalyzerConfig = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/fa_pkg/config/test',
    method: 'post',
    data: params
  })
}

export default {
  queryFaultAnalyzerPage,
  queryFaultAnalyzerPageByResourceClass,
  deleteFaultAnalyzer,
  saveFaultAnalyzer,
  editFaultAnalyzer,
  getFaultAnalyzer,
  getFaultAnalyzerConfig,
  saveFaultAnalyzerConfig,
  testFaultAnalyzerConfig,
}
