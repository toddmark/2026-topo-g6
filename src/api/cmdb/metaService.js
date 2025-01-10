'use strict';
import { cmdbRequest } from '@/api/restful-api'
import { monitorRequest } from '@/api/restful-api'

const getResourceTree = ({root, all = false} = {root: null, all: false}) => {
  if (root == null || root == "") {
    root = "Resource";
  }
  return cmdbRequest({
    url: '/api/v1/resource/class',
    method: 'get',
    params: {
      root,
      all
    }
  })
}

const page = (template, data) => {
  return cmdbRequest({
    url: '/api/v1/' + template.toLowerCase() + '/class/page',
    method: 'post',
    data: data
  })
}

const get = (template, name) => {
  return cmdbRequest({
    url: '/api/v1/' + template.toLowerCase() + '/class/' + name,
    method: 'get'
  })
}

const create = (template, parent, data) => {
  return cmdbRequest({
    url: 'api/v1/' + template.toLowerCase() + '/class/' + parent,
    method: 'post',
    data: data
  })
}

const update = (template, name, data) => {
  return cmdbRequest({
    url: 'api/v1/' + template.toLowerCase()+ '/class/' + name,
    method: 'put',
    data: data
  })
}

const deleteMeta = (name) => {
  return cmdbRequest({
    url: '/api/v1/resource/class/' + name,
    method: 'delete'
  })
}


const getAllMM = () => {
  return monitorRequest({
    url: '/api/v1/model/all/withIcon',
    method: 'get'
  })
}


export default {
  getResourceTree,
  page,
  get,
  create,
  update,
  deleteMeta,
  getAllMM
}
