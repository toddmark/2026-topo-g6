import { monitorRequest } from '@/api/restful-api'

const list = (type) => {
  return monitorRequest({
    url: '/api/v1/monitor/system/param/getByType/' + type,
    method: 'get',
  })
}

const create = (param) => {
  return monitorRequest({
    url: '/api/v1/monitor/system/param',
    method: 'post',
    data: param
  })
}

const deletes = (ids) => {
  return monitorRequest({
    url: '/api/v1/monitor/system/param/' + ids,
    method: 'delete',
  })
}


export default {
  list,
  deletes,
  create,
}
