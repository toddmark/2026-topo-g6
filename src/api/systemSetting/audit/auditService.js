"use strict";
import { ssoRequest } from "@/api/restful-api";

const queryAudit = (model) => {
  return ssoRequest({
    url: "api/v1/sso/log/list",
    method: "post",
    data: model,
  });
};

const sessionReport = (startTime, endTime) => {
  return ssoRequest({
    url: `api/v1/sso/log/sessionReport?startTime=${startTime}&endTime=${endTime}`,
    method: "get",
  });
};

const accountSessionReport = (data) => {
  return ssoRequest({
    url: `api/v1/sso/log/accountSessionReport`,
    method: "post",
    data,
  });
};

const accountSessionDetail = (data) => {
  return ssoRequest({
    url: `api/v1/sso/log/accountSessionDetail`,
    method: "post",
    data,
  });
};

export default {
  queryAudit,
  sessionReport,
  accountSessionReport,
  accountSessionDetail,
};
