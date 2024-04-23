"use strict";
import { opsRequest } from "@/api/restful-api";

// 北向接口

// 分页查询
const queryOutboundList = (data) => {
  return opsRequest({
    url: "api/v1/pipeline/outbound/list",
    method: "post",
    data,
  });
};

// 新增
const addOutbound = (data) => {
  return opsRequest({
    url: "api/v1/pipeline/outbound",
    method: "post",
    data,
  });
};

// 编辑
const editOutbound = (data) => {
  return opsRequest({
    url: "api/v1/pipeline/outbound",
    method: "put",
    data,
  });
};

// 停用启用
const enableOutbound = (id) => {
  return opsRequest({
    url: `api/v1/pipeline/outbound/enable/${id}`,
    method: "put",
  });
};

// 删除
const deleteOutbound = (data) => {
  return opsRequest({
    url: "api/v1/pipeline/outbound",
    method: "delete",
    data,
  });
};

// 查询详情
const queryOutboundDetail = (id) => {
  return opsRequest({
    url: `api/v1/pipeline/outbound/${id}`,
    method: "get",
  });
};

// 分页查询
const queryRecordList = (data) => {
  return opsRequest({
    url: "api/v1/pipeline/outbound/record/list",
    method: "post",
    data,
  });
};

// 删除
const deleteRecord = (data) => {
  return opsRequest({
    url: "api/v1/pipeline/outbound/record",
    method: "delete",
    data,
  });
};

export default {
  queryOutboundList,
  addOutbound,
  editOutbound,
  enableOutbound,
  deleteOutbound,
  queryOutboundDetail,
  queryRecordList,
  deleteRecord,
};
