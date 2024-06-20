import { cmdbRequest } from '@/api/restful-api'
import filterUtils from "@/utils/filterUtils";
import server from '@/api/server.js'
import { getToken } from '@/utils/auth'

const tree = (root,ignore) => {
  let params =  {
    roots: root,
    count: true
  };
  if(ignore != null){
    params.ignore = ignore;
  }
  return cmdbRequest({
    url: '/api/v1/resource/object/tree',
    method: 'get',
    params: params
  })
}

const page = (config) => {
  return cmdbRequest({
    url: '/api/v1/resource/object/page',
    method: 'post',
    data: config
  })
}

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
    url: '/api/v1/resource/object/updateColumn',
    method: 'put',
    data: data
  });
}

const pageResource = (config, ignore) => {
  let model = JSON.parse(JSON.stringify(config));
  let filters = [filterUtils.newFilter("metaClass", "N_I", "Link,SubNet")];
  if (ignore != null && ignore.length > 0) {
    filters.push(filterUtils.newFilter("id", "N_I", ignore));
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

  if(limit != null){
    model.filters.push(filterUtils.newFilter(limit, "IN", ids));
  }else{
    model.filters.push(filterUtils.newFilter("fromId", "IN", ids, "OR"));
    model.filters.push(filterUtils.newFilter("toId", "IN", ids, "OR"));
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
    data: ids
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
  return cmdbRequest({
    url: `/api/v1/resource/object/${id}?components=${comp}`,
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


// 根据资源ID分析链路
const getResourceLinkById = (id) => {
  return cmdbRequest({
    url: `/api/v1/resource/link/analyse/${id}`,
    method: 'get',
  })
};

// 更新链路
const updateResourceLink = (data) => {
  return cmdbRequest({
    url: `/api/v1/resource/link/update`,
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
  const href = server.getServer().cmdb + '/api/v1/resource/object/export?meta=' + params.metaClass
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
    }
  }
  //发送请求
  xhr.send(JSON.stringify(params))
}


export default {
  tree,
  page,
  create,
  update,
  deletes,
  pageResource,
  listResourceLinks,
  updateTemplate,
  updateStatus,
  topoPeek,
  getComponentsByIndicator,
  group,
  getResourceById,
  fastLink,
  updatePort,
  downloadResource,
  getResourceLinkById,
  updateResourceLink,
}
