'use strict';
import { cmdbRequest } from '@/api/restful-api'

const getAssetTree = (root) => {
  if (root == null || root == "") {
    root = "Asset";
  }
  return cmdbRequest({
    url: '/api/v1/asset/class',
    method: 'get',
    params: {
      root
    }
  })
}

const page = (data) => {
  return cmdbRequest({
    url: '/api/v1/asset/class/page',
    method: 'post',
    data: data
  })
}

const get = (name) => {
  return cmdbRequest({
    url: '/api/v1/asset/class/' + name,
    method: 'get'
  })
}

const create = (parent, data) => {
  return cmdbRequest({
    url: 'api/v1/asset/class/' + parent,
    method: 'post',
    data: data
  })
}

const update = (name, data) => {
  return cmdbRequest({
    url: 'api/v1/asset/class/' + name,
    method: 'put',
    data: data
  })
}

const deleteAsset = (name) => {
  return cmdbRequest({
    url: '/api/v1/asset/class/' + name,
    method: 'delete'
  })
}


export default {
  getAssetTree,
  page,
  get,
  create,
  update,
  deleteAsset
}
