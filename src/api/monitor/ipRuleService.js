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
  page,
};
