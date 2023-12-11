import { opsRequest } from '@/api/restful-api'
import server from '@/api/server.js'
import { getToken } from '@/utils/auth'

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

const uploadReportTemplateFile = (data) => {
  return opsRequest({
    url: '/api/v1/report/template/upload',
    method: 'post',
    data: data
  })
}

const downloadReportTemplateFile = (baseId) => {
  const href = server.getServer().ops + '/api/v1/report/template/download/' + baseId
  let xhr = new XMLHttpRequest()
  xhr.open('get', href, true)
  xhr.setRequestHeader("token", getToken())
  xhr.responseType ='blob'
  xhr.onload = function (e){
    if(this.status == 200){
      let fileName = null
      let contentDisposition = xhr.getResponseHeader('Content-disposition')
      if(contentDisposition) {
        fileName = window.decodeURI(contentDisposition.split('=')[1], 'UTF-8')
        if(fileName.indexOf(';')>=0)
          fileName = fileName.substring(0, fileName.indexOf(';'))
      }
      let blob = this.response
      let a = document.createElement('a')
      let url = URL.createObjectURL(blob)
      a.href = url
      a.target = "_blank"
      fileName && (a.download = fileName)
      a.click()
      window.URL.revokeObjectURL(url)
    }
  }
  //发送请求
  xhr.send()
}

export default {
  queryReportTemplateList,
  queryReportTemplateById,
  delReportTemplate,
  editReportTemplate,
  addReportTemplate,
  previewReportTemplate,
  uploadReportTemplateFile,
  downloadReportTemplateFile,
}