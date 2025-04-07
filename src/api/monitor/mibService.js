import {monitorRequest} from '@/api/restful-api'
import server from '@/api/server.js'
import { getToken } from '@/utils/auth'

// mib文件详情
const getMibFileDetail = (baseId) => {
  return monitorRequest({
    url: '/api/v1/monitor/mib/get/base/'+baseId,
    method: 'get',
  })
}

//mib节点详情(文件夹/叶子节点)
const getMibDetail = (id) => {
  return monitorRequest({
    url: '/api/v1/monitor/mib/get/detail/'+id,
    method: 'get',
  })
}

const queryMibManufacture = () => {
  return monitorRequest({
    url: '/api/v1/monitor/mib/list',
    method: 'get',
  })
}

const queryAllMibTree = () => {
  return monitorRequest({
    url: '/api/v1/monitor/mib/listTree',
    method: 'get',
  })
}

const queryMibTree = (baseId) => {
  return monitorRequest({
    url: '/api/v1/monitor/mib/tree/' + baseId,
    method: 'get',
  })
}

const editMib = (baseId, manufacture) => {
  return monitorRequest({
    url: '/api/v1/monitor/mib/base/manufacture/' + baseId + '/' + manufacture,
    method: 'put',
  })
}

const deleteMib = (id) => {
  return monitorRequest({
    url: '/api/v1/monitor/mib/delete/base/'+id,
    method: 'delete',
  })
}

const uploadMibFile = (data, manufacture, initTrapAlarmConfig) => {
  return monitorRequest({
    url: '/api/v1/monitor/mib/import/file?manufacture=' + manufacture + '&initTrapAlarmConfig=' + initTrapAlarmConfig ,
    method: 'post',
    data: data
  })
}

const downloadMibFile = (baseId) => {
  const href = server.getServer().monitor + '/api/v1/monitor/mib/download/' + baseId
  let xhr = new XMLHttpRequest()
  xhr.open('POST', href, true)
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
  getMibFileDetail,
  getMibDetail,
  queryMibManufacture,
  queryAllMibTree,
  queryMibTree,
  editMib,
  deleteMib,
  uploadMibFile,
  downloadMibFile,
}
