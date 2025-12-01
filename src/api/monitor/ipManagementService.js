import { cmdbRequest } from "@/api/restful-api";
import server from "@/api/server.js";
import { getToken } from "@/utils/auth";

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

// 获取IP管理全网信息列表, ws topic:ip_scan
const queryPageExt = (data) => {
  return cmdbRequest({
    url: "api/v1/ip/manager/pageExt",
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

// 获取全部配置交换机列表/
const querySwitchPageAll = (data) => {
  return cmdbRequest({
    url: "api/v1/ip/manager/config/switch/list",
    method: "post",
    data,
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

// 从IP告警添加白名单,所有类型IP告警都可
const addWhiteListFromAlarm = (data) => {
  return cmdbRequest({
    url: "api/v1/ip/manager/addWhitelist",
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

// 删除准入名单：IP集合，ws topic为ip_manager_white_list
const deleteWhiteListByIps = (ips) => {
  return cmdbRequest({
    url: `api/v1/ip/manager/deleteWhiteList`,
    method: "delete",
    data: ips,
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

// 上联拓扑图
const upLinkTopology = (data) => {
  return cmdbRequest({
    url: "api/v1/ip/manager/upLink/topology",
    method: "post",
    data,
  });
};

// 下挂设备拓扑图
const downLinkTopology = (data) => {
  const { id, ...restData } = data;

  return cmdbRequest({
    url: `api/v1/ip/manager/downLink/topology?id=${id}`,
    method: "post",
    data: restData,
  });
};

const downloadIpManager = (params) => {
  return new Promise((resolve, reject) => {
    const href = server.getServer().cmdb + "/api/v1/ip/manager/export";
    let xhr = new XMLHttpRequest();
    xhr.open("POST", href, true);
    xhr.setRequestHeader("token", getToken());
    xhr.responseType = "blob";
    xhr.timeout = 30000;
    xhr.onload = function (e) {
      if (this.status == 200) {
        let fileName = null;
        let contentDisposition = xhr.getResponseHeader("Content-disposition");
        if (contentDisposition) {
          fileName = window.decodeURI(
            contentDisposition.split("=")[1],
            "UTF-8"
          );
          if (fileName.indexOf(";") >= 0)
            fileName = fileName.substring(0, fileName.indexOf(";"));
        }
        let blob = this.response;
        let a = document.createElement("a");
        let url = URL.createObjectURL(blob);
        a.href = url;
        a.target = "_blank";
        fileName && (a.download = fileName);
        a.click();
        window.URL.revokeObjectURL(url);
        resolve();
      } else {
        reject(this.message);
      }
    };
    //发送请求
    xhr.send(JSON.stringify(params));
  });
};

// 获取子网树
const getSubnetTree = (args = {}) => {
  const { params = {} } = args;

  return cmdbRequest({
    url: "api/v1/ip/subnet/tree",
    method: "get",
    params,
  });
};

// 获取子网范围内子网列表
const getSubnetList = (data) => {
  return cmdbRequest({
    url: "api/v1/ip/subnet/page",
    method: "post",
    data,
  });
};

// 添加子网, 同资源中心添加子网
const addSubnet = (data) => {
  return cmdbRequest({
    url: "api/v1/ip/subnet",
    method: "post",
    data,
  });
};

// 查询扫描状态
const getScanStatus = ({ subnet }) => {
  return cmdbRequest({
    url: `api/v1/ip/subnet/scan/status?subnet=${encodeURIComponent(subnet)}`,
    method: "get",
  });
};

// 更新扫描状态
const updateScanStatus = (data) => {
  return cmdbRequest({
    url: "api/v1/ip/subnet/scan/status",
    method: "put",
    data,
  });
};

// 导入IP分配信息
const importIpUse = (data) => {
  return cmdbRequest({
    url: "api/v1/ip/manager/importIpUse",
    method: "put",
    data,
  });
};

// IP-label信息导出
const exportIp = (params) => {
  return new Promise((resolve, reject) => {
    const href = server.getServer().cmdb + "/api/v1/ip/manager/ip/export";
    let xhr = new XMLHttpRequest();
    xhr.open("POST", href, true);
    xhr.setRequestHeader("token", getToken());
    xhr.responseType = "blob";
    xhr.timeout = 30000;
    xhr.onload = function (e) {
      if (this.status == 200) {
        let fileName = null;
        let contentDisposition = xhr.getResponseHeader("Content-disposition");
        if (contentDisposition) {
          fileName = window.decodeURI(
            contentDisposition.split("=")[1],
            "UTF-8"
          );
          if (fileName.indexOf(";") >= 0)
            fileName = fileName.substring(0, fileName.indexOf(";"));
        }
        let blob = this.response;
        let a = document.createElement("a");
        let url = URL.createObjectURL(blob);
        a.href = url;
        a.target = "_blank";
        fileName && (a.download = fileName);
        a.click();
        window.URL.revokeObjectURL(url);
        resolve();
      } else {
        reject(this.message);
      }
    };
    //发送请求
    xhr.send(JSON.stringify(params));
  });
};

// IP-label信息导入
const importIp = (data) => {
  return cmdbRequest({
    url: "api/v1/ip/manager/ip/import",
    method: "post",
    data,
  });
};

// 手动扫描
const manualScan = ({ subnet, ports = [] }) => {
  return cmdbRequest({
    url: `api/v1/ip/subnet/scan?subnet=${encodeURIComponent(
      subnet
    )}&ports=${encodeURIComponent(ports.toString())}`,
    method: "put",
  });
};

// 获取全局扫描状态,ON/OFF
const getConfigStatus = () => {
  return cmdbRequest({
    url: `api/v1/ip/manager/config/status`,
    method: "get",
  });
};

// 设置全局扫描状态,ON/OFF
const updateConfigStatus = ({ status }) => {
  return cmdbRequest({
    url: `api/v1/ip/manager/config/status/${status}`,
    method: "put",
  });
};

// 显示/隐藏 子网
const changeSubnetVisible = (args = {}) => {
  const { id, params } = args;

  return cmdbRequest({
    url: `api/v1/ip/subnet/hide/${id}`,
    method: "put",
    params,
  });
};

const queryIpAccessPage = (data) => {
  return cmdbRequest({
    url: "api/v1/ip/manager/ipAccess/page",
    method: "post",
    data,
  });
};

const addIpAccess = (data) => {
  return cmdbRequest({
    url: "api/v1/ip/manager/ipAccess",
    method: "post",
    data,
  });
};

const deleteIpAccess = (ids) => {
  return cmdbRequest({
    url: `api/v1/ip/manager/ipAccess/${ids}`,
    method: "delete",
  });
};

const updateWhiteList = (args = {}) => {
  const { id, whiteList } = args;
  return cmdbRequest({
    url: `api/v1/ip/manager/ipAccess/${id}`,
    method: "post",
    data: whiteList,
  });
};

// 分页查询所有IP范围的白名单
const pageIpAccessList = (data) => {
  return cmdbRequest({
    url: "api/v1/ip/manager/pageIpAccessList",
    method: "post",
    data,
  });
};

// 全局添加IP准入白名单
const addIpAccessToAll = (data) => {
  return cmdbRequest({
    url: "api/v1/ip/manager/addIpAccess",
    method: "post",
    data,
  });
};

// 全局删除IP准入白名单
const deleteIpAccessToAll = (data) => {
  return cmdbRequest({
    url: `api/v1/ip/manager/deleteIpAccess`,
    method: "delete",
    data,
  });
};

export default {
  querySubnet,
  queryPage,
  queryPageExt,
  queryHistoryPage,
  querySubnetIp,
  queryConfigAlert,
  updateConfigAlert,
  updateConfigSwitch,
  deleteConfigSwitch,
  querySwitchPage,
  querySwitchPageAll,
  addWhiteList,
  addWhiteListFromAlarm,
  deleteWhiteList,
  deleteWhiteListByIps,
  queryWhiteList,
  downloadIpManager,
  upLinkTopology,
  downLinkTopology,
  // 子网管理 start
  getSubnetTree,
  getSubnetList,
  addSubnet,
  getScanStatus,
  updateScanStatus,
  importIpUse,
  exportIp,
  importIp,
  manualScan,
  getConfigStatus,
  updateConfigStatus,
  changeSubnetVisible,
  queryIpAccessPage,
  addIpAccess,
  deleteIpAccess,
  updateWhiteList,
  pageIpAccessList,
  addIpAccessToAll,
  deleteIpAccessToAll,
  // 子网管理 end
};
