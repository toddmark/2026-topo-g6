import { monitorRequest } from '@/api/restful-api'

const baseUrl = "/api/v1/monitor/camera/inspect/config";

const editSetting = (params) => {
  return monitorRequest({
    url: baseUrl,
    method: 'put',
    data: params
  })
}

const getSetting = () => {
  return monitorRequest({
    url: baseUrl,
    method: 'get',
  })
}

export default {
  editSetting,
  getSetting
}
