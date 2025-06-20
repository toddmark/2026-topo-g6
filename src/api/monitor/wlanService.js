import { monitorRequest } from "@/api/restful-api";

// 查询AC列表
export const queryAcList = (data) => {
  return monitorRequest({
    url: "/api/v1/monitor/wlan/ac/list",
    method: "post",
    data,
  });
};

// 查询AP列表
export const queryApList = (data) => {
  return monitorRequest({
    url: "/api/v1/monitor/wlan/ap/list",
    method: "post",
    data,
  });
};

// 查询SSID列表
export const querySsidList = (data) => {
  return monitorRequest({
    url: "/api/v1/monitor/wlan/ssid/list",
    method: "post",
    data,
  });
};

// 查询用户列表
export const queryCurrentUserList = (data) => {
  return monitorRequest({
    url: "/api/v1/monitor/wlan/user/list",
    method: "post",
    data,
  });
};

export default {
  queryAcList,
  queryApList,
  querySsidList,
  queryCurrentUserList,
};
