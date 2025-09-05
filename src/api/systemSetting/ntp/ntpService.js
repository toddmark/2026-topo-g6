import { ssoRequest } from "@/api/restful-api";

// 查看客户端配置
const queryNtpClient = (params) => {
  return ssoRequest({
    url: "/api/v1/ntp/client",
    method: "get",
    params,
  });
};

// 修改客户端配置
const saveNtpClient = (data) => {
  return ssoRequest({
    url: "/api/v1/ntp/client",
    method: "put",
    data,
  });
};

// 同步时间
const syncNtp = (data) => {
  return ssoRequest({
    url: "/api/v1/ntp/sync",
    method: "put",
    data,
  });
};

// 获取服务器列表
const queryNtpServers = () => {
  return ssoRequest({
    url: "/api/v1/ntp/servers",
    method: "get",
  });
};

export default {
  queryNtpClient,
  saveNtpClient,
  syncNtp,
  queryNtpServers,
};
