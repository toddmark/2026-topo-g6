import { monitorRequest } from "@/api/restful-api";

const wlanOverview = (params) => {
  return monitorRequest({
    url: "/api/v1/monitor/wlan/overview",
    method: "post",
    data: params,
  });
};

const wlanApTopCpuUseRate = (params) => {
  return monitorRequest({
    url: "/api/v1/monitor/wlan/ap/top/cpuUseRate",
    method: "post",
    data: params,
  });
};

const wlanApTopMemoryUseRate = (params) => {
  return monitorRequest({
    url: "/api/v1/monitor/wlan/ap/top/memoryUseRate",
    method: "post",
    data: params,
  });
};

const wlanAcIfstream = (params) => {
  return monitorRequest({
    url: "/api/v1/monitor/wlan/ac/ifstream",
    method: "post",
    data: params,
  });
};

const wlanAcLinkTrend = (params) => {
  return monitorRequest({
    url: "/api/v1/monitor/wlan/ac/linkTrend",
    method: "post",
    data: params,
  });
};

const wlanTopology = (params) => {
  return monitorRequest({
    url: "/api/v1/monitor/wlan/topology",
    method: "post",
    data: params,
  })
}

t // 查询AC列表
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
  wlanOverview,
  wlanApTopCpuUseRate,
  wlanApTopMemoryUseRate,
  wlanAcIfstream,
  wlanAcLinkTrend,
  wlanTopology,
  queryAcList,
  queryApList,
  querySsidList,
  queryCurrentUserList,
};
