import { monitorRequest } from "@/api/restful-api";
import server from "@/api/server.js";
import { getToken } from "@/utils/auth";

const queryAlarmList = (params) => {
  return monitorRequest({
    url: "/api/v1/alarm/page",
    method: "post",
    data: params,
  });
};

const deleteAlarm = (ids) => {
  return monitorRequest({
    url: "/api/v1/alarm/" + ids,
    method: "delete",
  });
};

// 删除全部已恢复告警
const deleteAllAlarms = (args = {}) => {
  const { alarmType } = args;
  return monitorRequest({
    url: `/api/v1/alarm/deleteAll/${alarmType}`,
    method: "delete",
  });
};

const getAlarm = (id) => {
  return monitorRequest({
    url: "/api/v1/alarm/" + id,
    method: "get",
  });
};

const getAlarmCount = (params) => {
  return monitorRequest({
    url: "/api/v1/alarm/count",
    method: "post",
    data: params,
  });
};

const getAlarmLevelRingConifg = () => {
  return monitorRequest({
    url: `/api/v1/alarm/count/config`,
    method: "get",
  });
};

const setAlarmLevelRingConifg = (alarmLevel) => {
  return monitorRequest({
    url: `/api/v1/alarm/count/config/${alarmLevel}`,
    method: "post",
  });
};

// 当前告警数量，告警等级(最高)统计
const getAlarmStatistic = (val) => {
  return monitorRequest({
    url: `/api/v1/alarm/current/statistic/${val}`,
    method: "get",
  });
};

const saveAlarm = (params) => {
  return monitorRequest({
    url: "/api/v1/alarm",
    method: "post",
    data: params,
  });
};

const confirmAlarm = (params) => {
  return monitorRequest({
    url: "/api/v1/alarm/confirm",
    method: "post",
    data: params,
  });
};

const recoverAlarm = (data) => {
  return monitorRequest({
    url: "/api/v1/alarm/recover",
    method: "post",
    data,
  });
};

const ensureAlarm = (ids) => {
  return monitorRequest({
    url: "/api/v1/alarm/ensure/" + ids,
    method: "post",
  });
};

const getTrapBackupList = () => {
  return monitorRequest({
    url: "/api/v1/alarm/getTrapBackupList",
    method: "get",
  });
};

const ensureDelayAlarm = (params) => {
  return monitorRequest({
    url: "/api/v1/alarm/ensure/delay/alarm",
    method: "post",
    data: params,
  });
};

const queryAlarmDealyList = (params) => {
  return monitorRequest({
    url: "/api/v1/alarm/delay/list",
    method: "post",
    data: params,
  });
};

const recoverAllAlarm = (data) => {
  return monitorRequest({
    url: "/api/v1/alarm/recoverAll",
    method: "post",
    data,
  });
};

const downloadTrapAlarmFile = (fileName) => {
  return new Promise((resovle, reject) => {
    let href =
      server.getServer().monitor +
      "/api/v1/alarm/download/trapAlarm/" +
      fileName;
    let xhr = new XMLHttpRequest();
    xhr.open("get", href, true);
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
        resovle();
      } else {
        reject();
      }
    };
    //发送请求
    xhr.send();
  });
};

const downloadAlarm = (params, all, withDuration) => {
  return new Promise((resovle, reject) => {
    let href = server.getServer().monitor + "/api/v1/alarm/export";
    if (all != null) {
      href += "?all=" + all;
    }
    if (withDuration != null) {
      href +=
        all != null
          ? "&withDuration=" + withDuration
          : "?withDuration=" + withDuration;
    }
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
        resovle();
      } else {
        reject();
      }
    };
    //发送请求
    xhr.send(JSON.stringify(params));
  });
};

const getMaxLevel = (params) => {
  return monitorRequest({
    url: "/api/v1/alarm/maxLevel",
    method: "post",
    data: params,
  });
};

//获取拓扑图中风暴异常的资源点
const getTopologyAlarm = (id) => {
  return monitorRequest({
    url: "/api/v1/monitor/storm/alarm/topology/alarm",
    method: "get",
  });
};

//风暴告警拓扑图数据保存
const stormSaveTopology = (params) => {
  return monitorRequest({
    url: "/api/v1/monitor/storm/alarm/save/topology/data",
    method: "post",
    data: params,
  });
};

// 获取风暴告警拓扑图数据
const getTopologyData = (id) => {
  return monitorRequest({
    url: `/api/v1/monitor/storm/alarm/topology/data/${id}`,
    method: "get",
  });
};

const getAlarmByResourceId = (resourceId) => {
  return monitorRequest({
    url: `/api/v1/alarm/current/statistic/resource/${resourceId}`,
    method: "get",
  });
};

const getAlarmLevelAndCountByResourceId = (params) => {
  return monitorRequest({
    url: "/api/v1/alarm/maxLevelAndAlarmCount",
    method: "post",
    data: params,
  });
};

const downloadAlarmRow = (params) => {
  return new Promise((resolve, reject) => {
    const href = server.getServer().cmdb + '/api/v1/monitor/storm/alarm/export/' + params.id
    let xhr = new XMLHttpRequest()
    xhr.open('POST', href, true)
    xhr.setRequestHeader("token", getToken())
    xhr.responseType = 'blob'
    xhr.timeout = 30000
    xhr.onload = function (e) {
      if (this.status == 200) {
        let fileName = null
        let contentDisposition = xhr.getResponseHeader('Content-disposition')
        if (contentDisposition) {
          fileName = window.decodeURI(contentDisposition.split('=')[1], 'UTF-8')
          if (fileName.indexOf(';') >= 0)
            fileName = fileName.substring(0, fileName.indexOf(';'))
        }
        let blob = this.response
        let a = document.createElement('a')
        let url = URL.createObjectURL(blob)
        a.href = url
        a.target = "_blank"
        fileName && (a.download = fileName)
        a.click()
        window.URL.revokeObjectURL(url)
        resolve()
      } else {
        reject(this.message)
      }
    }
    //发送请求
    xhr.send(JSON.stringify(params))
  })
}

const importAlarm = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/storm/alarm/import',
    method: 'post',
    data: params,
  })
}

export default {
  queryAlarmList,
  deleteAlarm,
  deleteAllAlarms,
  getAlarm,
  getAlarmCount,
  getAlarmStatistic,
  saveAlarm,
  confirmAlarm,
  recoverAlarm,
  ensureAlarm,
  downloadAlarm,
  getMaxLevel,
  getTrapBackupList,
  downloadTrapAlarmFile,
  ensureDelayAlarm,
  queryAlarmDealyList,
  getTopologyAlarm,
  stormSaveTopology,
  getTopologyData,
  recoverAllAlarm,
  getAlarmLevelRingConifg,
  setAlarmLevelRingConifg,
  getAlarmByResourceId,
  getAlarmLevelAndCountByResourceId,
  downloadAlarmRow,
  importAlarm,
};
