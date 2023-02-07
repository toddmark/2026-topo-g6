import { opsRequest } from '@/api/restful-api'

const queryReportTemplateList = (params) => {
  return opsRequest({
    url: 'api/v1/report/template/list',
    method: 'post',
    data: params
  })
}
const queryReportTemplateById = (id) => {
  return opsRequest({
    url: 'api/v1/report/template/' + id,
    method: 'get',
  })
}

const delReportTemplate = (idList) => {
  return opsRequest({
    url: 'api/v1/report/template',
    method: 'delete',
    data: idList
  })
}

const editReportTemplate = (params) => {
  return opsRequest({
    url: 'api/v1/report/template',
    method: 'put',
    data: params
  })
}

const addReportTemplate = (params) => {
  return opsRequest({
    url: 'api/v1/report/template',
    method: 'post',
    data: params
  })
}

const previewReportTemplate = (id) => {
  return opsRequest({
    url: 'api/v1/report/template/view/' + id,
    method: 'get',
  })
}

export default {
  queryReportTemplateList,
  queryReportTemplateById,
  delReportTemplate,
  editReportTemplate,
  addReportTemplate,
  previewReportTemplate,
}