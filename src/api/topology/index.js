import { monitorRequest } from "@/api/restful-api"

// 监控中心--拓扑图类别 获取树
export const getCategoryTree = () => {
  return monitorRequest({
    url: '/api/v1/monitor/topology/category/tree',
    method: 'GET',
  })
}

// 监控中心--拓扑图类别 新增
export const addCategory = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/topology/category',
    method: 'POST',
    data: params
  })
}

// 排序
export const categorySort = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/topology/category/sort',
    method: 'POST',
    data: params
  })
}

// 监控中心--拓扑图 新增
export const addTopology = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/topology',
    method: 'POST',
    data: params
  })
}

// 监控中心--拓扑图 保存
export const copyTopology = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/topology/copy',
    method: 'POST',
    data: params
  })
}

// 监控中心--拓扑图 保存
export const topologySave = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/topology/save',
    method: 'POST',
    data: params
  })
}

// 监控中心--拓扑图 删除
export const deleteTopology = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/topology',
    method: 'DELETE',
    data: params
  })
}

// 监控中心--拓扑图 通过ID查询
export const getTopology = (id) => {
  return monitorRequest({
    url: `/api/v1/monitor/topology/${id}`,
    method: 'GET',
  })
}

// 监控中心--拓扑图 编辑
export const editTopology = (params) => {
  return monitorRequest({
    url: `/api/v1/monitor/topology`,
    method: 'PUT',
    data: params
  })
}

// 监控中心--拓扑图类别 删除
export const deleteCategory = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/topology/category',
    method: 'DELETE',
    data: params
  })
}

// 监控中心--拓扑图类别 编辑
export const editCategory = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/topology/category',
    method: 'PUT',
    data: params
  })
}

// 监控中心--拓扑图 读取区别数
export const countDiff = (id, rules, ids) => {
  let params = {
    resourceIdList: ids,
    syncRule: rules
  }
  return monitorRequest({
    url: '/api/v1/monitor/topology/getSyncElementCount/' + id,
    method: 'POST',
    data: params
  })
}

// 监控中心--拓扑图 读取区别
export const getDiff = (id, rules, ids) => {
  let params = {
    resourceIdList: ids,
    syncRule: rules
  }
  return monitorRequest({
    url: '/api/v1/monitor/topology/getSyncResourceList/' + id,
    method: 'POST',
    data: params
  })
}

//通过资源ID查询关联的链路
export const getLineListByResourceId = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/topology/getLineListByResourceId',
    method: 'POST',
    data: params
  })
}

//拓扑告警 - 获取配置
export const getTopologyAlarmConf = (topologyId) => {
  return monitorRequest({
    url: `/api/v1/monitor/topology/alarm/conf/${topologyId}`,
    method: 'GET',
  })
}

//拓扑告警 - 设置配置
export const setTopologyAlarmConf = (topologyId, params) => {
  return monitorRequest({
    url: `/api/v1/monitor/topology/alarm/conf/${topologyId}`,
    method: 'PUT',
    data: params
  })
}

//拓扑告警 - 获取配置
export const topologyAlarmCount = (topologyId) => {
  return monitorRequest({
    url: `/api/v1/monitor/topology/alarm/count/${topologyId}`,
    method: 'GET',
  })
}

//拓扑告警 - 列表
export const topologyAlarmPage = (topologyId, confId, params) => {
  return monitorRequest({
    url: `/api/v1/monitor/topology/alarm/page/${topologyId}/${confId}`,
    method: 'POST',
    data: params
  })
}

// 拓扑图告警统计
export const alarmStatistic = (params) => {
  return monitorRequest({
    url: `/api/v1/monitor/topology/alarm/statistic`,
    method: 'POST',
    data: params
  })
}

// 拓扑图告警回放
export const alarmPlayback = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/topology/alarm/playback',
    method: 'POST',
    data: params
  })
}
