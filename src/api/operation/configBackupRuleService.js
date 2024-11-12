"use strict";
import { monitorRequest } from "@/api/restful-api";

// finish 新增
const addRule = (data) => {
  return monitorRequest({
    url: `/api/v1/monitor/config/backup/rule`,
    method: "post",
    data,
  });
};

// finish 编辑
const editRule = (data) => {
  return monitorRequest({
    url: `/api/v1/monitor/config/backup/rule`,
    method: "put",
    data,
  });
};

// finish 删除
const deleteRule = (data) => {
  return monitorRequest({
    url: `/api/v1/monitor/config/backup/rule`,
    method: "delete",
    data,
  });
};

// finish 通过id查询
const queryRule = (params = {}) => {
  const { id } = params;

  return monitorRequest({
    url: `/api/v1/monitor/config/backup/rule/${id}`,
    method: "get",
  });
};

// finish 停用/启用
const enable = (data = {}) => {
  const { id } = data;

  return monitorRequest({
    url: `/api/v1/monitor/config/backup/rule/enable/${id}`,
    method: "put",
  });
};

// finish 执行
const execRule = (params = {}) => {
  const { id, data } = params;

  return monitorRequest({
    url: `/api/v1/monitor/config/backup/rule/exec/${id}`,
    method: "put",
    data,
    timeout: 0,
  });
};

// finish 获取最近一次执行记录
const getLastTask = (data = {}) => {
  const { id } = data;

  return monitorRequest({
    url: `/api/v1/monitor/config/backup/rule/getLastTask/${id}`,
    method: "put",
  });
};

// finish 获取已选择资源ID列表
const getResourceIdList = () => {
  return monitorRequest({
    url: `/api/v1/monitor/config/backup/rule/getResourceIdList`,
    method: "get",
  });
};

// finish 分页查询
const queryRuleList = (data) => {
  return monitorRequest({
    url: `/api/v1/monitor/config/backup/rule/list`,
    method: "post",
    data,
  });
};

// finish 停止
const stopRule = (data = {}) => {
  const { id } = data;

  return monitorRequest({
    url: `/api/v1/monitor/config/backup/rule/stop/${id}`,
    method: "put",
    timeout: 0,
  });
};

// finish 测试
const testRule = (data = {}) => {
  return monitorRequest({
    url: `/api/v1/monitor/config/backup/rule/test`,
    method: "put",
    data,
    timeout: 0,
  });
};

export default {
  addRule,
  editRule,
  deleteRule,
  queryRule,
  enable,
  execRule,
  getLastTask,
  getResourceIdList,
  stopRule,
  testRule,
  queryRuleList,
};
