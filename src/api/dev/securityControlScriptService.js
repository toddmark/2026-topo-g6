"use strict";
import { opsRequest } from "@/api/restful-api";

// 分页获取管控脚本数据
const page = (data) => {
  return opsRequest({
    url: "/api/v1/security/script/page",
    method: "post",
    data,
  });
};

// 新增管控脚本
const create = (data) => {
  return opsRequest({
    url: "/api/v1/security/script/create",
    method: "post",
    data,
  });
};

// 删除管控脚本
const remove = ({ ids }) => {
  return opsRequest({
    url: `/api/v1/security/script/${ids}`,
    method: "delete",
  });
};

// 更新管控脚本
const update = (data) => {
  return opsRequest({
    url: "/api/v1/security/script/update",
    method: "put",
    data,
  });
};

// 管控脚本详情数据
const detail = ({ id }) => {
  return opsRequest({
    url: `/api/v1/security/script/${id}`,
    method: "get",
  });
};

export default {
  page,
  create,
  deleteRules,
  update,
  detail,
};
