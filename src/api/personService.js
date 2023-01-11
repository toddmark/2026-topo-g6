'use strict';
import {ssoRequest} from '@/api/restful-api'


const queryPerson = () => {
  return ssoRequest({
    url: 'api/person',
    method: 'get',
    params: {}
  })
}

export default {
    queryPerson,
}
