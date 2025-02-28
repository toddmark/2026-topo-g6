import { monitorRequest, opsRequest, cmdbRequest } from '@/api/restful-api'
import filterUtils from "@/utils/filterUtils";

const queryResourceCount = function (params) {
  return opsRequest({
    url: '/api/v1/index/widget/data/resource',
    method: 'post',
    data: params
  })
}

const queryIpCount = function () {
  return monitorRequest({
    url: '/api/v1/ip/manager/context',
    method: 'get'
  })
}

//该接口仅用于网络设备和服务器，不要用于链路，链路使用专门接口 /api/v1/index/widget/data/link_topN
const queryPerformanceTopN = function (params) {
  return opsRequest({
    url: '/api/v1/index/widget/data/multiIndicatorTopN',
    method: 'post',
    data: params
  })
}

const queryLinkPerformanceTopN = function (params) {
  return opsRequest({
    url: '/api/v1/index/widget/data/link_topN',
    method: 'post',
    data: params
  })
}

const queryAlarmDayN = function (params) {
  return opsRequest({
    url: '/api/v1/index/widget/data/alarm_trend',
    method: 'post',
    data: params
  })
}

const queryAlarms = function (params) {
  return opsRequest({
    url: '/api/v1/index/widget/data/alarm',
    method: 'post',
    data: params
  })
}

const queryHealthCount = function (metaClass) {
  return monitorRequest({
    url: '/api/v1/monitor/resource/fitness/byMeta/' + metaClass,
    method: 'get'
  })
}

const getSettings = function () {
  return monitorRequest({
    url: '/api/v1/system/param/industrial-screen-config',
    method: 'get'
  }).then(res => {
    if (res.status === 200) {
      res.data = JSON.parse(res.data);
    }
    return res;
  })
}

const getTopoTree = function () {
  return monitorRequest({
    url: '/api/v1/monitor/topology/category/tree',
    method: 'get'
  })
}
const queryLinksByFromIpsAndToIps = (fromIps, toIps) => {
  let model = {
    metaClass: "PhysicalLink",
    filters: [],
    pageNum: 1,
    pageSize: 9999
  }
  model.filters.push(filterUtils.newFilter({ column: "fromIp", comparison: "IN", params: fromIps, condition: "AND" }));
  model.filters.push(filterUtils.newFilter({ column: "toIp", comparison: "IN", params: toIps, condition: "AND" }));

  return cmdbRequest({
    url: '/api/v1/resource/object/page',
    method: 'post',
    data: model
  })
}

const queryNetworkByIp = (ips) => {
  let model = {
    metaClass: "network",
    pageNum: 1,
    pageSize: 9999,
    filters: [
      {
        "column": "ip",
        "comparison": "IN",
        "params": ips,
        "condition": "AND",
        "enumMultiple": false,
        "meta": false,
      }
    ],
  };

  return cmdbRequest({
    url: '/api/v1/resource/object/page',
    method: 'post',
    data: model
  })
}

export default {
  getTopoTree,
  queryResourceCount,
  queryAlarms,
  queryPerformanceTopN,
  queryLinkPerformanceTopN,
  queryAlarmDayN,
  queryHealthCount,
  queryIpCount,
  getSettings,
  queryLinksByFromIpsAndToIps,
  queryNetworkByIp,
}
