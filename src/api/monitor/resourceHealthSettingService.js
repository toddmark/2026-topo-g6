import {monitorRequest} from '@/api/restful-api'

const baseUrl = "/api/v1/monitor/resource/fitness";
const getSettings = (metaClass) => {
  return monitorRequest({
    url: baseUrl + "/config/" + metaClass,
    method: 'get'
  })
}

const saveSettings = (metaClass, data) => {
  return monitorRequest({
    url: baseUrl + "/config/",
    method: 'put',
    data: data
  })
}

const getResourceFitness = (resourceId) => {
  return monitorRequest({
    url: baseUrl + "/" + resourceId,
    method: 'get'
  })
}

export default {
  getSettings,
  saveSettings,
  getResourceFitness
}
