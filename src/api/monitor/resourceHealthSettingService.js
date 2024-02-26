import {monitorRequest} from '@/api/restful-api'

const baseUrl = "/monitor/api/v1/monitor/resource/fitness/config";
const getSettings = (metaClass) => {
  return monitorRequest({
    url: baseUrl + "/" + metaClass,
    method: 'get'
  })
}

const saveSettings = (metaClass, data) => {
  return monitorRequest({
    url: baseUrl,
    method: 'put',
    data: data
  })
}

const getResourceFitness = (resourceId) => {
  return monitorRequest({
    url: baseUrl+"/"+resourceId,
    method: 'get'
  })
}

export default {
  getSettings,
  saveSettings,
  getResourceFitness
}
