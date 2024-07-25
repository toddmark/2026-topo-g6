"use strict";
import { monitorRequest } from "@/api/restful-api";

// finish 删除
const deleteLog = (data) => {
  return monitorRequest({
    url: `/api/v1/monitor/config/update/log`,
    method: "delete",
    data,
  });
};

// finish 分页查询
const queryLogList = (data) => {
  return monitorRequest({
    url: `/api/v1/monitor/config/update/log/list`,
    method: "post",
    data,
  });
};

// 通过ID查询
const queryLogDetail = (data = {}) => {
  const { id, ...params } = data;
  return monitorRequest({
    url: `/api/v1/monitor/config/update/log/${id}`,
    method: "get",
    params,
  });
};

export default {
  deleteLog,
  queryLogList,
  queryLogDetail,
};
