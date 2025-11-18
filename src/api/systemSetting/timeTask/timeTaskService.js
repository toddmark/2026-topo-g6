
import server from '@/api/server.js'
import { ssoRequest } from '@/api/restful-api'
import { getToken } from '@/utils/auth'


const getPlanPage = (params) => {
  return ssoRequest({
    url: '/api/v1/task/plan/page',
    method: 'post',
    data: params
  })
}

const addTaskPlan = (params) => {
  return ssoRequest({
    url: '/api/v1/task/plan',
    method: 'post',
    data: params
  })
}

const updateTaskPlan = (id, params) => {
  return ssoRequest({
    url: `/api/v1/task/plan/${id}`,
    method: 'put',
    data: params
  })
}

const delTaskPlan = (params) => {
  return ssoRequest({
    url: '/api/v1/task/plan',
    method: 'delete',
    data: params
  })
}

const getTaskPlan = (id) => {
  return ssoRequest({
    url: `/api/v1/task/plan/${id}`,
    method: 'get',
  })
}

const executeTaskPlan = (id, samplingAppId) => {
  return ssoRequest({
    url: `/api/v1/task/plan/execute/${id}?samplingAppId=${samplingAppId}`,
    method: 'put',
  })
}

const updateStatusTaskPlan = (id, params) => {
  return ssoRequest({
    url: `/api/v1/task/plan/status/${id}`,
    method: 'put',
    data: params
  })
}

const delTaskRecord = (params) => {
  return ssoRequest({
    url: '/api/v1/task/record',
    method: 'delete',
    data: params
  })
}

const getTaskRecord = (id) => {
  return ssoRequest({
    url: `/api/v1/task/record/${id}`,
    method: 'get',
  })
}

const getTaskRecordPage = (params) => {
  return ssoRequest({
    url: '/api/v1/task/record/page',
    method: 'post',
    data: params
  })
}

const downloadRecord = (id) => {
  const href = server.getServer().ops + '/api/v1/task/record/download/' + id
  let xhr = new XMLHttpRequest()
  xhr.open('GET', href, true)
  xhr.setRequestHeader("token", getToken())
  xhr.responseType = 'blob'
  xhr.onload = function (e) {
    if (this.status == 200) {
      let fileName = null
      let contentDisposition = xhr.getResponseHeader('Content-disposition')
      if (contentDisposition) {
        fileName = window.decodeURI(contentDisposition.split('=')[1], 'UTF-8')
        if (fileName.indexOf(';') >= 0)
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


export default {
  getPlanPage,
  addTaskPlan,
  updateTaskPlan,
  delTaskPlan,
  getTaskPlan,
  executeTaskPlan,
  updateStatusTaskPlan,
  delTaskRecord,
  getTaskRecord,
  getTaskRecordPage,
  downloadRecord,
}
