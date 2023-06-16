import { opsRequest } from '@/api/restful-api'

const queryWidgetList = (params) => {
  return opsRequest({
    url: '/api/v1/index/widget/list',
    method: 'post',
    data: params
  })
}

const queryWidgetByName = (name, params) => {
  return opsRequest({
    url: '/api/v1/index/widget/data/' + name,
    method: 'post',
    data: params
  })
}
const queryWidgetById = (id) => {
  return opsRequest({
    url: '/api/v1/index/widget/' + id,
    method: 'get',
  })
}



export default {
  queryWidgetList,
  queryWidgetByName,
  queryWidgetById,
}