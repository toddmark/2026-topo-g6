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

//通过标识查询
const get = (name) => {
  return opsRequest({
    url: 'api/v1/form/' + name,
    method: 'get'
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
