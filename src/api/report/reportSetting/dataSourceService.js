import { opsRequest } from '@/api/restful-api'

const queryDataSourceList = (params) => {
  return opsRequest({
    url: 'api/v1/report/dataSource/list',
    method: 'post',
    params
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
    params: {
      idList
    }
  })
}

const editDataSource = (params) => {
  return opsRequest({
    url: 'api/v1/report/dataSource',
    method: 'put',
    params
  })
}

const addDataSource = (params) => {
  return opsRequest({
    url: 'api/v1/report/dataSource',
    method: 'post',
    params
  })
}

export default {
  queryDataSourceList,
  queryDataSourceById,
  delDataSource,
  editDataSource,
  addDataSource,
}