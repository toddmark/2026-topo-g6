'use strict';
import {ssoRequest} from '@/api/restful-api'


const queryAbout = () => {
  return ssoRequest({
    url: 'api/system/about',
    method: 'get',
    params: {}
  })
}

export default {
  queryAbout,
}
