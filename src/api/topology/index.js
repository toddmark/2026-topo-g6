import { monitorRequest } from "@/api/restful-api"
import server from '@/api/server.js'
import { getToken } from '@/utils/auth'

// 监控中心--拓扑图类别 获取树
export const getCategoryTree = () => {
  return monitorRequest({
    url: '/api/v1/monitor/topology/category/tree',
    method: 'GET',
    timeout: 0,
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

export const findSubnetId = (params) => {
  return monitorRequest({
    url: '/api/v1/form_data/config_subnet/page?meta=Subnet',
    method: 'POST',
    data: params
  })
}


export const deleteBySubnetId = (id) => {
  return monitorRequest({
    url: `/api/v1/form_data/config_subnet/${id}`,
    method: 'DELETE',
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

// 拓扑图告警回放-进度条
export const alarmProcessBar = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/topology/alarm/processBar',
    method: 'POST',
    data: params
  })
}

// 导出LLDP未知设备
export const exportLLDPView = (id) => {
  return new Promise((resovle, reject) => {
    let href = server.getServer().monitor + '/api/v1/monitor/topology/exportLLDPView/' + id
    let xhr = new XMLHttpRequest()
    xhr.open('get', href, true)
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
        resovle()
      } else {
        reject()
      }
    }
    //发送请求
    xhr.send()
  })
}

// 导出设备链路
export const exportDeviceLink = (params) => {
  return new Promise((resovle, reject) => {
    let href = server.getServer().monitor + '/api/v1/deviceLink/export'
    let xhr = new XMLHttpRequest()
    xhr.open('post', href, true)
    xhr.setRequestHeader("token", getToken())
    xhr.setRequestHeader("Content-Type", "application/json")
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
        resovle()
      } else {
        reject()
      }
    }
    //发送请求
    xhr.send(JSON.stringify(params || {}))
  })
}

// 子网LLDP视图
export const getLLDPView = (id) => {
  return monitorRequest({
    url: '/api/v1/monitor/topology/LLDPView/' + id,
    method: 'get',
    timeout: 600000
  })
}

// 通过Name查询
export const queryTopologyByName = (name) => {
  return monitorRequest({
    url: 'api/v1/monitor/topology/queryByName/' + name,
    method: 'get',
  })
}

// 通过ip或者mac，查询ip列表或者mac，以及有此ip或者mac的拓扑图列表
export const getByIpOrMac = (type, value) => {
  return monitorRequest({
    url: 'api/v1/monitor/topology/getByIpOrMac',
    method: 'get',
    params: {
      type,
      value
    }

  })
}
export const getHubLink = (topologyId, params) => {
  return monitorRequest({
    url: `/api/v1/monitor/topology/hubLink/${topologyId}`,
    method: 'post',
    data: params
  })
}

// 导出拓扑图
export const exportPosition = (id) => {
  const href = server.getServer().ops + '/api/v1/monitor/topology/export/' + id;
  let xhr = new XMLHttpRequest()
  xhr.open('GET', href, true)
  xhr.setRequestHeader("token", getToken())
  xhr.responseType ='blob'
  xhr.onload = function (e){
    if(this.status == 200){
      let fileName = null
      let contentDisposition = xhr.getResponseHeader('Content-disposition')
      if(contentDisposition) {
        fileName = window.decodeURI(contentDisposition.split('=')[1], 'UTF-8')
        if(fileName.indexOf(';')>=0)
          fileName = fileName.substring(0, fileName.indexOf(';'))
      }
      let blob = this.response
      let a = document.createElement('a')
      //创键临时url对象
      let url = URL.createObjectURL(blob)
      a.href = url
      a.target = "_blank"
      fileName && (a.download = fileName)
      if(blob.size > 100) {
        a.click()
      }
      //释放之前创建的URL对象
      window.URL.revokeObjectURL(url)
    }
  }
  //发送请求
  xhr.send()
}

// 导入拓扑图
export const importPosition = (id, params) => {
  return monitorRequest({
    url: `/api/v1/monitor/topology/import/${id}`,
    method: 'POST',
    data: params
  })
}

export const exportResourceStatisticExcel = ({id, metaClassList}) => {
  return new Promise((resolve, reject) => {
    const href = server.getServer().monitor + `/api/v1/monitor/topology/exportExcel/${id}?metaClassList=${metaClassList}`
    let xhr = new XMLHttpRequest()
    xhr.open('POST', href, true)
    xhr.setRequestHeader("token", getToken())
    xhr.responseType ='blob'
    xhr.timeout = 30000
    xhr.onload = function (e){
      if(this.status == 200){
        let fileName = null
        let contentDisposition = xhr.getResponseHeader('Content-disposition')
        if(contentDisposition) {
          fileName = window.decodeURI(contentDisposition.split('=')[1], 'UTF-8')
          if(fileName.indexOf(';')>=0)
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
    xhr.onloadend = function (e) {
      if (e.target.status !== 200) {
        reject(this.message)
      }
    }
    //发送请求
    xhr.send()
  })
}
// 通过Id批量获取拓扑图"
export const getByIdList = (params) => {
  return monitorRequest({
    url: `/api/v1/monitor/topology/getByIdList?idList=${params}`,
    method: 'POST',
  })
}

// 根据资源查告警
export const getAlarmList = (params) => {
  return monitorRequest({
    url: `/api/v1/monitor/topology/getAlarmList`,
    method: 'POST',
    data: params
  })
}
// 监控中心--拓扑图 新增节点
export const insertElements = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/topology/insertElements',
    method: 'POST',
    data: params
  })
}
