import { opsRequest } from '@/api/restful-api'

const queryDashboardList = (params) => {
  return opsRequest({
    url: '/api/v1/index/dashboard/list',
    method: 'post',
    data: params
  })
}
const queryAllDashboard = (type) => {
  return opsRequest({
    url: '/api/v1/index/dashboard/queryList/' + type,
    method: 'get',
  })
}

const queryDashboardById = (id) => {
  return opsRequest({
    url: '/api/v1/index/dashboard/' + id,
    method: 'get',
  })
}

const queryDashboardByName = (name) => {
  return opsRequest({
    url: '/api/v1/index/dashboard/getByName/' + name,
    method: 'get',
  })
}

const delDashboard = (idList) => {
  return opsRequest({
    url: 'api/v1/index/dashboard',
    method: 'delete',
    data: idList
  })
}

const editDashboard = (params) => {
  return opsRequest({
    url: 'api/v1/index/dashboard',
    method: 'put',
    data: params
  })
}

const renameDashboard = (params) => {
  return opsRequest({
    url: 'api/v1/index/dashboard/editLabel',
    method: 'put',
    data: params
  })
}

const addDashboard= (params) => {
  return opsRequest({
    url: 'api/v1/index/dashboard',
    method: 'post',
    data: params
  })
}

export default {
  queryDashboardList,
  queryAllDashboard,
  queryDashboardById,
  queryDashboardByName,
  delDashboard,
  editDashboard,
  addDashboard,
  renameDashboard,
}