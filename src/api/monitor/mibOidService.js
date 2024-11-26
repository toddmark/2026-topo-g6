import {monitorRequest} from '@/api/restful-api'

const queryOidTransferPage = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/oid/transfer/page',
    method: 'post',
    data: params
  })
}

// 根据id查询oid
const getOidTransferById = (id) => {
  return monitorRequest({
    url: '/api/v1/monitor/oid/transfer/get/'+id,
    method: 'get',
  })
}

// 根据oid查询oid
const getOidTransferByOid = (oids) => {
  return monitorRequest({
    url: '/api/v1/monitor/oid/transfer/findNodeByOid',
    method: 'post',
    data: {
      oids
    }
  })
}

const saveOidTransfer = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/oid/transfer/add',
    method: 'post',
    data: params
  })
}

const editOidTransfer = (params) => {
  return monitorRequest({
    url: '/api/v1/monitor/oid/transfer/update',
    method: 'post',
    data: params
  })
}

const deleteOidTransfer = (idList) => {
  return monitorRequest({
    url: '/api/v1/monitor/oid/transfer/deleteByIds',
    method: 'delete',
    data: idList
  })
}

export default {
  queryOidTransferPage,
  getOidTransferById,
  getOidTransferByOid,
  saveOidTransfer,
  editOidTransfer,
  deleteOidTransfer,
}
