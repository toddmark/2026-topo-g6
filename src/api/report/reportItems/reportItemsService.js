import { opsRequest } from '@/api/restful-api'

const queryReportItemsList = (params) => {
  return opsRequest({
    url: 'api/v1/report/record/list',
    method: 'post',
    params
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
  return opsRequest({
    url: 'api/v1/report/record/' + id + '/' + type,
    method: 'get',
    responseType: 'blob',
  }).then(res => {
    const href = URL.createObjectURL(res.data)
    const a = document.createElement('a')
    a.href = href
    a.click()
  })
}
const delReportItems = (idList) => {
  return opsRequest({
    url: 'api/v1/report/record',
    method: 'delete',
    params: {
      idList
    }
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