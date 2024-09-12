import {monitorRequest} from '@/api/restful-api'

const getCloudData = () => {
  return monitorRequest({
    url: '/api/v1/monitor/zjm/cloud/getCloudData',
    method: 'get',
  })
}

export default {
  getCloudData
}
