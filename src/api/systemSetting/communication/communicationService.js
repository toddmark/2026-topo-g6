import { opsRequest } from '@/api/restful-api'

const queryCommunicationList = (params) => {
  return opsRequest({
    url: 'api/system/communicationList',
    method: 'get',
    params
  })
}

const saveCommunication = (params) => {
  return opsRequest({
    url: 'api/system/saveCommunication',
    method: 'post',
    data: params
  })
}
const testCommunication = (params) => {
  return opsRequest({
    url: 'api/system/testCommunication',
    method: 'post',
    data: params
  })
}

const startStopCommunication = (params) => {
  return opsRequest({
    url: 'api/system/startStopCommunication',
    method: 'get',
    data: params
  })
}



export default {
  queryCommunicationList,
  saveCommunication,
  testCommunication,
  startStopCommunication,
}
