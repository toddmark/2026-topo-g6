import { cmdbRequest } from '@/api/restful-api'

const tree = (root) => {
  return cmdbRequest({
    url: '/api/v1/resource/object/tree',
    method: 'get',
    params: {
      roots: root,
      count: true
    }
  })
}

const page = (config) => {
  return cmdbRequest({
    url: '/api/v1/resource/object/page',
    method: 'post',
    data: config
  })
}

const update = (data) => {
  return cmdbRequest({
    url: '/api/v1/resource/object/' + data.id,
    method: 'put',
    data: data
  })
}

export default {
  tree,
  page,
  update,
}
