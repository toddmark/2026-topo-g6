"use strict";
import { monitorRequest } from "@/api/restful-api";

const baseUrl = "/api/v1/monitor/config/backup/resource";

// finish 删除
const deleteResource = (data) => {
  return monitorRequest({
    url: `${baseUrl}`,
    method: "delete",
    data,
  });
};

// finish 查询监控规则
const getMonitor = () => {
  return monitorRequest({
    url: `${baseUrl}/getMonitor`,
    method: "get",
  });
};

// finish 分页查询
const queryResourceList = (data) => {
  return monitorRequest({
    url: `${baseUrl}/list`,
    method: "post",
    data,
  });
};

// finish 编辑检测规则
const saveMonitor = (data = {}) => {
  return monitorRequest({
    url: `${baseUrl}/saveMonitor`,
    method: "post",
    data,
  });
};

export default {
  deleteResource,
  getMonitor,
  queryResourceList,
  saveMonitor,
};
