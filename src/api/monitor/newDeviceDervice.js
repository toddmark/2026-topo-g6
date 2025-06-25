'use strict';
import {monitorRequest} from '@/api/restful-api'

const getNewDeviceConfig = (id) => {
  return monitorRequest({
    url: '/api/v1/monitor/newDevice/config',
    method: 'get',
  })
}

const getNewDeviceCount = (id) => {
  return monitorRequest({
    url: '/api/v1/monitor/newDevice/count',
    method: 'get',
  })
}

const saveNewDeviceConfig = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/newDevice/config/save',
    method: 'post',
    data: params
  })
}

const importNewDeviceToDB = (params = {}) => {
  const { id, topologyList = [] } = params;

  return monitorRequest({
    url: "api/v1/monitor/newDevice/confirm/" + id,
    method: "post",
    data: topologyList,
  });
}

const batchImportNewDeviceToDB = (data = {}) => {
  const { ids, topologyList = [] } = data;

  return monitorRequest({
    url: "api/v1/monitor/newDevice/confirm/batch",
    method: "post",
    data: { newDeviceIdList: ids, topologyList },
    timeout: 0,
  });
}

const queryNewDeviceList = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/newDevice/page',
    method: 'post',
    data: params
  })
}

const deleteNewDevice = (id) => {
  return monitorRequest({
    url: '/api/v1/monitor/newDevice/delete/'+id,
    method: 'delete',
  })
}


export default {
  getNewDeviceConfig,
  getNewDeviceCount,
  saveNewDeviceConfig,
  importNewDeviceToDB,
  batchImportNewDeviceToDB,
  queryNewDeviceList,
  deleteNewDevice
}
