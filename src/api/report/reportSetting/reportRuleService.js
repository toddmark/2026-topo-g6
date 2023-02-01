import { opsRequest } from '@/api/restful-api'

const queryReportRuleList = (params) => {
  return opsRequest({
    url: 'api/v1/report/rule/list',
    method: 'post',
    params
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
    params: {
      idList
    }
  })
}

const editReportRule = (params) => {
  return opsRequest({
    url: 'api/v1/report/rule',
    method: 'put',
    params
  })
}

const addReportRule = (params) => {
  return opsRequest({
    url: 'api/v1/report/rule',
    method: 'post',
    params
  })
}

const enDisableReportRule = (id) => {
  return opsRequest({
    url: 'api/v1/report/rule/enable' + id,
    method: 'put',
  })
}

const execReportRule = (id) => {
  return opsRequest({
    url: 'api/v1/report/rule/exec' + id,
    method: 'put',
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
}