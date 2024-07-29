import {monitorRequest} from '@/api/restful-api'

const baseUrl = "/api/v1/monitor/camera/inspect/rule";

const queryRuleList = (params) => {
  return monitorRequest({
    url: baseUrl + '/page',
    method: 'post',
    data: params
  })
}

const saveRule = (params) => {
  return monitorRequest({
    url: baseUrl,
    method: 'post',
    data: params
  })
}

const editRule = (params) => {
  return monitorRequest({
    url: baseUrl + '/' + params.id,
    method: 'put',
    data: params
  })
}

const deleteRule = (idList) => {
  return monitorRequest({
    url: baseUrl,
    method: 'delete',
    data: idList
  })
}

const getRule = (id) => {
  return monitorRequest({
    url: baseUrl + '/'+id,
    method: 'get',
  })
}

const executeRule= (ruleId, appId) => {
  return monitorRequest({
    url: '/api/v1/monitor/camera/inspect/record/start/' + ruleId + '/'+ appId,
    method: 'post'
  })
}

export default {
  queryRuleList,
  saveRule,
  editRule,
  deleteRule,
  getRule,
  executeRule
}
