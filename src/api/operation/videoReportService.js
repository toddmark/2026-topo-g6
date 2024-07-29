import { monitorRequest } from "@/api/restful-api";

const baseUrl = "/api/v1/monitor/camera/inspect/record";

const queryRecordList = (params) => {
  return monitorRequest({
    url: baseUrl + '/post',
    method: 'post',
    data: params
  })
}

const deleteRecord = (idList) => {
  return monitorRequest({
    url: baseUrl,
    method: 'delete',
    data: idList
  })
}

const getRecord = (id) => {
  return monitorRequest({
    url: baseUrl + '/'+id,
    method: 'get',
  })
}

export default {
  queryRecordList,
  deleteRecord,
  getRecord
}