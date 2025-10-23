import { ssoRequest } from "@/api/restful-api";

/**
 * POST /api/v1/shutdown/plan 新增, topic:shutdown_plan
 * DELETE /api/v1/shutdown/plan 删除, topic:shutdown_plan
 * GET /api/v1/shutdown/plan/{planId} 详情, topic:shutdown_plan
 * PUT /api/v1/shutdown/plan/{planId} 修改, topic:shutdown_plan
 * POST /api/v1/shutdown/plan/log/{planId} 日志, topic:shutdown_plan_log
 * POST /api/v1/shutdown/plan/page 分页, topic:shutdown_plan
 * POST /api/v1/shutdown/plan/start/{planId} 立刻开始, topic:shutdown_plan
 * POST /api/v1/shutdown/plan/stop/{planId} 立刻结束, topic:shutdown_plan
 */

// 新增计划停机
const addShutdownPlan = (data) => {
  return ssoRequest({
    url: "/api/v1/shutdown/plan",
    method: "post",
    data: data,
  });
};

// 删除计划停机
const deleteShutdownPlan = (data) => {
  return ssoRequest({
    url: `/api/v1/shutdown/plan`,
    method: "delete",
    data: data,
  });
};

// 获取计划停机详情
const getShutdownPlanDetail = (planId) => {
  return ssoRequest({
    url: `/api/v1/shutdown/plan/${planId}`,
    method: "get",
  });
};

// 修改计划停机
const updateShutdownPlan = (planId, data) => {
  return ssoRequest({
    url: `/api/v1/shutdown/plan/${planId}`,
    method: "put",
    data: data,
  });
};

// 获取计划停机日志
const getShutdownPlanLog = (planId, data) => {
  return ssoRequest({
    url: `/api/v1/shutdown/plan/log/${planId}`,
    method: "post",
    data: data,
  });
};

// 分页查询计划停机
const queryShutdownPlanPage = (data) => {
  return ssoRequest({
    url: "/api/v1/shutdown/plan/page",
    method: "post",
    data: data,
  });
};

// 立刻开始计划停机
const startShutdownPlan = (planId) => {
  return ssoRequest({
    url: `/api/v1/shutdown/plan/start/${planId}`,
    method: "post",
  });
};

// 立刻结束计划停机
const stopShutdownPlan = (planId) => {
  return ssoRequest({
    url: `/api/v1/shutdown/plan/stop/${planId}`,
    method: "post",
  });
};

export default {
  addShutdownPlan,
  deleteShutdownPlan,
  getShutdownPlanDetail,
  updateShutdownPlan,
  getShutdownPlanLog,
  queryShutdownPlanPage,
  startShutdownPlan,
  stopShutdownPlan
};
