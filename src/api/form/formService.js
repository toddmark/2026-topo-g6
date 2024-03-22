'use strict';
import { opsRequest } from '@/api/restful-api'

//分页
const page = (model) => {
  return opsRequest({
    url: 'api/v1/form/page',
    method: 'post',
    data: model
  })
}

//删除
const deleteForm = (names) => {
  return opsRequest({
    url: 'api/v1/form/' + names,
    method: 'delete',
    data: names
  })
}
//新增
const create = (model) => {
  return opsRequest({
    url: 'api/v1/form',
    method: 'post',
    data: model
  })
}
//编辑
const update = (model) => {
  return opsRequest({
    url: 'api/v1/form/'+ model.name,
    method: 'put',
    data: model
  })
}

const loopChildren = (parent,children,handler)=>{
  if(children && children.length){
    children.forEach((child,index)=>{
      handler(parent,child,index);
      if(child.children && child.children.length) {
        loopChildren(child, child.children.filter(e => !e.hidden), handler);
      }
    })
  }
}

//通过标识查询
const get = (name) => {
  return opsRequest({
    url: 'api/v1/form/' + name,
    method: 'get'
  }).then(res=>{
    if(res.data && res.data.elements && res.data.elements.length) {
      //同级加个顺序索引、加父信息（类型、参数、顺序），用于调整localStyle样式
      loopChildren(res.data, res.data.elements.filter(e=>!e.hidden), (parent, child, index) => {
        child["sibIndex"] = index
        if(parent){
          child["parent"] = {
            type:parent.type,
            parameters:parent.parameters,
            sibIndex:parent.sibIndex
          }
        }
      });
    }
    return res;
  })
}

const importForm = (name, json, overwrite) => {
  let data = { name: name, json: json, overwrite: overwrite };
  return opsRequest({
    url: 'api/v1/form/import',
    method: 'post',
    data: data
  })
}

export default {
    page,
    deleteForm,
    create,
    update,
    get,
    importForm
}
