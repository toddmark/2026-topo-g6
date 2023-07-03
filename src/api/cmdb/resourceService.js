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

export default {
  tree,
}
