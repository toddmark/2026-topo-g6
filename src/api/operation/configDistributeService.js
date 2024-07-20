"use strict";
import { monitorRequest } from "@/api/restful-api";

// finish 分页查询
const distributeList = (data) => {
  return monitorRequest({
    url: `/api/v1/monitor/config/distribute/list`,
    method: "post",
    data,
  });
};

// finish 通过id查询详情
const distributeItem = (params = {}) => {
  const { id } = params;

  return monitorRequest({
    url: `/api/v1/monitor/config/distribute/${id}`,
    method: "get",
  });
};

// finish 删除
const distributeDelete = (data) => {
  return monitorRequest({
    url: `/api/v1/monitor/config/distribute`,
    method: "delete",
    data,
  });
};

// 获取通道状态
const getChannelStatus = (data = {}) => {
  const { resourceId } = data;
  return monitorRequest({
    url: `/api/v1/monitor/config/distribute/getChannelStatus/${resourceId}`,
    method: "put",
    data,
    timeout: 0,
  });
};

// 执行下发脚本
const execScript = (data = {}) => {
  return monitorRequest({
    url: `/api/v1/monitor/config/distribute/execScript`,
    method: "put",
    data,
    timeout: 0,
  });
};

// 写保存
const saveConfig = (data = {}) => {
  return monitorRequest({
    url: `/api/v1/monitor/config/distribute/saveConfig`,
    method: "put",
    data,
  });
};

export default {
  distributeList,
  distributeItem,
  distributeDelete,
  getChannelStatus,
  execScript,
  saveConfig,
};
