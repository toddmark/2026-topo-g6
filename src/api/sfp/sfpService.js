import { cmdbRequest } from "@/api/restful-api";

// 分页获取光模块配置
const page = (data) => {
  return cmdbRequest({
    url: "/api/v1/sfp/page",
    method: "post",
    data,
  });
};

// 新增光模块配置
const addSfp = (data) => {
  return cmdbRequest({
    url: "/api/v1/sfp/add",
    method: "post",
    data,
  });
};

// 更新光模块配置
const updateSfp = (data = {}) => {
  const { id } = data;

  return cmdbRequest({
    url: `/api/v1/sfp/update/${id}`,
    method: "put",
    data,
  });
};

// 批量删除
const deleteSfp = (data) => {
  return cmdbRequest({
    url: "/api/v1/sfp/delete",
    method: "delete",
    data,
  });
};

// 获取光模块配置
const getSfp = (id) => {
  return cmdbRequest({
    url: `/api/v1/sfp/${id}`,
    method: "get",
  });
};

// 分页查询相关光模块组件
const queryStpComp = (data) => {
  return cmdbRequest({
    url: "/api/v1/sfp/page/sfpInfo",
    method: "post",
    data,
  });
};

// 批量将阈值配置更新到光模块组件
const updateComp = (data) => {
  return cmdbRequest({
    url: `/api/v1/sfp/update/component`,
    method: "put",
    data,
  });
};

export default {
  page,
  addSfp,
  updateSfp,
  deleteSfp,
  getSfp,
  queryStpComp,
  updateComp,
};
