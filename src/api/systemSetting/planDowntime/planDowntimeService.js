import { ssoRequest } from "@/api/restful-api";

const queryPlanDowntime = (config) => {
  return ssoRequest({
    url: "/systemSetting/planDowntime/queryPlanDowntime",
    method: "post",
    data: config,
  });
};

const savePlanDowntime = (data) => {
  return ssoRequest({
    url: "/systemSetting/planDowntime/save",
    method: "post",
    data: data,
  });
};

const deletePlanDowntime = (ids) => {
  return ssoRequest({
    url: "/systemSetting/planDowntime/delete",
    method: "post",
    data: ids,
  });
};

export default {
  queryPlanDowntime,
  savePlanDowntime,
  deletePlanDowntime
};
