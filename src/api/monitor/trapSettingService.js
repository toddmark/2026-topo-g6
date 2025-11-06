'use strict';
import {monitorRequest} from '@/api/restful-api'
import server from '@/api/server.js'
import { getToken } from '@/utils/auth'

const queryTrapAlarmList = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/trap/alarm/config/list',
    method: 'post',
    data: params
  })
}

const deleteTrapAlarm = (idList) => {
  return monitorRequest({
    url: '/api/v1/monitor/trap/alarm/config',
    method: 'delete',
    data: idList
  })
}


const saveTrapAlarm = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/trap/alarm/config',
    method: 'post',
    data: params
  })
}

const editTrapAlarm = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/trap/alarm/config',
    method: 'put',
    data: params
  })
}

// 修改告警等级
const updateAlarmLevel = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/trap/alarm/config/updateAlarmLevel',
    method: 'put',
    data: params
  })
}

const enDisableTrapAlarm = (id) => {
  return monitorRequest({
    url: 'api/v1/monitor/trap/alarm/config/enable/' + id,
    method: 'put',
  })
}

const getTrapAlarm = (id) => {
  return monitorRequest({
    url: '/api/v1/monitor/trap/alarm/config/'+id,
    method: 'get',
  })
}

const editTrapSetting = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/trap/config',
    method: 'put',
    data: params
  })
}

// const getTrapSetting= () => {
//   return monitorRequest({
//     url: '/api/v1/monitor/trap/config/detail',
//     method: 'get',
//   })
// }

const queryTrapList = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/trap/list',
    method: 'post',
    data: params
  })
}

const deleteTrap = (idList) => {
  return monitorRequest({
    url: '/api/v1/monitor/trap',
    method: 'delete',
    data: idList
  })
}

const getTrap = (id) => {
  return monitorRequest({
    url: '/api/v1/monitor/trap/'+id,
    method: 'get',
  })
}

const getTrapTree = (id) => {
  return monitorRequest({
    url: '/api/v1/monitor/trap/tree',
    method: 'get',
  })
}

const getSetting = () => {
  return monitorRequest({
    url: '/api/v1/monitor/trap/setting',
    method: 'get',
  })
}

const updateSetting = (setting) => {
  return monitorRequest({
    url: '/api/v1/monitor/trap/setting',
    method: 'post',
    data: setting
  })
}

const getArchiveList = () => {
  return monitorRequest({
    url: '/api/v1/monitor/trap/backUpList',
    method: 'get',
  })
}
const getEventByResourceId = (resourceId) => {
  return monitorRequest({
    url: '/api/v1/monitor/trap/getEventByResourceId/' + resourceId,
    method: 'get',
  })
}

const downloadArchive = (params) => {
  return new Promise((resolve, reject) => {
    const href = server.getServer().monitor + '/api/v1/monitor/trap/download/' + params.fileName
    let xhr = new XMLHttpRequest()
    xhr.open('GET', href, true)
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

export default {
  queryTrapAlarmList,
  deleteTrapAlarm,
  saveTrapAlarm,
  editTrapAlarm,
  updateAlarmLevel,
  enDisableTrapAlarm,
  getTrapAlarm,
  editTrapSetting,
  // getTrapSetting,
  queryTrapList,
  deleteTrap,
  getTrap,
  getTrapTree,
  getSetting,
  updateSetting,
  getArchiveList,
  getEventByResourceId,
  downloadArchive,
}
