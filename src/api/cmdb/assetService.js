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

const queryClassList = (data) => {
  return cmdbRequest({
    url: '/api/v1/asset/class/page',
    method: 'post',
    data: data
  })
}

const getClass = (name) => {
  return cmdbRequest({
    url: '/api/v1/asset/class/' + name,
    method: 'get'
  })
}

const createClass = (parent, data) => {
  return cmdbRequest({
    url: 'api/v1/asset/class/' + parent,
    method: 'post',
    data: data
  })
}

const updateClass = (name, data) => {
  return cmdbRequest({
    url: 'api/v1/asset/class/' + name,
    method: 'put',
    data: data
  })
}

const deleteClass = (name) => {
  return cmdbRequest({
    url: '/api/v1/asset/class/' + name,
    method: 'delete'
  })
}

const createSync = (assetClass, data) => {
  return cmdbRequest({
    url: 'api/v1/asset/sync/' + assetClass,
    method: 'post',
    data: data
  })
}

const deleteSync  = (idList) => {
  return cmdbRequest({
    url: '/api/v1/asset/sync',
    method: 'delete',
    data: idList
  })
}

const querySyncResourceList = (id, data) => {
  return cmdbRequest({
    url: '/api/v1/asset/sync/getResourcePage/'+ id,
    method: 'post',
    data: data
  })
}

const querySyncList = (assetClass) => {
  return cmdbRequest({
    url: '/api/v1/asset/sync/list/' + assetClass,
    method: 'get',
  })
}

const syncSync = (assetClass, idList) => {
  return cmdbRequest({
    url: '/api/v1/asset/sync/sync/'+ assetClass,
    method: 'post',
    data: idList
  })
}

const syncAllSync = (assetClass) => {
  return cmdbRequest({
    url: '/api/v1/asset/sync/syncAll/'+ assetClass,
    method: 'get',
  })
}

const tree = (root) => {
  return cmdbRequest({
    url: '/api/v1/asset/object/tree',
    method: 'get',
    params: {
      roots: root,
      count: true
    }
  })
}


export default {
  getAssetTree,
  queryClassList,
  getClass,
  createClass,
  updateClass,
  deleteClass,
  createSync,
  deleteSync,
  querySyncResourceList,
  querySyncList,
  syncSync,
  syncAllSync,
  tree,
}
