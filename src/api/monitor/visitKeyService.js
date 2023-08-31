'use strict';
import { monitorRequest } from '@/api/restful-api'

//根据id查询
const getVisitKeyInfo = (name) => {
  return monitorRequest({
    url: 'api/v1/monitor/credential/' + name,
    method: 'get'
  })
}
//分页
const queryVisitKey = (model) => {
  return monitorRequest({
    url: 'api/v1/monitor/credential/page',
    method: 'post',
    data: model
  })
}
//删除
const delVisitKey = (names) => {
  return monitorRequest({
    url: 'api/v1/monitor/credential/'+ names,
    method: 'delete'
  })
}
//新增
const addVisitKey = (model) => {
  return monitorRequest({
    url: 'api/v1/monitor/credential',
    method: 'post',
    data: model
  })
}
//编辑
const editVisitKey = (name,model) => {
  return monitorRequest({
    url: 'api/v1/monitor/credential/'+name,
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

export default {
  getVisitKeyInfo,
  queryVisitKey,
  delVisitKey,
  addVisitKey,
  editVisitKey,
  importData
}
