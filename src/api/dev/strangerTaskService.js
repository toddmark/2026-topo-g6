"use strict";
import { opsRequest } from "@/api/restful-api";

// 分页查询发现新设备队列
const page = (data) => {
  return opsRequest({
    url: "/api/v1/monitor/stranger/task/page",
    method: "post",
    data,
  });
};

export default {
  page,
};
