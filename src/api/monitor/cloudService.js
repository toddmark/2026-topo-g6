import { monitorRequest } from "@/api/restful-api";

const getCloudData = () => {
  return monitorRequest({
    url: "/api/v1/monitor/zjm/cloud/getCloudData",
    method: "get",
  });
};

const queryCloudData = (params = {}) => {
  return monitorRequest({
    url: "/api/v1/monitor/zjm/cloud/queryCloudData",
    method: "get",
    params,
  });
};

export default {
  getCloudData,
  queryCloudData,
};
