import {monitorRequest} from '@/api/restful-api'

const queryAlarmList = (params) => {
  return monitorRequest({
    url: '/api/v1/alarm/page',
    method: 'post',
    data: params
  })
}

const deleteAlarm = (ids) => {
  return monitorRequest({
    url: '/api/v1/alarm/'+ids,
    method: 'delete',
  })
}

const getAlarm = (id) => {
  return monitorRequest({
    url: '/api/v1/alarm/'+id,
    method: 'get',
  })
}

const getAlarmCount = (params) => {
  var urlParam = "";
  if (params.resourceId != null) {
    urlParam += 'resourceId=' + params.resourceId
  }
  if (params.detectorId != null) {
    if(urlParam != '') {
      urlParam = urlParam + '&'
    }
    urlParam += 'detectorId=' + params.detectorId
  }
  if (params.alarmType != null) {
    if(urlParam != '') {
      urlParam = urlParam + '&'
    }
    urlParam += 'detectorId=' + params.alarmType
  }
  if(urlParam != '') {
    urlParam = '?' + urlParam
  }
  return monitorRequest({
    url: '/api/v1/alarm/count' + urlParam,
    method: 'get',
  })
}

const saveAlarm = (params) => {
  return monitorRequest({
    url: '/api/v1/alarm',
    method: 'post',
    data: params
  })
}

const confirmAlarm = (params) => {
  return monitorRequest({
    url: '/api/v1/alarm/confirm',
    method: 'post',
    data: params
  })
}

const recoverAlarm = (ids) => {
  return monitorRequest({
    url: '/api/v1/alarm/recover/'+ids,
    method: 'post',
  })
}

export default {
  queryAlarmList,
  deleteAlarm,
  getAlarm,
  getAlarmCount,
  saveAlarm,
  confirmAlarm,
  recoverAlarm
}
