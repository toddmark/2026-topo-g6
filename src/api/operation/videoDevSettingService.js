import {monitorRequest} from '@/api/restful-api'

const baseUrl = "/api/v1/monitor/health/category";
const getSettings = () => {
  return monitorRequest({
    url: baseUrl+"/detail",
    method: 'get'
  })
}

const saveSettings = (data) => {
  return monitorRequest({
    url: baseUrl,
    method: 'put',
    data: data
  })
}

export default {
  getSettings,
  saveSettings
}
