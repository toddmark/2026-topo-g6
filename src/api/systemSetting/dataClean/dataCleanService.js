import {ssoRequest} from '@/api/restful-api'

const manualClean = () => {
  return ssoRequest({
    url: '/api/v1/data/clean',
    method: 'post'
  })
}

export default {
  manualClean
}
