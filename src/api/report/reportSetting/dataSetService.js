import { opsRequest } from '@/api/restful-api'

const queryDataSetList = (params) => {
  return opsRequest({
    url: 'api/v1/report/dataSet/list',
    method: 'post',
    params
  })
}
const queryDataSetById = (id) => {
  return opsRequest({
    url: 'api/v1/report/dataSet/' + id,
    method: 'get',
  })
}

const testDataSet = (params) => {
  return opsRequest({
    url: 'api/v1/report/dataSet/test',
    method: 'post',
    params
  })
}

const delDataSet = (idList) => {
  return opsRequest({
    url: 'api/v1/report/dataSet',
    method: 'delete',
    params: {
      idList
    }
  })
}

const editDataSet = (params) => {
  return opsRequest({
    url: 'api/v1/report/dataSet',
    method: 'put',
    params
  })
}

const addDataSet = (params) => {
  return opsRequest({
    url: 'api/v1/report/dataSet',
    method: 'post',
    params
  })
}

export default {
  queryDataSetList,
  queryDataSetById,
  testDataSet,
  delDataSet,
  editDataSet,
  addDataSet,
}