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

// 监控中心--拓扑图 新增
export const addTopology = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/topology',
    method: 'POST',
    data: params
  })
}
