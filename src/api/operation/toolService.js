'use strict';
import { monitorRequest } from '@/api/restful-api'

const getTools = (meta) => {
  return monitorRequest({
    url: '/api/v1/tool/getByMeta?meta=' + meta,
    method: 'get'
  })
}

const executeTool = (params) => {
  return monitorRequest({
    url: '/api/v1/tool/execute',
    method: 'post',
    data: params
  })
}

const checkConnection = ({ params, data }) => {
  const { appId, type } = params;

  return monitorRequest({
    url: `/api/v1/tool/${appId}/${type}/checkConnection`,
    method: 'post',
    data,
  })
};

const testConnection = (resourceId, credentialId) => {
  return monitorRequest({
    url: `/api/v1/tool/checkConnection/${resourceId}/${credentialId}`,
    method: 'post',
    data: {},
  })
};

const updateConfig = (params) => {
  return monitorRequest({
    url: '/api/v1/tool/config',
    method: 'put',
    data: params
  })
}

const getConfig = (metaClass) => {
  return monitorRequest({
    url: `/api/v1/tool/config/${metaClass}`,
    method: 'get',
  })
}

const getContextMenu = (metaClass) => {
  return monitorRequest({
    url: `/api/v1/tool/contextMenu/${metaClass}`,
    method: 'get'
  })
}

const openCamera = ({ params, data }) => {
  return monitorRequest({
    url: `/api/v1/tool/onvif/openCamera`,
    method: 'post',
    params,
    data,
    timeout: 0,
  })
};


export default {
  getTools,
  executeTool,
  checkConnection,
  testConnection,
  updateConfig,
  getConfig,
  getContextMenu,
  openCamera,
}
