'use strict';
import { opsRequest } from '@/api/restful-api'

//分页
const page = (form, model, meta) => {
  let url = 'api/v1/form_data/' + form + '/page';
  if(meta != null && meta != ""){
    url = url + "?meta="+meta;
  }
  return opsRequest({
    url: url,
    method: 'post',
    data: model
  })
}

//通过标识查询
const get = (form, id) => {
  return opsRequest({
    url: 'api/v1/form_data/' + form + "/" + id,
    method: 'get'
  })
}

//通过标识查询
const deletes = (form, data) => {
  let array = [];
  if(Array.isArray(data)){
    for(let item of data){
      if(item.id == null){
        array.push(item);
      }else{
        array.push(item.id);
      }
    }
  }else{
    array = [data];
  }
  return opsRequest({
    url: 'api/v1/form_data/' + form + '/' + array.join(","),
    method: 'delete'
  })
}

//新增
const create = (form, model) => {
  return opsRequest({
    url: 'api/v1/form_data/' + form,
    method: 'post',
    data: model
  })
}

const createByTopology = (form, model) => {
  return opsRequest({
    url: 'api/v1/form_data/topology/' + form,
    method: 'post',
    data: model
  })
}

//编辑
const update = (form, id, model) => {
  return opsRequest({
    url: 'api/v1/form_data/'+ form + "/" + id,
    method: 'put',
    data: model
  })
}

const save = (form, model) => {
  if(model.id == null){
    return create(form, model);
  }else{
    return update(form, model.id, model);
  }
}

const saveByTopology = (form, model) => {
  if(model.id == null){
    return createByTopology(form, model);
  }else{
    return update(form, model.id, model);
  }
}

export default {
    page,
    get,
    save,
    saveByTopology,
    deletes
}
