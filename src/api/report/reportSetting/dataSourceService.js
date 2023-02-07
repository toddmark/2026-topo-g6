import { opsRequest } from '@/api/restful-api'

const queryDataSourceList = (params) => {
  return opsRequest({
    url: 'api/v1/report/dataSource/list',
    method: 'post',
    data: params
  })
}
const queryDataSourceById = (id) => {
  return opsRequest({
    url: 'api/v1/report/dataSource/' + id,
    method: 'get',
  })
}

const delDataSource = (idList) => {
  return opsRequest({
    url: 'api/v1/report/dataSource',
    method: 'delete',
    data: idList
  })
}

const editDataSource = (params) => {
  return opsRequest({
    url: 'api/v1/report/dataSource',
    method: 'put',
    data: params
  })
}

const addDataSource = (params) => {
  return opsRequest({
    url: 'api/v1/report/dataSource',
    method: 'post',
    data: params
  })
}

export default {
  queryDataSourceList,
  queryDataSourceById,
  delDataSource,
  editDataSource,
  addDataSource,
}