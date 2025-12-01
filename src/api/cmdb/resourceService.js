import { cmdbRequest } from '@/api/restful-api'
import filterUtils from "@/utils/filterUtils";
import server from '@/api/server.js'
import { getToken } from '@/utils/auth'

const tree = (root, ignore, query) => {
  let params = {
    roots: root,
    count: true
  };
  if (ignore != null) {
    params.ignore = ignore;
  }
  return cmdbRequest({
    url: `/api/v1/resource/object/tree${query ? `?${query}` : ''}`,
    method: 'get',
    params: params
  })
}

const page = (config, params = {}) => {
  return cmdbRequest({
    url: '/api/v1/resource/object/page',
    method: 'post',
    params,
    data: config
  })
}

const pageObject = (args = {}) => {
  const { data = {}, query = {} } = args;
  const url = new URL(`http://localhost/api/v1/resource/object/page`);

  Object.keys(query).forEach((key) => {
    const value = query[key];
    url.searchParams.set(key, value);
  });

  return cmdbRequest({
    url: `${url.pathname}${url.search}`,
    method: 'post',
    data,
  })
};

const create = (data) => {
  return cmdbRequest({
    url: '/api/v1/resource/object',
    method: 'post',
    data: data
  })
}

const update = (data) => {
  return cmdbRequest({
    url: '/api/v1/resource/object/' + data.id,
    method: 'put',
    data: data
  })
}

const deletes = (ids) => {
  return cmdbRequest({
    url: '/api/v1/resource/object/' + ids,
    method: 'delete',
  })
}

const deletesByTopology = (ids) => {
  return cmdbRequest({
    url: '/api/v1/resource/object/topology/' + ids,
    method: 'delete',
  })
}

const updateTemplate = (template, instances) => {
  let data = [];
  if (Array.isArray(instances)) {
    for (let instance of instances) {
      data.push({ id: instance.id, column: "monitorTemplate", value: template });
    }
  } else {
    data.push({ id: instances.id, column: "monitorTemplate", value: template });
  }
  return cmdbRequest({
    url: '/api/v1/resource/object/updateColumn',
    method: 'put',
    data: data
  });
}

const updateStatus = (status, instances) => {
  let data = [];
  if (Array.isArray(instances)) {
    for (let instance of instances) {
      data.push({ id: instance.id, column: "monitorState", value: status });
    }
  } else {
    data.push({ id: instances.id, column: "monitorState", value: status });
  }
  return cmdbRequest({
    url: '/api/v1/resource/object/updateMonitorState',
    method: 'put',
    data: data
  });
}

const updateColumn = (data) => {
  return cmdbRequest({
    url: '/api/v1/resource/object/updateColumn',
    method: 'put',
    data,
  });
};

const pageResource = (config, ignore) => {
  let model = JSON.parse(JSON.stringify(config));
  let filters = [filterUtils.newFilter({ column: "metaClass", comparison: "N_I", params: "Link,Subnet" })];
  if (ignore != null && ignore.length > 0) {
    filters.push(filterUtils.newFilter({ column: "id", comparison: "N_I", params: ignore }));
  }
  model.filters = filterUtils.andFilters(model.filters, filters);
  model.metaClass = "Resource"
  return cmdbRequest({
    url: '/api/v1/resource/object/page',
    method: 'post',
    data: model
  })
}

const listResourceLinks = (resources, limit) => {
  let model = {
    metaClass: "Link",
    filters: [],
    pageSize: 9999
  }

  let ids = [];
  for (let resource of resources) {
    if (resource != null) {
      if (typeof resource === "object" && resource.id != null) {
        ids.push(resource.id);
      } else {
        ids.push(resource);
      }
    }
  }

  if (limit != null) {
    model.filters.push(filterUtils.newFilter({ column: limit, comparison: "IN", params: ids }));
  } else {
    model.filters.push(filterUtils.newFilter({ column: "fromId", comparison: "IN", params: ids, condition: "OR" }));
    model.filters.push(filterUtils.newFilter({ column: "toId", comparison: "IN", params: ids, condition: "OR" }));
  }

  return cmdbRequest({
    url: '/api/v1/resource/object/page',
    method: 'post',
    data: model
  })
}

const topoPeek = (elements) => {
  let ids = [];
  if (elements != null && elements.length > 0) {
    for (let ele of elements) {
      let id = ele.resourceId;
      if (id != null && id != "") {
        ids.push(id)
      }
    }
  }

  if (ids.length == 0) {
    // return;
  }
  return cmdbRequest({
    url: '/api/v1/resource/object/peekByIds',
    method: 'post',
    data: ids,
    timeout: 600000
  })
}

const getResourcePeekById = (ids) => {
  return cmdbRequest({
    url: '/api/v1/resource/object/peekByIds',
    method: 'post',
    data: ids,
    timeout: 600000
  })
}

const getByIp = (data) => {
  return cmdbRequest({
    url: '/api/v1/resource/object/getByIp',
    method: 'post',
    data,
  })
}

const getByName = (params) => {
  return cmdbRequest({
    url: '/api/v1/resource/object/getByName',
    method: 'get',
    params,
  })
}

const getByMainIp = ({ data, metaClass }) => {
  return cmdbRequest({
    url: `/api/v1/resource/object/getByMainIp?metaClass=${metaClass}`,
    method: 'post',
    data,
  })
}

// 批量更新资源
const batchUpdate = (data) => {
  return cmdbRequest({
    url: '/api/v1/resource/object/batchUpdate',
    method: 'put',
    data,
  })
}

const getComponentsByIndicator = (data) => {
  return cmdbRequest({
    url: '/api/v1/resource/object/getComponentsByIndicator',
    method: 'post',
    data: data
  })
}

const group = (model, property) => {
  return cmdbRequest({
    url: '/api/v1/resource/object/group/' + property,
    method: 'post',
    data: model
  })
}

const getResourceById = (id, comp) => {
  comp = comp ? `?components=${comp}` : '';
  return cmdbRequest({
    url: `/api/v1/resource/object/${id}${comp}`,
    method: 'get',
  })
}

// 快速创建终端链路
const fastLink = (params = {}) => {
  const { fromId, data } = params;

  return cmdbRequest({
    url: `/api/v1/resource/object/fastLink/${fromId}`,
    method: 'post',
    data,
  })
};

const updatePort = (data) => {
  return cmdbRequest({
    url: '/api/v1/resource/object/portConfig',
    method: 'put',
    data: data
  })
}

const downloadResource = (params) => {
  return new Promise((resolve, reject) => {
    const href = server.getServer().cmdb + '/api/v1/resource/object/export?meta=' + params.metaClass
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


// 导入IP分配信息
const importIpUse = ({ data, metaClass }) => {
  return cmdbRequest({
    url: `/api/v1/resource/object/importIpUse?metaClass=${metaClass}`,
    method: 'put',
    data,
  })
}

const exportIpUse = (params) => {
  return new Promise((resolve, reject) => {
    const href = server.getServer().cmdb + '/api/v1/resource/object/exportIpUse?meta=' + params.metaClass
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

// Excel导入
const importExcel = ({ data, metaClass }) => {
  return cmdbRequest({
    url: `/api/v1/resource/object/importExcel?meta=${metaClass}`,
    method: 'post',
    data,
  })
}

const securityConfig = (data) => {
  return cmdbRequest({
    url: '/api/v1/resource/object/securityConfig',
    method: 'put',
    data: data
  })
}

// 资源数量超出许可限制
const resourceLicenseLimit = () => {
  return cmdbRequest({
    url: '/api/v1/resource/object/resourceLicenseLimit',
    method: 'get',
  })
}

// 根据IP片段搜索
const searchByIp = (ipSeg) => {
  return cmdbRequest({
    url: '/api/v1/resource/object/searchByIp?ipSeg=' + ipSeg,
    method: 'get',
  })
}

export default {
  tree,
  page,
  pageObject,
  create,
  update,
  deletes,
  deletesByTopology,
  pageResource,
  listResourceLinks,
  updateTemplate,
  updateStatus,
  updateColumn,
  topoPeek,
  getResourcePeekById,
  getByIp,
  getByName,
  getByMainIp,
  batchUpdate,
  getComponentsByIndicator,
  group,
  getResourceById,
  fastLink,
  updatePort,
  downloadResource,
  importIpUse,
  exportIpUse,
  importExcel,
  securityConfig,
  resourceLicenseLimit,
  searchByIp,
}
