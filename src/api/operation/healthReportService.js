import {monitorRequest} from '@/api/restful-api'

const baseUrl = "/api/v1/monitor/health/report";
const queryReports = (params) => {
  return monitorRequest({
    url: baseUrl + '/list',
    method: 'post',
    data: params
  })
}

const delReport = (ids) => {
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

const getReport = (id) => {
  return monitorRequest({
    url: baseUrl + '/' + id,
    method: 'get'
  })
}

export default {
  queryReports,
  delReport,
  getReport
}
