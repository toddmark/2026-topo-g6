
import { ssoRequest } from '@/api/restful-api'


const getPlanPage = (params) => {
  return ssoRequest({
    url: '/api/v1/task/plan/page',
    method: 'post',
    data: params
  })
}

const addTaskPlan = (params) => {
  return ssoRequest({
    url: '/api/v1/task/plan',
    method: 'post',
    data: params
  })
}

const updateTaskPlan = (id, params) => {
  return ssoRequest({
    url: `/api/v1/task/plan/${id}`,
    method: 'put',
    data: params
  })
}

const delTaskPlan = (params) => {
  return ssoRequest({
    url: '/api/v1/task/plan',
    method: 'delete',
    data: params
  })
}

const getTaskPlan = (id) => {
  return ssoRequest({
    url: `/api/v1/task/plan/${id}`,
    method: 'get',
  })
}

const executeTaskPlan = (id,samplingAppId) => {
  return ssoRequest({
    url: `/api/v1/task/plan/execute/${id}?samplingAppId=${samplingAppId}`,
    method: 'put',
  })
}

const updateStatusTaskPlan = (id, params) => {
  return ssoRequest({
    url: `/api/v1/task/plan/status/${id}`,
    method: 'put',
    data: params
  })
}

const delTaskRecord = (params) => {
  return ssoRequest({
    url: '/api/v1/task/record',
    method: 'delete',
    data: params
  })
}

const getTaskRecord = (id) => {
  return ssoRequest({
    url: `/api/v1/task/record/${id}`,
    method: 'get',
  })
}

const getTaskRecordPage = (params) => {
  return ssoRequest({
    url: '/api/v1/task/record/page',
    method: 'post',
    data: params
  })
}



export default {
  getPlanPage,
  addTaskPlan,
  updateTaskPlan,
  delTaskPlan,
  getTaskPlan,
  executeTaskPlan,
  updateStatusTaskPlan,
  delTaskRecord,
  getTaskRecord,
  getTaskRecordPage,
}
