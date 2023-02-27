import { opsRequest } from '@/api/restful-api'
import server from '@/api/server.js'

const queryReportItemsList = (params) => {
  return opsRequest({
    url: 'api/v1/report/record/list',
    method: 'post',
    data: params
  })
}
const queryReportItemsById = (id) => {
  return opsRequest({
    url: 'api/v1/report/record/' + id,
    method: 'get',
  })
}
const previewRecord = (id) => {
  return opsRequest({
    url: 'api/v1/report/record/view/' + id,
    method: 'get',
  })
}
const queryByRuleName = (reportRuleName) => {
  return opsRequest({
    url: 'api/v1/report/record/queryByRuleName',
    method: 'get',
    params: {
      reportRuleName
    }
  })
}
const downloadRecord = (id, type) => {
  const href = server.getServer().ops + '/api/v1/report/record/download/' + id + '/' + type
  const a = document.createElement('a')
  a.href = href
  a.click()
}
const delReportItems = (idList) => {
  return opsRequest({
    url: 'api/v1/report/record',
    method: 'delete',
    data: idList
  })
}



export default {
  queryReportItemsList,
  queryReportItemsById,
  previewRecord,
  queryByRuleName,
  downloadRecord,
  delReportItems,
}