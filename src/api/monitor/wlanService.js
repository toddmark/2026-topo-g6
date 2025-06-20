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
  });
};

export default {
  wlanOverview,
  wlanApTopCpuUseRate,
  wlanApTopMemoryUseRate,
  wlanAcIfstream,
  wlanAcLinkTrend,
  wlanTopology,
};
