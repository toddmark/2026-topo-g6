import { opsRequest } from '@/api/restful-api'
import server from '@/api/server.js'
import { getToken } from '@/utils/auth'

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
  let xhr = new XMLHttpRequest()
  xhr.open('GET', href, true)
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
      //创键临时url对象
      let url = URL.createObjectURL(blob)
      a.href = url
      a.target = "_blank"
      fileName && (a.download = fileName)
      a.click()
      //释放之前创建的URL对象
      window.URL.revokeObjectURL(url)
    }
  }
  //发送请求
  xhr.send()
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