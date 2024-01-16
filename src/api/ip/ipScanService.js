import { cmdbRequest } from "@/api/restful-api";

// 分页获取扫描记录
export const queryScanRecord = (data) => {
  return cmdbRequest({
    url: "api/v1/ip/manager/scan/record",
    method: "post",
    data,
  });
};

// 删除扫描记录
export const deleteScanRecord = (data) => {
  return cmdbRequest({
    url: "api/v1/ip/manager/scan/record",
    method: "delete",
    data,
  });
};

// 获取资源扫描/告警配置
export const queryConfigScan = (params) => {
  return cmdbRequest({
    url: "api/v1/ip/manager/config/scan",
    method: "get",
    params,
  });
};

// 修改扫描配置
export const updateConfigScan = (data) => {
  return cmdbRequest({
    url: "api/v1/ip/manager/config/scan",
    method: "put",
    data,
  });
};

// 获取配置交换机列表
export const queryConfigSwitch = (params) => {
  return cmdbRequest({
    url: "api/v1/ip/manager/config/switch",
    method: "get",
    params,
  });
};

// 添加白名单
export const addManagerWhiteList = (data) => {
  return cmdbRequest({
    url: "api/v1/ip/manager/whiteList",
    method: "post",
    data,
  });
};

// 移出白名单
export const deleteManagerWhiteList = (data) => {
  return cmdbRequest({
    url: "api/v1/ip/manager/whiteList",
    method: "delete",
    data,
  });
};

// 获取扫描记录详情
export const queryScanRecordById = (allData) => {
  const { id, ...params } = allData;

  return cmdbRequest({
    url: `api/v1/ip/manager/scan/record/${id}`,
    method: "get",
    params,
  });
};

// 获取扫描记录结果
export const queryScanResultById = (allData) => {
  const { id, ...data } = allData;

  return cmdbRequest({
    url: `api/v1/ip/manager/scan/result/${id}`,
    method: "post",
    data,
  });
};

// 校验交换机信息
export const checkSwitch = (allData) => {
  const { id, ...data } = allData;

  return cmdbRequest({
    url: `api/v1/ip/manager/config/checkSwitch/${id}`,
    method: "put",
    data,
  });
};

// 开启扫描任务，扫描页面topic:ip_scan，ip管理页面topic:ip_manager
export const scan = () => {
  return cmdbRequest({
    url: `api/v1/ip/manager/scan`,
    method: "post",
  });
};

// 导入扫描结果
export const importRecord = (allData) => {
  const { recordId, params } = allData;

  return cmdbRequest({
    url: `api/v1/ip/manager/scan/record/import/${recordId}`,
    method: "post",
    params,
  });
};

// 全部加入白名单
export const addAllToWhiteList = (allData) => {
  const { recordId, ...data } = allData;

  return cmdbRequest({
    url: `api/v1/ip/manager/scan/record/addWhiteList/${recordId}`,
    method: "post",
    data,
  });
};

// 关闭扫描任务，扫描页面
export const stop = (recordId) => {
  return cmdbRequest({
    url: `api/v1/ip/manager/scan/stop/${recordId}`,
    method: "post",
    data: {},
  });
};
