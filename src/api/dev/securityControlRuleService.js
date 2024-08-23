"use strict";
import { opsRequest } from "@/api/restful-api";

// 分页查询
const page = (data) => {
  return opsRequest({
    url: "/api/v1/security/page",
    method: "post",
    data,
  });
};

// 新增规则
const create = (data) => {
  return opsRequest({
    url: "/api/v1/security/create",
    method: "post",
    data,
  });
};

// 删除数据
const remove = ({ ids }) => {
  return opsRequest({
    url: `/api/v1/security/${ids}`,
    method: "delete",
  });
};

// 更新规则
const update = (data) => {
  return opsRequest({
    url: "/api/v1/security/update",
    method: "put",
    data,
  });
};

// 详情数据
const detail = ({ id }) => {
  return opsRequest({
    url: `/api/v1/security/${id}`,
    method: "get",
  });
};

// 复制规则
const copy = (data) => {
  return opsRequest({
    url: "/api/v1/security/copy",
    method: "post",
    data,
  });
};

export default {
  page,
  create,
  remove,
  update,
  detail,
  copy,
};
