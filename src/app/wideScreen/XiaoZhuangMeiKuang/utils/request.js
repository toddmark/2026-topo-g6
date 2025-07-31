import {monitorRequest} from "@/api/restful-api";

export const queryOnlineRate = (name) => {
  return monitorRequest({
    url: "/api/v1/customized/zjm/board/onlineRate/" + name,
    method: "get"
  });
}

export const queryAlarm = (name) => {
  return monitorRequest({
    url: "/api/v1/customized/zjm/board/alarm/" + name,
    method: "get"
  });
}

export const queryPeak = (name, item) => {
  return monitorRequest({
    url: "/api/v1/customized/zjm/board/peak/" + name + "/" + item,
    method: "get"
  });
}
