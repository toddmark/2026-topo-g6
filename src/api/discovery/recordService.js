import { monitorRequest } from "@/api/restful-api";

const page = (params) => {
  return monitorRequest({
    url: "/api/v1/discovery/record/page",
    method: "post",
    data: params,
  });
};

const get = (id) => {
  return monitorRequest({
    url: "api/v1/discovery/record/" + id,
    method: "get",
  });
};

const tree = (id) => {
  return monitorRequest({
    url: "api/v1/discovery/record/tree/" + id,
    method: "get",
  });
};

const deletes = (ids) => {
  let data = ids;
  if (!Array.isArray(ids)) {
    data = [ids];
  }
  return monitorRequest({
    url: "/api/v1/discovery/record",
    method: "delete",
    data: data,
    timeout: 0,
  });
};

// const pageRecord = (id, meta) => {
//   return monitorRequest({
//     url: 'api/v1/discovery/record/result/'+id + "?metaClass=" + meta,
//     method: 'get',
//   })
// }

const getMessages = (id) => {
  return monitorRequest({
    url: "api/v1/discovery/record/message/" + id,
    method: "get",
  });
};

const pageRecord = (recordId, meta, params) => {
  return monitorRequest({
    url: "/api/v1/discovery/record/result/" + recordId + "/" + meta,
    method: "post",
    data: params,
  });
};

const imports = (ids) => {
  let params = ids;
  if (!Array.isArray(params)) {
    params = [params];
  }
  return monitorRequest({
    url: "/api/v1/discovery/record/import",
    method: "post",
    data: params,
  });
};

const importProgress = (params = {}) => {
  return monitorRequest({
    url: "/api/v1/discovery/record/getCurrentImportResult",
    method: "get",
    params,
  });
};

// 获取发现次数次数表
const queryOrders = (args = {}) => {
  const { recordId } = args;
  return monitorRequest({
    url: `/api/v1/discovery/record/sync/message/${recordId}`,
    method: "get",
  });
};

// 获取新设备同步信息次数
const queryNewDeviceOrders = (args = {}) => {
  const { recordId } = args;
  return monitorRequest({
    url: `/api/v1/monitor/newDevice/sync/message/${recordId}`,
    method: 'get',
  })
};

// 获取发现同步信息
const queryMessages = (args = {}) => {
  const {
    path: { recordId, orderId },
    data,
  } = args;
  return monitorRequest({
    url: `/api/v1/discovery/record/sync/message/${recordId}/${orderId}`,
    method: "post",
    data,
  });
};

// 获取新设备同步信息
const queryNewDeviceMessages = (args = {}) => {
  const {
    path: { recordId, orderId },
    data,
  } = args;
  return monitorRequest({
    url: `/api/v1/monitor/newDevice/sync/message/${recordId}/${orderId}`,
    method: "post",
    data,
  });
};

// 获取新设备入库失败列表
const queryNewDeviceFailedList = (args = {}) => {
  const {
    path: { recordId, orderId },
    data,
  } = args;
  return monitorRequest({
    url: `/api/v1/monitor/newDevice/sync/message/failed/${recordId}/${orderId}`,
    method: "post",
    data,
  });
};

// 获取新设备同步信息
const queryNewDeviceByDataId = (args = {}) => {
  const {
    path: { recordId, orderId, newDeviceId },
    data = {},
  } = args;
  return monitorRequest({
    url: `/api/v1/monitor/newDevice/sync/message/${recordId}/${orderId}/${newDeviceId}`,
    method: "post",
    data,
  });
};

// 入库失败再次入库
const importBySyncMessageStatus = (data = []) => {
  return monitorRequest({
    url: `/api/v1/discovery/record/importBySyncMessageStatus`,
    method: "post",
    data,
  });
};

const succeedLimit = (id) => {
  return monitorRequest({
    url: "api/v1/discovery/record/succeedLimit",
    method: "get",
  });
};

const ignoreSucceedLimit = (id) => {
  return monitorRequest({
    url: "api/v1/discovery/record/ignoreSucceedLimit",
    method: "get",
  });
};

export default {
  page,
  get,
  tree,
  deletes,
  pageRecord,
  getMessages,
  imports,
  importProgress,
  importBySyncMessageStatus,
  queryOrders,
  queryMessages,
  queryNewDeviceOrders,
  queryNewDeviceMessages,
  queryNewDeviceFailedList,
  queryNewDeviceByDataId,
  succeedLimit,
  ignoreSucceedLimit,
};
