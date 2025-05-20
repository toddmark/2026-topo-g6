import { cmdbRequest } from '@/api/restful-api'

const queryIpList = (params) => {
  return cmdbRequest({
    url: 'api/v1/ip/object/page',
    method: 'post',
    data: params
  })
}

const getIp = (data) => {
  return cmdbRequest({
    url: 'api/v1/ip/object/detail',
    method: 'post',
    data: data
  })
}

const deleteIp = (ids) => {
  return cmdbRequest({
    url: '/api/v1/ip/object/'+ids,
    method: 'delete',
  })
}

const queryIpStatusHistory = (data) => {
  return cmdbRequest({
    url: "api/v1/ip/manager/status/his",
    method: "post",
    data,
  });
};

// 获取IP管理列表
const queryManagerPage = (data) => {
  return cmdbRequest({
    url: 'api/v1/ip/manager/page',
    method: 'post',
    data,
  })
}

// 获取IP管理历史列表
const queryHistoryPage = (data) => {
  return cmdbRequest({
    url: 'api/v1/ip/manager/history/page',
    method: 'post',
    data,
  })
}

export default {
  queryIpList,
  deleteIp,
  getIp,
  queryIpStatusHistory,
  queryManagerPage,
  queryHistoryPage,
}
