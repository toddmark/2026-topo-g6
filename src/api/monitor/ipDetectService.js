import { monitorRequest } from "@/api/restful-api";
import server from '@/api/server.js'
import { getToken } from '@/utils/auth'

const queryIpDetectList = (model) => {
  return monitorRequest({
    url: "api/v1/monitor/ip_detect/page",
    method: "post",
    data: model,
  });
};

const saveIpDetect = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/ip_detect',
    method: 'post',
    data: params
  })
}

const getIpDetect = (id) => {
  return monitorRequest({
    url: '/api/v1/monitor/ip_detect/'+id,
    method: 'get',
  })
}

const deleteIpDetects = (ids) => {
  return monitorRequest({
    url: '/api/v1/monitor/ip_detect/'+ids,
    method: 'delete',
  })
}

const cancelDetect = (id) => {
  return monitorRequest({
    url: '/api/v1/monitor/ip_detect/cancel/' + id,
    method: 'post',
  })
}

const getDetectResultList = (id, params) => {
  return monitorRequest({
    url: '/api/v1/monitor/ip_detect/result/' + id,
    method: 'post',
    data: params
  })
}

const downloadDetect = (id) => {
  const href = server.getServer().monitor + '/api/v1/monitor/ip_detect/export/' + id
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
  queryIpDetectList,
  saveIpDetect,
  getIpDetect,
  deleteIpDetects,
  cancelDetect,
  downloadDetect,
  getDetectResultList
};
