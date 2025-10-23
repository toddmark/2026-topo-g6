"use strict";
import { ssoRequest } from "@/api/restful-api";

const getPlatformInfo = () => {
  return ssoRequest({
    url: "/api/v1/system/param/system_platform_info",
    method: "get",
  });
};

const savePlatformInfo = (data) => {
  return ssoRequest({
    url: "api/v1/system/param/system_platform_info",
    method: "put",
    data,
  });
};

export default {
  getPlatformInfo,
  savePlatformInfo,
};
