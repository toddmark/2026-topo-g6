"use strict";
import { opsRequest } from "@/api/restful-api";

// 列表分页查询
const getPage = (data = {}) => {
  return opsRequest({
    url: "api/v1/fru/type/page",
    method: "post",
    data,
  });
};

// 新增
const create = (data = {}) => {
  return opsRequest({
    url: "api/v1/fru/type/create",
    method: "post",
    data,
  });
};

// 编辑
const update = (data = {}) => {
  return opsRequest({
    url: "api/v1/fru/type/update",
    method: "put",
    data,
  });
};

// 列表删除数据
const toDelete = (ids) => {
  return opsRequest({
    url: `api/v1/fru/type/${ids}`,
    method: "delete",
  });
};

export default {
  getPage,
  create,
  update,
  toDelete,
};
