'use strict';
import { cmdbRequest } from '@/api/restful-api'
import store from '@/store/index.js';
import { Message } from 'element-ui'

const getResourceTree = (root) => {
  return cmdbRequest({
    url: '/api/v1/resource/class',
    method: 'get',
    params: {
      root
    }
  })
}

const getResourceInfo = (name) => {
  return cmdbRequest({
    url: '/api/v1/resource/class/' + name,
    method: 'get'
  })
}

const delResourceInfo = (name) => {
  return cmdbRequest({
    url: '/api/v1/resource/class/' + name,
    method: 'delete'
  })
}

const updateResourceInfo = (name, params) => {
  return cmdbRequest({
    url: 'api/v1/resource/class/' + name,
    method: 'put',
    data: params
  })
}

const addResourceInfo = (parent, params) => {
  return cmdbRequest({
    url: 'api/v1/resource/class/' + parent,
    method: 'post',
    data: params
  })
}

const cacheResourceTree = async () => {
  const res = await getResourceTree("Resource")
  if (res.status == 200) {
    let obj = {}
    resourceInfo(res.data.children, obj)
    obj[res.data.name] = res.data
    await store.dispatch('resourceTree/addResourceInfo', obj)
    //store.dispatch('resourceTree/addResourceInfo', JSON.stringify(obj))
    //this.$store.commit( "resourceTree/SET_RESOURCEINFO",JSON.stringify(obj))
    //localStorage.setItem('ResourceInfo', JSON.stringify(obj))
  } else {
    Message.error(res.message);
  }
}

const resourceInfo = (res, obj) => {
  res.forEach(item => {
    obj[item.name] = item;
    if (item.children) 
      resourceInfo(item.children, obj);
  })
}




export default {
  getResourceTree,
  getResourceInfo,
  cacheResourceTree,
  resourceInfo,
  updateResourceInfo,
  addResourceInfo,
  delResourceInfo,
}
