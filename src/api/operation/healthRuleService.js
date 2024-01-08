import {monitorRequest} from '@/api/restful-api'

const baseUrl = "/api/v1/monitor/health/rule";
const queryRules = (params) => {
  return monitorRequest({
    url: baseUrl + '/list',
    method: 'post',
    data: params
  })
}

const getRule = (id) => {
  return monitorRequest({
    url: baseUrl + '/' + id,
    method: 'get'
  })
}

const addRule = (data) => {
  return monitorRequest({
    url: baseUrl,
    method: 'post',
    data: data
  })
}

const editRule = (data) => {
  return monitorRequest({
    url: baseUrl,
    method: 'put',
    data: data
  })
}

const delRule = (ids) => {
  let data = ids;
  if (!Array.isArray(ids)) {
    data = [ids]
  }
  return monitorRequest({
    url: baseUrl,
    method: 'delete',
    data: data
  })
}

const executeRule = (id) => {
  return monitorRequest({
    url: baseUrl + '/exec/' + id,
    method: 'put'
  })
}

export default {
  queryRules,
  getRule,
  addRule,
  editRule,
  delRule,
  executeRule
}
