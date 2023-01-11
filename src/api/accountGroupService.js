'use strict';
import {ssoRequest} from '@/api/restful-api'


const queryAccountGroup = () => {
  return ssoRequest({
    url: 'api/accountGroup',
    method: 'get',
    params: {}
  })
}

export default {
    queryAccountGroup,
}
