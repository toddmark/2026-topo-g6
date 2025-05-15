import { monitorRequest } from "@/api/restful-api";

const getConfig = () => {
  return monitorRequest({
    url: "api/v1/monitor/ip/config",
    method: "get"
  });
};

const setConfig  = (data) => {
  return monitorRequest({
    url: "api/v1/monitor/ip/config",
    method: "put",
    data,
  });
};

// 按IP查询IP规则
const getConfigByIp = (args = {}) => {
  const { ip } = args;

  return monitorRequest({
    url: `api/v1/monitor/ip/rule/${ip}`,
    method: "get",
  });
};

const page = (model) => {
  return monitorRequest({
    url: "api/v1/monitor/ip/rule",
    method: "post",
    data:model,
  });
};

export default {
  getConfig,
  setConfig,
  getConfigByIp,
  page,
};
