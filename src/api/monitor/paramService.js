import { monitorRequest } from '@/api/restful-api'

const page = (config) => {
  return monitorRequest({
    url: '/api/v1/monitor/system/param/page',
    method: 'post',
    data: config
  })
}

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
  page,
  list,
  deletes,
  create,
}
