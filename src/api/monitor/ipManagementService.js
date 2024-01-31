import { cmdbRequest } from "@/api/restful-api";

// 获取子网列表
const querySubnet = (params) => {
  return cmdbRequest({
    url: "api/v1/ip/manager/subnet",
    method: "get",
    params,
  });
};

// 获取IP管理全网信息列表, ws topic:ip_scan
const queryPage = (data) => {
  return cmdbRequest({
    url: "api/v1/ip/manager/page",
    method: "post",
    data,
  });
};

// 获取IP管理历史列表, ws topic:ip_scan
const queryHistoryPage = (data) => {
  return cmdbRequest({
    url: "api/v1/ip/manager/history/page",
    method: "post",
    data,
  });
};

// 获取IP管理子网下IP信息列表, ws topic:ip_scan
const querySubnetIp = (data) => {
  return cmdbRequest({
    url: "api/v1/ip/manager/subnet/ip",
    method: "post",
    data,
  });
};

// 获取告警配置
const queryConfigAlert = (params) => {
  return cmdbRequest({
    url: "api/v1/ip/manager/config/alert",
    method: "get",
    params,
  });
};

// 修改告警配置 ws topic:ip_scan_alert_config
const updateConfigAlert = (data) => {
  return cmdbRequest({
    url: "api/v1/ip/manager/config/alert",
    method: "put",
    data,
  });
};

// 修改配置交换机列表 ws topic:ip_scan_switch_config
const updateConfigSwitch = (data) => {
  return cmdbRequest({
    url: "api/v1/ip/manager/config/switch",
    method: "put",
    data,
  });
};

// 删除配置交换机 ws topic:ip_scan_switch_config
const deleteConfigSwitch = (ids) => {
  return cmdbRequest({
    url: `api/v1/ip/manager/config/switch/${ids}`,
    method: "delete",
  });
};

// 获取配置交换机列表
const querySwitchPage = (data) => {
  return cmdbRequest({
    url: "api/v1/ip/manager/config/switch/page",
    method: "post",
    data,
  });
};

// 获取全部配置交换机列表
const querySwitchPageAll = (data) => {
  return cmdbRequest({
    url: "api/v1/ip/manager/config/switch/page",
    method: "post",
    data: { pageNum: 1, pageSize: 10000 },
  });
};

// 添加准入名单 ws topic为ip_manager_white_list
const addWhiteList = (data) => {
  return cmdbRequest({
    url: "api/v1/ip/manager/whiteList",
    method: "post",
    data,
  });
};

// 删除准入名单 ws topic为ip_manager_white_list
const deleteWhiteList = (ids) => {
  return cmdbRequest({
    url: `api/v1/ip/manager/whiteList/${ids}`,
    method: "delete",
  });
};

// 分页获取准入名单数据
const queryWhiteList = (data) => {
  return cmdbRequest({
    url: "api/v1/ip/manager/whiteList/page",
    method: "post",
    data,
  });
};

export default {
  querySubnet,
  queryPage,
  queryHistoryPage,
  querySubnetIp,
  queryConfigAlert,
  updateConfigAlert,
  updateConfigSwitch,
  deleteConfigSwitch,
  querySwitchPage,
  querySwitchPageAll,
  addWhiteList,
  deleteWhiteList,
  queryWhiteList,
};
