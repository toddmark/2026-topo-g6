'use strict';
import { monitorRequest } from '@/api/restful-api'

//根据id查询
const getProgramInfo = (id) => {
  return monitorRequest({
    url: 'api/v1/monitor/program/' + id,
    method: 'get'
  })
}
//分页
const queryProgram = (model) => {
  return monitorRequest({
    url: 'api/v1/monitor/program/page',
    method: 'post',
    data: model
  })
}
//删除
const delProgram = (ids) => {
  return monitorRequest({
    url: 'api/v1/monitor/program/'+ ids,
    method: 'delete'
  })
}
//新增
const addProgram = (model) => {
  return monitorRequest({
    url: 'api/v1/monitor/program',
    method: 'post',
    data: model
  })
}
//编辑
const editProgram = (id,model) => {
  return monitorRequest({
    url: 'api/v1/monitor/program/'+id,
    method: 'put',
    data: model
  })
}
const getProgramByResourceClassAndName = (resourceClass, name) => {
  return monitorRequest({
    url: 'api/v1/monitor/program/' + resourceClass + '/' + name,
    method: 'get'
  })
}
const testProgram = (reqData) => {
  const { appId, ...data } = reqData;

  return monitorRequest({
    url: `api/v1/monitor/program/test/${appId}`,
    method: 'post',
    data,
    timeout: 0,
  })
}

export default {
  getProgramInfo,
  queryProgram,
  delProgram,
  addProgram,
  editProgram,
  getProgramByResourceClassAndName,
  testProgram
}
