"use strict";
import { monitorRequest } from "@/api/restful-api";

const getTools = (meta) => {
  return monitorRequest({
    url: "/api/v1/tool/getByMeta?meta=" + meta,
    method: "get",
  });
};

const executeTool = (params) => {
  return monitorRequest({
    url: "/api/v1/tool/execute",
    method: "post",
    data: params,
  });
};

const checkConnection = ({ params, data }) => {
  const { appId, type } = params;

  return monitorRequest({
    url: `/api/v1/tool/${appId}/${type}/checkConnection`,
    method: "post",
    data,
    timeout: 0,
  });
};

// 连通测试
const checkConnectionByIp = (args = {}) => {
  const { params } = args;

  return monitorRequest({
    url: `/api/v1/tool/checkConnectionByIp`,
    method: "post",
    params,
    timeout: 0,
  });
};

const testConnection = (resourceId, credentialId) => {
  return monitorRequest({
    url: `/api/v1/tool/checkConnection/${resourceId}/${credentialId}`,
    method: "post",
    data: {},
  });
};

const updateConfig = (params) => {
  return monitorRequest({
    url: "/api/v1/tool/config",
    method: "put",
    data: params,
  });
};

const getConfig = (metaClass) => {
  return monitorRequest({
    url: `/api/v1/tool/config/${metaClass}`,
    method: "get",
  });
};

const getContextMenu = (metaClass) => {
  return monitorRequest({
    url: `/api/v1/tool/contextMenu/${metaClass}`,
    method: "get",
  });
};

const openCamera = ({ params, data }) => {
  return monitorRequest({
    url: `/api/v1/tool/onvif/openCamera`,
    method: "post",
    params,
    data,
    timeout: 0,
  });
};

// 关闭视频流
const closeCamera = ({ params = {}, data = {} }) => {
  return monitorRequest({
    url: `/api/v1/tool/onvif/closeCamera`,
    method: "put",
    params,
    data,
    timeout: 0,
  });
};

// 视频流保活
const keepAlive = ({ params = {}, data = {} }) => {
  const { token, ...restParams } = params;

  return monitorRequest({
    url: `/api/v1/tool/onvif/keepAlive/${token}`,
    method: "post",
    params: restParams,
    data,
    timeout: 0,
  });
};

export default {
  getTools,
  executeTool,
  checkConnection,
  checkConnectionByIp,
  testConnection,
  updateConfig,
  getConfig,
  getContextMenu,
  openCamera,
  closeCamera,
  keepAlive,
};
