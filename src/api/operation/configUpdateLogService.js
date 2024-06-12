"use strict";
import { monitorRequest } from "@/api/restful-api";

const baseUrl = "/api/v1/monitor/config/update/log";

// finish 删除
const deleteLog = (data) => {
  return monitorRequest({
    url: `${baseUrl}`,
    method: "delete",
    data,
  });
};

// finish 分页查询
const queryLogList = (data) => {
  return monitorRequest({
    url: `${baseUrl}/list`,
    method: "post",
    data,
  });
};

export default {
  deleteLog,
  queryLogList,
};
