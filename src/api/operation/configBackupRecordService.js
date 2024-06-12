"use strict";
import { monitorRequest } from "@/api/restful-api";

const baseUrl = "/api/v1/monitor/config/backup/record";

// finish 删除
const deleteRecord = (data) => {
  return monitorRequest({
    url: `${baseUrl}`,
    method: "delete",
    data,
  });
};

// finish 通过id查询
const queryRecord = (params = {}) => {
  const { id } = params;

  return monitorRequest({
    url: `${baseUrl}/${id}`,
    method: "get",
  });
};

// finish 分页查询
const queryRecordList = (data) => {
  return monitorRequest({
    url: `${baseUrl}/list`,
    method: "post",
    data,
  });
};

// finish 设置为基线
const setBaseline = (data = {}) => {
  const { id } = data;

  return monitorRequest({
    url: `${baseUrl}/setBaseline/${id}`,
    method: "put",
  });
};

export default {
  deleteRecord,
  queryRecord,
  queryRecordList,
  setBaseline,
};
