import { cmdbRequest } from '@/api/restful-api'

const queryComponentTypeList = (params) => {
  return cmdbRequest({
    url: 'api/v1/component/class/page',
    method: 'post',
    data: params
  })
}
const queryComponentTypeByName = (name) => {
  return cmdbRequest({
    url: '/api/v1/component/class/' + name,
    method: 'get',
  })
}

const delComponentType = (name) => {
  return cmdbRequest({
    url: 'api/v1/component/class/' + name,
    method: 'delete',
  })
}

const editComponentType = (params) => {
  return cmdbRequest({
    url: 'api/v1/component/class/' + params.name,
    method: 'put',
    data: params
  })
}

const addComponentType = (params) => {
  return cmdbRequest({
    url: 'api/v1/component/class',
    method: 'post',
    data: params
  })
}

export default {
  queryComponentTypeList,
  queryComponentTypeByName,
  delComponentType,
  editComponentType,
  addComponentType,
}