import { opsRequest } from '@/api/restful-api'

const queryWidgetList = (params) => {
  return opsRequest({
    url: '/api/v1/index/widget/list',
    method: 'post',
    data: params
  })
}

const queryWidgetByName = function(name, params) {
  this.$emit && this.$emit('isBusy', true)
  return opsRequest({
    url: '/api/v1/index/widget/data/' + name,
    method: 'post',
    data: params
  }).then((res) => {
    this.$emit && this.$emit('isBusy', false)
    return res
  })
}

const queryWidgetById = (id) => {
  return opsRequest({
    url: '/api/v1/index/widget/' + id,
    method: 'get',
  })
}

const refreshAll = (id) => {
  return opsRequest({
    url: `/api/v1/resource/object/updateResourcePortStatus/${id}`,
    method: 'put',
  })
}

export default {
  queryWidgetList,
  queryWidgetByName,
  queryWidgetById,
  refreshAll,
}
