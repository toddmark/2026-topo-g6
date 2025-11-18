
'use strict';
import server from "@/api/server.js";
import { getToken } from '@/utils/auth'
import { monitorRequest } from '@/api/restful-api'

const create = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/storm',
    method: 'post',
    data: params
  })
}

const edit = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/storm',
    method: 'put',
    data: params
  })
}

// 编辑风暴告警等级
const updateAlarmLevel = (data) => {
  return monitorRequest({
    url: '/api/v1/monitor/storm/updateAlarmLevel',
    method: 'put',
    data,
  })
}


const deleteItem = (ids) => {
  return monitorRequest({
    url: `/api/v1/monitor/storm/${ids}`,
    method: 'delete',
  })
}

const enable = (id) => {
  return monitorRequest({
    url: `/api/v1/monitor/storm/enable/config/${id}`,
    method: 'put',
  })
}

const getInfo = (id) => {
  return monitorRequest({
    url: `/api/v1/monitor/storm/get/${id}`,
    method: 'get',
  })
}

const getNodeInfo = (params) => {
  return monitorRequest({
    url: `/api/v1/monitor/storm/node/data`,
    method: 'post',
    data: params,
  })
}

const page = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/storm/page',
    method: 'post',
    data: params
  })
}

const test = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/storm/test',
    method: 'post',
    data: params
  })
}

const stormAlarmPage = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/storm/alarm/page',
    method: 'post',
    data: params
  })
}

const stormAlarmById = (id) => {
  return monitorRequest({
    url: `/api/v1/monitor/storm/alarm/get/${id}`,
    method: 'get',
  })
}

//风暴播放 - 资源以及链路数据
const playStormAlarmById = (alarmId) => {
  return monitorRequest({
    url: `/api/v1/monitor/storm/alarm/storm/topology/${alarmId}`,
    method: 'get',
  })
}

// 获取交换机互联端口
const linkData = (data) => {
  return monitorRequest({
    url: '/api/v1/monitor/storm/node/link/data',
    method: 'post',
    data,
  })
};

// 导出
const exportRules = (params) => {
  return new Promise((resolve, reject) => {
    const href = server.getServer().cmdb + '/api/v1/monitor/storm/export'
    let xhr = new XMLHttpRequest()
    xhr.open('POST', href, true)
    xhr.setRequestHeader("token", getToken())
    xhr.responseType = 'blob'
    xhr.timeout = 30000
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
        let url = URL.createObjectURL(blob)
        a.href = url
        a.target = "_blank"
        fileName && (a.download = fileName)
        a.click()
        window.URL.revokeObjectURL(url)
        resolve()
      } else {
        reject(this.message)
      }
    }
    //发送请求
    xhr.send(JSON.stringify(params))
  })
}

const importRule = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/storm/import',
    method: 'post',
    data: params
  })
}

const importZip = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/storm/import/zip',
    method: 'post',
    data: params
  })
}

export default {
  create,
  edit,
  updateAlarmLevel,
  deleteItem,
  enable,
  getInfo,
  getNodeInfo,
  page,
  test,
  stormAlarmPage,
  stormAlarmById,
  playStormAlarmById,
  linkData,
  exportRules,
  importRule,
  importZip,
}
