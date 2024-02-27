'use strict';
import {monitorRequest} from '@/api/restful-api'

const queryOfflineRulePage = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/offline/page',
    method: 'post',
    data: params
  })
}

const deleteOfflineRule = (ids) => {
  return monitorRequest({
    url: '/api/v1/monitor/offline/' + ids,
    method: 'delete',
  })
}


const saveOfflineRule = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/offline/create',
    method: 'post',
    data: params
  })
}

const editOfflineRule = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/offline/update',
    method: 'put',
    data: params
  })
}

const getOfflineRule = (id) => {
  return monitorRequest({
    url: '/api/v1/monitor/offline/'+id,
    method: 'get',
  })
}


const copyOfflineRule = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/offline/copy',
    method: 'post',
    data: params
  })
}

export default {
  queryOfflineRulePage,
  deleteOfflineRule,
  saveOfflineRule,
  editOfflineRule,
  getOfflineRule,
  copyOfflineRule
}
