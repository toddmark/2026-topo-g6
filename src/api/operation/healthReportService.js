import {monitorRequest} from '@/api/restful-api'

const queryReports = (params) => {
  return monitorRequest({
    url: '/api/v1/health/report/page',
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
    url: '/api/v1/health/report',
    method: 'delete',
    data: data
  })
}

const getReport = (id) => {
  return monitorRequest({
    url: '/api/v1/health/report/' + id,
    method: 'get'
  })
}

export default {
  queryReports,
  delReport,
  getReport
}
