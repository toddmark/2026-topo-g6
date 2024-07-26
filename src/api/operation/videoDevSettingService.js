import {monitorRequest} from '@/api/restful-api'

const baseUrl = "/api/v1/monitor/camera/inspect/rule";

const querySettingList = (params) => {
  return monitorRequest({
    url: baseUrl + '/page',
    method: 'post',
    data: params
  })
}

const saveSetting = (params) => {
  return monitorRequest({
    url: baseUrl,
    method: 'post',
    data: params
  })
}

const editSetting = (params) => {
  return monitorRequest({
    url: baseUrl + '/' + params.id,
    method: 'put',
    data: params
  })
}

const deleteSetting = (idList) => {
  return monitorRequest({
    url: baseUrl,
    method: 'delete',
    data: idList
  })
}

const getSetting = (id) => {
  return monitorRequest({
    url: baseUrl + '/'+id,
    method: 'get',
  })
}

const executeSetting= (ruleId, appId) => {
  return monitorRequest({
    url: '/api/v1/monitor/camera/inspect/record/start/' + ruleId + '/'+ appId,
    method: 'post'
  })
}

export default {
  querySettingList,
  saveSetting,
  editSetting,
  deleteSetting,
  getSetting,
  executeSetting
}
