import { opsRequest } from '@/api/restful-api'

const queryCommunicationList = (params) => {
  return opsRequest({
    url: '/api/v1/notice/channel/list',
    method: 'get',
    params
  })
}

const queryCommunication = (id) => {
  return opsRequest({
    url: '/api/v1/notice/channel/' + id,
    method: 'get',
  })
}

const saveCommunication = (params) => {
  return opsRequest({
    url: '/api/v1/notice/channel',
    method: 'put',
    data: params
  })
}

const testCommunication = (params) => {
  return opsRequest({
    url: '/api/v1/notice/channel/test',
    method: 'post',
    data: params
  })
}

const startStopCommunication = (id) => {
  return opsRequest({
    url: '/api/v1/notice/channel/' + id,
    method: 'put',
  })
}

// 通过code查询
const queryByCode = (args = {}) => {
  const { code } = args;
  return opsRequest({
    url: `/api/v1/notice/channel/queryByCode/${code}`,
    method: "get",
  });
};

export default {
  queryCommunicationList,
  queryCommunication,
  saveCommunication,
  testCommunication,
  startStopCommunication,
  queryByCode,
}
