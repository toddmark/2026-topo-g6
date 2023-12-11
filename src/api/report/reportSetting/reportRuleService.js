import { opsRequest } from '@/api/restful-api'

const queryReportRuleList = (params) => {
  return opsRequest({
    url: 'api/v1/report/rule/list',
    method: 'post',
    data: params
  })
}
const queryReportRuleById = (id) => {
  return opsRequest({
    url: 'api/v1/report/rule/' + id,
    method: 'get',
  })
}

const delReportRule = (idList) => {
  return opsRequest({
    url: 'api/v1/report/rule',
    method: 'delete',
    data: idList
  })
}

const editReportRule = (params) => {
  return opsRequest({
    url: 'api/v1/report/rule',
    method: 'put',
    data: params
  })
}

const addReportRule = (params) => {
  return opsRequest({
    url: 'api/v1/report/rule',
    method: 'post',
    data: params
  })
}

const enDisableReportRule = (id) => {
  return opsRequest({
    url: 'api/v1/report/rule/enable/' + id,
    method: 'put',
  })
}

const execReportRule = (id) => {
  return opsRequest({
    url: 'api/v1/report/rule/exec/' + id,
    method: 'put',
  })
}

const queryAllRule = () => {
  return opsRequest({
    url: 'api/v1/report/rule/queryAll',
    method: 'get',
  })
}

export default {
  queryReportRuleList,
  queryReportRuleById,
  delReportRule,
  editReportRule,
  addReportRule,
  enDisableReportRule,
  execReportRule,
  queryAllRule,
}