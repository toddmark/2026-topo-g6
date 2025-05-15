'use strict';
import { monitorRequest } from '@/api/restful-api'
import server from '@/api/server.js'
import { getToken } from '@/utils/auth'

//根据id查询
const get = (name) => {
  return monitorRequest({
    url: 'api/v1/monitor/credential/' + name,
    method: 'get'
  })
}
//分页
const page = (model) => {
  return monitorRequest({
    url: 'api/v1/monitor/credential/page',
    method: 'post',
    data: model
  })
}
//删除
const del = (names) => {
  return monitorRequest({
    url: 'api/v1/monitor/credential/' + names,
    method: 'delete'
  })
}
//新增
const create = (model) => {
  return monitorRequest({
    url: 'api/v1/monitor/credential',
    method: 'post',
    data: model
  })
}
//编辑
const update = (name, model) => {
  return monitorRequest({
    url: 'api/v1/monitor/credential/' + name,
    method: 'put',
    data: model
  })
}

const importData = (name, json, overwrite) => {
  let data = { name: name, json: json, overwrite: overwrite };
  return monitorRequest({
    url: 'api/v1/monitor/credential/import',
    method: 'post',
    data: data
  })
}

const listResourcesById = (id) => {
  return monitorRequest({
    url: 'api/v1/monitor/credential/resource/list/' + id,
    method: 'get'
  })
}

const listResources = (resourceIds) => {
  let data = [];
  if (Array.isArray(resourceIds)) {
    data = resourceIds;
  } else {
    data = [resourceIds];
  }
  return monitorRequest({
    url: 'api/v1/monitor/credential/resource',
    method: 'post',
    data: data
  })
}

const getResourceCredential = (resourceId) => {
  return monitorRequest({
    url: 'api/v1/monitor/credential/resource/' + resourceId,
    method: 'get'
  })
}

const setCredential = (id, protocol, resourceIds, status = 1) => {
  let data = [];
  if (Array.isArray(resourceIds)) {
    data = resourceIds;
  } else {
    data = [resourceIds];
  }

  return monitorRequest({
    url: `api/v1/monitor/credential/resource/${protocol}/${id}`,
    method: 'post',
    params: { status },
    data: data
  })
}

const setResourceCredential = (resourceId, credentials) => {
  let data = {};
  for (let credential in credentials) {
    if (credentials[credential].id) {
      data[credential] = {
        credentialId: credentials[credential].id,
        credential: credentials[credential].name,
        protocol: credentials[credential].protocol,
        status: credentials[credential].status,
        resourceId: Number(resourceId),
      };
    }
  }
  return monitorRequest({
    url: 'api/v1/monitor/credential/resource/' + resourceId,
    method: 'put',
    data: data
  })
}

const importExcel = (data) => {
  return monitorRequest({
    url: 'api/v1/monitor/credential/importExcel',
    method: 'post',
    data,
  })
}

const download = (params) => {
  return new Promise((resolve, reject) => {
    const href = server.getServer().monitor + '/api/v1/monitor/credential/exportExcel'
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
    //发送请求
    xhr.send(JSON.stringify(params))
  })
}

// 将访问凭据应用到资源
const protocolToResources = (data) => {
  const { protocol, id, resourceIds } = data;

  return monitorRequest({
    url: `api/v1/monitor/credential/resource/${protocol}/${id}`,
    method: "post",
    data: resourceIds,
  });
};

// 查询通道协议
const getChannel = (data) => {
  return monitorRequest({
    url: `api/v1/monitor/config/distribute/getChannel`,
    method: "post",
    data,
  });
};

// 选择通道协议
const selectChannel = (data) => {
  return monitorRequest({
    url: `api/v1/monitor/config/distribute/selectChannel`,
    method: "post",
    data,
  });
};

export default {
  get,
  page,
  del,
  create,
  update,
  importData,
  listResourcesById,
  listResources,
  getResourceCredential,
  setCredential,
  setResourceCredential,
  importExcel,
  download,
  protocolToResources,
  getChannel,
  selectChannel,
}
