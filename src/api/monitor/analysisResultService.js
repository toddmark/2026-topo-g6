'use strict';
import {monitorRequest} from '@/api/restful-api'

const queryAnalysisResultPage = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/fa_report/page',
    method: 'post',
    data: params
  })
}

const deleteAnalysisResult = (ids) => {
  return monitorRequest({
    url: '/api/v1/monitor/fa_report/' + ids,
    method: 'delete',
  })
}

const getAnalysisResult = (id) => {
  return monitorRequest({
    url: '/api/v1/monitor/fa_report/'+id,
    method: 'get',
  })
}
const getFlowByUuid = (reportId, instanceUuid) => {
  return monitorRequest({
    url: 'api/v1/monitor/fa_report/' + reportId + '/flow/'+instanceUuid,
    method: 'get',
  })
}

export default {
  queryAnalysisResultPage,
  deleteAnalysisResult,
  getAnalysisResult,
  getFlowByUuid
}
