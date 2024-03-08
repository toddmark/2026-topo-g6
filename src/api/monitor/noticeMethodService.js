import { opsRequest } from "@/api/restful-api";

// 分页查询
const queryConfigList = (data) => {
  return opsRequest({
    url: "/api/v1/notice/method/config/page",
    method: "post",
    data,
  });
};

// 新增配置
const addConfig = (data) => {
  return opsRequest({
    url: "/api/v1/notice/method/config",
    method: "post",
    data,
  });
};

// 编辑配置
const editConfig = (data) => {
  return opsRequest({
    url: "/api/v1/notice/method/config",
    method: "put",
    data,
  });
};

// 获取配置详情
const getConfigInfo = (id) => {
  return opsRequest({
    url: `/api/v1/notice/method/config/${id}`,
    method: "get",
  });
};

// 删除配置
const deleteConfig = (ids) => {
  return opsRequest({
    url: `/api/v1/notice/method/config/${ids}`,
    method: "delete",
  });
};

// 停用/启用规则
const enableConfig = (id) => {
  return opsRequest({
    url: `/api/v1/notice/method/config/enable/${id}`,
    method: "put",
  });
};

export default {
  queryConfigList,
  addConfig,
  editConfig,
  getConfigInfo,
  deleteConfig,
  enableConfig,
};
